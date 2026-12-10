import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { db, DEFAULT_ROOM_LAYOUT } from './db.js';
import {
  getAllowedEmails,
  isDemoModeEnabled,
  signSessionToken,
  verifyGoogleIdToken,
  assertAllowedTwoUserLogin,
  authMiddleware,
} from './auth.js';
import { CATALOG_ITEMS, ACHIEVEMENTS } from '../src/lib/constants.js';
import {
  calculateLevelFromExp,
  calculateHabitStreak,
  getLocalDateString,
} from '../src/lib/trackerCalculations.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

function safeJsonParse(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

function getUserSpaceId(userId) {
  const row = db
    .prepare('SELECT space_id FROM space_members WHERE user_id = ? LIMIT 1')
    .get(userId);
  return row?.space_id || null;
}

function awardPointsInternal(userId, spaceId, amount, reason, eventType = 'reward') {
  const now = new Date().toISOString();
  const wallet = db
    .prepare('SELECT * FROM wallets WHERE user_id = ? AND space_id = ?')
    .get(userId, spaceId);

  const newBalance = (wallet?.balance ?? 0) + amount;
  const newTotal = (wallet?.total_earned ?? 0) + Math.max(0, amount);

  if (wallet) {
    db.prepare('UPDATE wallets SET balance = ?, total_earned = ? WHERE user_id = ? AND space_id = ?').run(
      newBalance,
      newTotal,
      userId,
      spaceId
    );
  } else {
    db.prepare('INSERT INTO wallets (user_id, space_id, balance, total_earned) VALUES (?, ?, ?, ?)').run(
      userId,
      spaceId,
      newBalance,
      newTotal
    );
  }

  if (amount > 0) {
    const cat = db.prepare('SELECT * FROM cats WHERE user_id = ? AND space_id = ?').get(userId, spaceId);
    if (cat) {
      const nextExp = (cat.exp || 0) + amount;
      const { level } = calculateLevelFromExp(nextExp);
      db.prepare('UPDATE cats SET exp = ?, level = ?, updated_at = ? WHERE id = ?').run(
        nextExp,
        level,
        now,
        cat.id
      );
    }
  }

  db.prepare(
    'INSERT INTO activity_events (id, space_id, user_id, event_type, title, details, is_private, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
  ).run('act-' + crypto.randomUUID(), spaceId, userId, eventType, reason, `+${amount} 🐾`, now);
}

function unlockAchievementInternal(userId, spaceId, key) {
  const ach = ACHIEVEMENTS.find((a) => a.key === key);
  if (!ach) return;
  const exists = db
    .prepare('SELECT 1 FROM user_achievements WHERE user_id = ? AND achievement_key = ?')
    .get(userId, key);
  if (exists) return;

  db.prepare(
    'INSERT INTO user_achievements (user_id, space_id, achievement_key, unlocked_at) VALUES (?, ?, ?, ?)'
  ).run(userId, spaceId, key, new Date().toISOString());

  awardPointsInternal(userId, spaceId, ach.rewardPaws, `unlocked achievement "${ach.title}"!`, 'achievement');
}

function buildWorkspacePayload(userId) {
  const spaceId = getUserSpaceId(userId);
  if (!spaceId) {
    return { needsOnboarding: true };
  }

  const space = db.prepare('SELECT * FROM spaces WHERE id = ?').get(spaceId);
  const memberRows = db
    .prepare(
      `SELECT sm.user_id, sm.role, u.display_name, u.email, u.avatar_url, u.initial_goal_json
       FROM space_members sm
       JOIN users u ON u.id = sm.user_id
       WHERE sm.space_id = ?
       ORDER BY sm.joined_at ASC`
    )
    .all(spaceId);

  const members = memberRows.slice(0, 2).map((m) => ({
    id: m.user_id,
    role: m.role,
    name: m.display_name,
    email: m.email,
    avatarUrl: m.avatar_url || '',
    initialGoal: safeJsonParse(m.initial_goal_json, {}),
  }));

  const memberNameMap = Object.fromEntries(members.map((m) => [m.id, m.name]));

  const catRows = db.prepare('SELECT * FROM cats WHERE space_id = ?').all(spaceId);
  const cats = {};
  for (const c of catRows) {
    cats[c.user_id] = {
      id: c.id,
      userId: c.user_id,
      spaceId: c.space_id,
      name: c.name,
      personality: c.personality,
      furPreset: c.fur_preset,
      furColor: c.fur_color,
      furPattern: c.fur_pattern,
      eyeColor: c.eye_color,
      earStyle: c.ear_style,
      tailStyle: c.tail_style,
      expression: c.expression,
      level: c.level,
      exp: c.exp,
      habitAffinity: c.habit_affinity,
      goalMotto: c.goal_motto,
      equipped: safeJsonParse(c.equipped_json, {}),
    };
  }

  if (!cats[userId]) {
    return { needsOnboarding: true };
  }

  const wallet = db
    .prepare('SELECT * FROM wallets WHERE user_id = ? AND space_id = ?')
    .get(userId, spaceId) || { balance: 0, total_earned: 0 };

  const invRows = db
    .prepare('SELECT item_id FROM inventory WHERE user_id = ? AND space_id = ?')
    .all(userId, spaceId);

  const taskRows = db
    .prepare(
      `SELECT * FROM tasks
       WHERE space_id = ? AND (user_id = ? OR visibility = 'shared')
       ORDER BY created_at DESC`
    )
    .all(spaceId, userId);

  const habitRows = db
    .prepare(
      `SELECT * FROM habits
       WHERE space_id = ? AND (user_id = ? OR visibility = 'shared')
       ORDER BY created_at ASC`
    )
    .all(spaceId, userId);

  const visibleHabitIds = new Set(habitRows.map((h) => h.id));
  const completionRows = db
    .prepare(
      `SELECT hc.* FROM habit_completions hc
       JOIN habits h ON h.id = hc.habit_id
       WHERE h.space_id = ? AND (hc.user_id = ? OR h.visibility = 'shared')`
    )
    .all(spaceId, userId)
    .filter((c) => visibleHabitIds.has(c.habit_id));

  const habits = habitRows.map((h) => {
    const dates = completionRows
      .filter((c) => c.habit_id === h.id && c.user_id === h.user_id)
      .map((c) => c.completed_date);
    const liveStreak = calculateHabitStreak(dates);
    return {
      id: h.id,
      userId: h.user_id,
      title: h.title,
      category: h.category,
      icon: h.icon,
      color: h.color,
      targetDaysPerWeek: h.target_days_per_week,
      visibility: h.visibility,
      streakCount: liveStreak,
      bestStreak: Math.max(h.best_streak || 0, liveStreak),
    };
  });

  const challengeRows = db
    .prepare('SELECT * FROM shared_challenges WHERE space_id = ? ORDER BY created_at DESC')
    .all(spaceId);

  const trackerRows = db
    .prepare(
      `SELECT * FROM custom_trackers
       WHERE space_id = ? AND (user_id = ? OR visibility = 'shared')
       ORDER BY created_at ASC`
    )
    .all(spaceId, userId);

  const entryRows = db
    .prepare(
      `SELECT te.* FROM tracker_entries te
       JOIN custom_trackers ct ON ct.id = te.tracker_id
       WHERE ct.space_id = ? AND (te.user_id = ? OR ct.visibility = 'shared')
       ORDER BY te.created_at DESC`
    )
    .all(spaceId, userId);

  const activityRows = db
    .prepare(
      `SELECT * FROM activity_events
       WHERE space_id = ? AND (user_id = ? OR is_private = 0)
       ORDER BY created_at DESC LIMIT 25`
    )
    .all(spaceId, userId);

  const achRows = db
    .prepare('SELECT achievement_key FROM user_achievements WHERE user_id = ?')
    .all(userId);

  const todayStr = getLocalDateString();
  const healthRow = db
    .prepare('SELECT * FROM health_logs WHERE user_id = ? AND log_date = ?')
    .get(userId, todayStr);

  const financeSet = db
    .prepare('SELECT * FROM finance_settings WHERE user_id = ?')
    .get(userId);
  const financeTxRows = db
    .prepare('SELECT * FROM finance_transactions WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId);

  const todaySpent = financeTxRows
    .filter((tx) => tx.type === 'expense' && (tx.created_at || '').startsWith(todayStr))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const studyRows = db
    .prepare('SELECT * FROM study_sessions WHERE space_id = ? ORDER BY completed_at DESC')
    .all(spaceId);

  const bookRows = db
    .prepare('SELECT * FROM personal_books WHERE space_id = ? ORDER BY created_at DESC')
    .all(spaceId);

  const bucketRows = db
    .prepare('SELECT * FROM personal_bucket_items WHERE space_id = ? ORDER BY created_at ASC')
    .all(spaceId);

  const countdownRows = db
    .prepare('SELECT * FROM personal_countdowns WHERE space_id = ? ORDER BY target_date ASC')
    .all(spaceId);

  const calorieSet = db
    .prepare('SELECT * FROM calorie_settings WHERE user_id = ?')
    .get(userId);
  const calorieRows = db
    .prepare('SELECT * FROM calorie_entries WHERE user_id = ? AND log_date = ? ORDER BY created_at DESC')
    .all(userId, todayStr);
  const totalCaloriesToday = calorieRows.reduce((sum, r) => sum + Number(r.calories || 0), 0);

  return {
    needsOnboarding: false,
    space: {
      id: space.id,
      name: space.name,
      inviteCode: space.invite_code,
      members: members.map((m) => m.id),
    },
    members,
    cats,
    wallets: {
      [userId]: { balance: wallet.balance, totalEarned: wallet.total_earned },
    },
    inventory: {
      [userId]: invRows.map((r) => r.item_id),
    },
    roomLayout: safeJsonParse(space.room_layout_json, DEFAULT_ROOM_LAYOUT),
    tasks: taskRows.map((t) => ({
      id: t.id,
      userId: t.user_id,
      title: t.title,
      description: t.description,
      priority: t.priority,
      category: t.category,
      dueDate: t.due_date,
      isRecurring: Boolean(t.is_recurring),
      recurrencePattern: t.recurrence_pattern,
      visibility: t.visibility,
      isCompleted: Boolean(t.is_completed),
      completedAt: t.completed_at,
      pointsAwarded: t.points_awarded,
    })),
    habits,
    habitCompletions: completionRows.map((c) => ({
      habitId: c.habit_id,
      userId: c.user_id,
      date: c.completed_date,
    })),
    sharedChallenges: challengeRows.map((ch) => ({
      id: ch.id,
      title: ch.title,
      description: ch.description,
      targetCount: ch.target_count,
      currentCount: ch.current_count,
      rewardPoints: ch.reward_points,
      deadline: ch.deadline,
      isCompleted: Boolean(ch.is_completed),
    })),
    achievements: achRows.map((a) => a.achievement_key),
    customTrackers: trackerRows.map((tr) => ({
      id: tr.id,
      userId: tr.user_id,
      name: tr.name,
      category: tr.category,
      visibility: tr.visibility,
      trackingType: tr.tracking_type,
      unit: tr.unit,
      targetValue: tr.target_value,
      frequency: tr.frequency,
      icon: tr.icon,
      color: tr.color,
      contributesRewards: Boolean(tr.contributes_rewards),
    })),
    trackerEntries: entryRows.map((en) => ({
      id: en.id,
      trackerId: en.tracker_id,
      userId: en.user_id,
      date: en.date,
      valueNumber: en.value_number ?? undefined,
      valueText: en.value_text ?? undefined,
      valueBoolean: en.value_boolean !== null ? Boolean(en.value_boolean) : undefined,
      notes: en.notes,
    })),
    activityFeed: activityRows.map((ev) => ({
      id: ev.id,
      userId: ev.user_id,
      userName: memberNameMap[ev.user_id] || 'Member',
      text: ev.title,
      badge: ev.details,
      time: new Date(ev.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      icon: ev.event_type,
    })),
    studySessions: studyRows.map((s) => ({
      id: s.id,
      userId: s.user_id,
      subject: s.subject,
      durationMinutes: s.duration_minutes,
      completedAt: s.completed_at,
    })),
    books: bookRows.map((b) => ({
      id: b.id,
      userId: b.user_id,
      title: b.title,
      author: b.author,
      rating: b.rating,
      finished: Boolean(b.finished),
    })),
    bucketList: bucketRows.map((bi) => ({
      id: bi.id,
      userId: bi.user_id,
      text: bi.text,
      done: Boolean(bi.done),
    })),
    countdowns: countdownRows.map((cd) => ({
      id: cd.id,
      userId: cd.user_id,
      title: cd.title,
      date: cd.target_date,
    })),
    healthLog: {
      waterGlasses: healthRow?.water_glasses ?? 0,
      sleepHours: healthRow?.sleep_hours ?? 8,
      currentMood: healthRow?.current_mood || '',
      journalNotes: healthRow?.journal_notes || '',
    },
    financeLog: {
      budget: financeSet?.daily_budget ?? 0,
      spent: todaySpent,
      savingsGoal: financeSet?.savings_goal ?? 0,
      savingsCurrent: financeSet?.savings_current ?? 0,
      noSpendStreak: financeSet?.no_spend_streak ?? 0,
      transactions: financeTxRows.map((tx) => ({
        id: tx.id,
        title: tx.title,
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        createdAt: tx.created_at,
      })),
    },
    calorieLog: {
      dailyGoal: calorieSet?.daily_goal ?? 2000,
      targetMode: calorieSet?.target_mode || 'custom',
      heightCm: calorieSet?.height_cm ?? '',
      weightKg: calorieSet?.weight_kg ?? '',
      age: calorieSet?.age ?? '',
      sex: calorieSet?.sex || 'female',
      activityLevel: calorieSet?.activity_level || 'moderate',
      weightGoal: calorieSet?.weight_goal || 'maintain',
      totalCalories: totalCaloriesToday,
      entries: calorieRows.map((c) => ({
        id: c.id,
        foodName: c.food_name,
        calories: Number(c.calories),
        mealType: c.meal_type,
        proteinG: Number(c.protein_g || 0),
        carbsG: Number(c.carbs_g || 0),
        fatG: Number(c.fat_g || 0),
        logDate: c.log_date,
        createdAt: c.created_at,
      })),
    },
  };
}

// =========================================================
// PUBLIC STATUS & AUTH ENDPOINTS
// =========================================================

app.get('/api/health', (_req, res) => {
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get()?.cnt || 0;
  const users = db.prepare('SELECT id, display_name, email, provider FROM users ORDER BY created_at ASC').all();
  res.json({
    ok: true,
    backend: 'Render Node/Express + SQLite',
    googleClientIdConfigured: Boolean(process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID),
    demoMode: isDemoModeEnabled(),
    allowedEmailsCount: getAllowedEmails().length,
    registeredUsersCount: userCount,
    maxUsers: 2,
    seats: [
      users[0] ? { seat: 1, name: users[0].display_name, provider: users[0].provider } : { seat: 1, open: true },
      users[1] ? { seat: 2, name: users[1].display_name, provider: users[1].provider } : { seat: 2, open: true },
    ],
  });
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { idToken } = req.body || {};
    const googleProfile = await verifyGoogleIdToken(idToken);
    let user = assertAllowedTwoUserLogin(googleProfile.email);

    if (!user) {
      const id = 'usr-' + crypto.randomUUID();
      const now = new Date().toISOString();
      db.prepare(
        'INSERT INTO users (id, email, display_name, avatar_url, provider, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, googleProfile.email, googleProfile.name, googleProfile.avatarUrl, 'google', now);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }

    const token = signSessionToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.display_name, avatarUrl: user.avatar_url },
    });
  } catch (err) {
    res.status(403).json({ error: err.message || 'Google verification failed.' });
  }
});

// Strict 2-Seat Demo Login (active when ALLOW_DEMO_MODE !== 'false' for local/preview demoing)
app.post('/api/auth/demo', (req, res) => {
  if (!isDemoModeEnabled()) {
    return res.status(403).json({ error: 'Demo login is disabled. Please sign in with Google.' });
  }

  const seat = Number(req.body?.seat);
  if (seat !== 1 && seat !== 2) {
    return res.status(400).json({ error: 'Only Seat 1 and Seat 2 exist (strict 2-login limit).' });
  }

  const allowed = getAllowedEmails();
  const email = allowed[seat - 1] || `seat${seat}@demo.pixelcafe.local`;
  const defaultName = `Member ${seat}`;

  try {
    let user = assertAllowedTwoUserLogin(email);
    if (!user) {
      const id = `demo-seat-${seat}`;
      const now = new Date().toISOString();
      db.prepare(
        'INSERT INTO users (id, email, display_name, avatar_url, provider, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, email, defaultName, '', 'demo', now);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }

    const token = signSessionToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.display_name, avatarUrl: user.avatar_url },
    });
  } catch (err) {
    res.status(403).json({ error: err.message });
  }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.display_name,
      avatarUrl: req.user.avatar_url,
    },
  });
});

// =========================================================
// WORKSPACE & ONBOARDING
// =========================================================

app.get('/api/workspace', authMiddleware, (req, res) => {
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/onboarding', authMiddleware, (req, res) => {
  const {
    displayName,
    spaceName,
    inviteCode,
    catName,
    initialGoal,
    catConfig,
    starterHabit,
  } = req.body || {};

  const userId = req.user.id;
  const now = new Date().toISOString();

  if (displayName && displayName.trim()) {
    db.prepare('UPDATE users SET display_name = ?, initial_goal_json = ? WHERE id = ?').run(
      displayName.trim(),
      JSON.stringify(initialGoal || {}),
      userId
    );
  } else {
    db.prepare('UPDATE users SET initial_goal_json = ? WHERE id = ?').run(
      JSON.stringify(initialGoal || {}),
      userId
    );
  }

  let spaceId = getUserSpaceId(userId);
  let role = 'member';

  if (!spaceId) {
    if (inviteCode && inviteCode.trim()) {
      const found = db
        .prepare('SELECT * FROM spaces WHERE UPPER(invite_code) = UPPER(?)')
        .get(inviteCode.trim());
      if (!found) {
        return res.status(404).json({ error: 'Invite code not found.' });
      }
      const memberCount = db
        .prepare('SELECT COUNT(*) AS cnt FROM space_members WHERE space_id = ?')
        .get(found.id)?.cnt || 0;
      if (memberCount >= 2) {
        return res.status(403).json({ error: 'This café space is full (maximum 2 members).' });
      }
      spaceId = found.id;
    } else {
      // Auto-join an existing open 1/2 space if one exists, otherwise create a new space
      const openSpace = db
        .prepare(
          `SELECT s.id FROM spaces s
           WHERE (SELECT COUNT(*) FROM space_members sm WHERE sm.space_id = s.id) < 2
           ORDER BY s.created_at ASC LIMIT 1`
        )
        .get();

      if (openSpace) {
        spaceId = openSpace.id;
      } else {
        spaceId = 'space-' + crypto.randomUUID();
        const code = 'CAFE-' + crypto.randomBytes(3).toString('hex').toUpperCase();
        db.prepare(
          'INSERT INTO spaces (id, name, invite_code, owner_id, room_layout_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(
          spaceId,
          (spaceName || 'Our Cozy Pixel Café').trim(),
          code,
          userId,
          JSON.stringify(DEFAULT_ROOM_LAYOUT),
          now
        );
        role = 'owner';
      }
    }

    db.prepare('INSERT OR IGNORE INTO space_members (space_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)').run(
      spaceId,
      userId,
      role,
      now
    );
  }

  // Starter wallet & starter free items
  db.prepare('INSERT OR IGNORE INTO wallets (user_id, space_id, balance, total_earned) VALUES (?, ?, 50, 50)').run(
    userId,
    spaceId
  );

  for (const item of CATALOG_ITEMS) {
    if (item.isStarter || item.costPaws === 0) {
      db.prepare(
        'INSERT OR IGNORE INTO inventory (user_id, space_id, item_id, acquired_at) VALUES (?, ?, ?, ?)'
      ).run(userId, spaceId, item.id, now);
    }
  }

  const catId = 'cat-' + crypto.randomUUID();
  const cfg = catConfig || {};
  db.prepare(
    `INSERT INTO cats (
      id, space_id, user_id, name, personality, fur_preset, fur_color, fur_pattern,
      eye_color, ear_style, tail_style, expression, level, exp, habit_affinity, goal_motto, equipped_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?, ?)
    ON CONFLICT (space_id, user_id) DO UPDATE SET
      name = excluded.name,
      personality = excluded.personality,
      fur_preset = excluded.fur_preset,
      fur_color = excluded.fur_color,
      fur_pattern = excluded.fur_pattern,
      eye_color = excluded.eye_color,
      ear_style = excluded.ear_style,
      tail_style = excluded.tail_style,
      expression = excluded.expression,
      habit_affinity = excluded.habit_affinity,
      goal_motto = excluded.goal_motto,
      equipped_json = excluded.equipped_json,
      updated_at = excluded.updated_at`
  ).run(
    catId,
    spaceId,
    userId,
    (catName || 'Mochi').trim(),
    cfg.personality || '',
    cfg.furPreset || 'cream_puff',
    cfg.furColor || '#B5C99A',
    cfg.furPattern || 'tabby',
    cfg.eyeColor || '#8DA885',
    cfg.earStyle || 'folded',
    cfg.tailStyle || 'fluffy',
    cfg.expression || 'happy',
    initialGoal?.category || 'health',
    initialGoal?.title || '',
    JSON.stringify(cfg.equipped || { clothing: 'cafe_apron', headwear: 'strawberry_beret', accessory: 'bell_collar' }),
    now
  );

  if (starterHabit?.title && starterHabit.title.trim()) {
    db.prepare(
      'INSERT INTO habits (id, space_id, user_id, title, category, icon, color, target_days_per_week, visibility, streak_count, best_streak, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)'
    ).run(
      'habit-' + crypto.randomUUID(),
      spaceId,
      userId,
      starterHabit.title.trim(),
      starterHabit.category || initialGoal?.category || 'health',
      starterHabit.icon || 'Sparkles',
      starterHabit.color || '#8DA885',
      Number(starterHabit.targetDaysPerWeek) || 7,
      starterHabit.visibility || 'shared',
      now
    );
  }

  db.prepare(
    'INSERT OR IGNORE INTO finance_settings (user_id, space_id, daily_budget, savings_goal, savings_current, no_spend_streak) VALUES (?, ?, 0, 0, 0, 0)'
  ).run(userId, spaceId);

  res.json(buildWorkspacePayload(userId));
});

// =========================================================
// TRACKERS, CATS, SHOP & SPACE MUTATIONS
// =========================================================

app.patch('/api/space/name', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  if (!spaceId) return res.status(400).json({ error: 'No café space' });
  const name = String(req.body?.name || '').trim() || 'Our Cozy Pixel Café';
  db.prepare('UPDATE spaces SET name = ? WHERE id = ?').run(name, spaceId);
  res.json({ ok: true, name });
});

app.post('/api/cheer', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  if (!spaceId) return res.status(400).json({ error: 'No café space' });
  const partnerName = req.body?.partnerName || 'Partner';
  awardPointsInternal(req.user.id, spaceId, 10, `sent a warm coffee cheer to ${partnerName}! ☕♡`, 'cheer');
  res.json(buildWorkspacePayload(req.user.id));
});

app.put('/api/cat', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  if (!spaceId) return res.status(400).json({ error: 'No café space' });

  const { catData = {}, initialGoal } = req.body || {};
  const existing = db.prepare('SELECT * FROM cats WHERE user_id = ? AND space_id = ?').get(req.user.id, spaceId);
  if (!existing) return res.status(404).json({ error: 'Cat not found' });

  const now = new Date().toISOString();
  const equipped = catData.equipped || safeJsonParse(existing.equipped_json, {});

  db.prepare(
    `UPDATE cats SET
      name = ?, personality = ?, fur_preset = ?, fur_color = ?, fur_pattern = ?,
      eye_color = ?, ear_style = ?, tail_style = ?, expression = ?,
      habit_affinity = ?, goal_motto = ?, equipped_json = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    catData.name ?? existing.name,
    catData.personality ?? existing.personality,
    catData.furPreset ?? existing.fur_preset,
    catData.furColor ?? existing.fur_color,
    catData.furPattern ?? existing.fur_pattern,
    catData.eyeColor ?? existing.eye_color,
    catData.earStyle ?? existing.ear_style,
    catData.tailStyle ?? existing.tail_style,
    catData.expression ?? existing.expression,
    catData.habitAffinity ?? existing.habit_affinity,
    catData.goalMotto ?? existing.goal_motto,
    JSON.stringify(equipped),
    now,
    existing.id
  );

  if (initialGoal) {
    db.prepare('UPDATE users SET initial_goal_json = ? WHERE id = ?').run(
      JSON.stringify(initialGoal),
      req.user.id
    );
  }

  if (equipped.clothing && equipped.clothing !== 'none' && equipped.headwear && equipped.headwear !== 'none') {
    unlockAchievementInternal(req.user.id, spaceId, 'fashion_icon');
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/shop/purchase', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { itemId } = req.body || {};
  const item = CATALOG_ITEMS.find((i) => i.id === itemId);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const owned = db.prepare('SELECT 1 FROM inventory WHERE user_id = ? AND item_id = ?').get(req.user.id, itemId);
  if (owned) return res.status(400).json({ error: 'Already owned!' });

  const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ? AND space_id = ?').get(req.user.id, spaceId);
  const balance = wallet?.balance ?? 0;
  if (balance < item.costPaws) {
    return res.status(400).json({ error: `Not enough paws! Need ${item.costPaws} 🐾` });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND space_id = ?').run(
    item.costPaws,
    req.user.id,
    spaceId
  );
  db.prepare('INSERT INTO inventory (user_id, space_id, item_id, acquired_at) VALUES (?, ?, ?, ?)').run(
    req.user.id,
    spaceId,
    itemId,
    now
  );
  db.prepare(
    'INSERT INTO activity_events (id, space_id, user_id, event_type, title, details, is_private, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
  ).run('act-' + crypto.randomUUID(), spaceId, req.user.id, 'shop_purchase', `unlocked ${item.name}!`, 'Shop 🛍️', now);

  res.json({ success: true, message: `Successfully purchased ${item.name}!`, workspace: buildWorkspacePayload(req.user.id) });
});

app.put('/api/room', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { roomLayout } = req.body || {};
  db.prepare('UPDATE spaces SET room_layout_json = ? WHERE id = ?').run(JSON.stringify(roomLayout), spaceId);
  unlockAchievementInternal(req.user.id, spaceId, 'interior_designer');
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/tasks', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, description = '', priority = 'medium', category = 'productivity', dueDate = '', isRecurring = false, recurrencePattern = 'none', visibility = 'personal' } = req.body || {};
  db.prepare(
    `INSERT INTO tasks (id, space_id, user_id, title, description, priority, category, due_date, is_recurring, recurrence_pattern, visibility, is_completed, points_awarded, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 15, ?)`
  ).run(
    'task-' + crypto.randomUUID(),
    spaceId,
    req.user.id,
    title,
    description,
    priority,
    category,
    dueDate || getLocalDateString(),
    isRecurring ? 1 : 0,
    recurrencePattern,
    visibility,
    new Date().toISOString()
  );
  res.json(buildWorkspacePayload(req.user.id));
});

app.patch('/api/tasks/:id/toggle', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND space_id = ?').get(req.params.id, spaceId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const willComplete = !task.is_completed;
  const completedAt = willComplete ? new Date().toISOString() : null;
  db.prepare('UPDATE tasks SET is_completed = ?, completed_at = ? WHERE id = ?').run(
    willComplete ? 1 : 0,
    completedAt,
    task.id
  );

  if (willComplete) {
    awardPointsInternal(req.user.id, spaceId, task.points_awarded || 15, `completed task "${task.title}"`, 'task_complete');
    unlockAchievementInternal(req.user.id, spaceId, 'first_sip');
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/tasks/:id', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  db.prepare('DELETE FROM tasks WHERE id = ? AND space_id = ?').run(req.params.id, spaceId);
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/habits', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, category = 'health', icon = 'Sparkles', color = '#8DA885', targetDaysPerWeek = 7, visibility = 'personal' } = req.body || {};
  db.prepare(
    'INSERT INTO habits (id, space_id, user_id, title, category, icon, color, target_days_per_week, visibility, streak_count, best_streak, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)'
  ).run(
    'habit-' + crypto.randomUUID(),
    spaceId,
    req.user.id,
    title,
    category,
    icon,
    color,
    Number(targetDaysPerWeek) || 7,
    visibility,
    new Date().toISOString()
  );
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/habits/:id/toggle', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const habit = db.prepare('SELECT * FROM habits WHERE id = ? AND space_id = ?').get(req.params.id, spaceId);
  if (!habit) return res.status(404).json({ error: 'Habit not found' });

  const dateStr = req.body?.dateStr || getLocalDateString();
  const exists = db
    .prepare('SELECT 1 FROM habit_completions WHERE habit_id = ? AND user_id = ? AND completed_date = ?')
    .get(habit.id, req.user.id, dateStr);

  if (exists) {
    db.prepare('DELETE FROM habit_completions WHERE habit_id = ? AND user_id = ? AND completed_date = ?').run(
      habit.id,
      req.user.id,
      dateStr
    );
  } else {
    db.prepare('INSERT INTO habit_completions (habit_id, user_id, completed_date) VALUES (?, ?, ?)').run(
      habit.id,
      req.user.id,
      dateStr
    );
  }

  const dates = db
    .prepare('SELECT completed_date FROM habit_completions WHERE habit_id = ? AND user_id = ?')
    .all(habit.id, req.user.id)
    .map((r) => r.completed_date);
  const streak = calculateHabitStreak(dates);
  const bestStreak = Math.max(habit.best_streak || 0, streak);

  db.prepare('UPDATE habits SET streak_count = ?, best_streak = ? WHERE id = ?').run(streak, bestStreak, habit.id);

  if (!exists) {
    awardPointsInternal(req.user.id, spaceId, 10, `completed habit "${habit.title}"`, 'habit_complete');
    if (streak >= 7) {
      unlockAchievementInternal(req.user.id, spaceId, 'streak_paws_7');
    }
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/habits/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM habits WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/trackers', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { name, category = 'personal', visibility = 'personal', trackingType = 'number', unit = '', targetValue = 10, frequency = 'daily', icon = 'Heart', color = '#E68385', contributesRewards = true } = req.body || {};
  db.prepare(
    'INSERT INTO custom_trackers (id, space_id, user_id, name, category, visibility, tracking_type, unit, target_value, frequency, icon, color, contributes_rewards, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    'custom-' + crypto.randomUUID(),
    spaceId,
    req.user.id,
    name,
    category,
    visibility,
    trackingType,
    unit,
    Number(targetValue) || 10,
    frequency,
    icon,
    color,
    contributesRewards ? 1 : 0,
    new Date().toISOString()
  );
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/trackers/:id/entries', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const tracker = db.prepare('SELECT * FROM custom_trackers WHERE id = ? AND space_id = ?').get(req.params.id, spaceId);
  if (!tracker) return res.status(404).json({ error: 'Tracker not found' });

  const { valueNumber = null, valueText = null, valueBoolean = null, notes = '' } = req.body || {};
  db.prepare(
    'INSERT INTO tracker_entries (id, tracker_id, user_id, date, value_number, value_text, value_boolean, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    'entry-' + crypto.randomUUID(),
    tracker.id,
    req.user.id,
    getLocalDateString(),
    valueNumber,
    valueText,
    valueBoolean !== null ? (valueBoolean ? 1 : 0) : null,
    notes,
    new Date().toISOString()
  );

  if (tracker.contributes_rewards) {
    awardPointsInternal(req.user.id, spaceId, 10, `logged "${tracker.name}"`, 'custom_tracker');
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.put('/api/health-log', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const todayStr = getLocalDateString();
  const prev = db.prepare('SELECT * FROM health_logs WHERE user_id = ? AND log_date = ?').get(req.user.id, todayStr);

  const waterGlasses = req.body?.waterGlasses ?? prev?.water_glasses ?? 0;
  const sleepHours = req.body?.sleepHours ?? prev?.sleep_hours ?? 8;
  const currentMood = req.body?.currentMood ?? prev?.current_mood ?? '';
  const journalNotes = req.body?.journalNotes ?? prev?.journal_notes ?? '';

  db.prepare(
    `INSERT INTO health_logs (user_id, space_id, log_date, water_glasses, sleep_hours, current_mood, journal_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id, log_date) DO UPDATE SET
       water_glasses = excluded.water_glasses,
       sleep_hours = excluded.sleep_hours,
       current_mood = excluded.current_mood,
       journal_notes = excluded.journal_notes`
  ).run(req.user.id, spaceId, todayStr, waterGlasses, sleepHours, currentMood, journalNotes);

  if (waterGlasses >= 8) {
    unlockAchievementInternal(req.user.id, spaceId, 'hydrated_kitten');
    if ((prev?.water_glasses ?? 0) < 8) {
      awardPointsInternal(req.user.id, spaceId, 20, 'drank all 8 glasses of daily water! 💧', 'water_goal');
    }
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.put('/api/finance/settings', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const prev = db.prepare('SELECT * FROM finance_settings WHERE user_id = ?').get(req.user.id);
  const dailyBudget = req.body?.budget ?? prev?.daily_budget ?? 0;
  const savingsGoal = req.body?.savingsGoal ?? prev?.savings_goal ?? 0;
  const savingsCurrent = req.body?.savingsCurrent ?? prev?.savings_current ?? 0;
  const noSpendStreak = req.body?.noSpendStreak ?? prev?.no_spend_streak ?? 0;

  db.prepare(
    `INSERT INTO finance_settings (user_id, space_id, daily_budget, savings_goal, savings_current, no_spend_streak)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET
       daily_budget = excluded.daily_budget,
       savings_goal = excluded.savings_goal,
       savings_current = excluded.savings_current,
       no_spend_streak = excluded.no_spend_streak`
  ).run(req.user.id, spaceId, dailyBudget, savingsGoal, savingsCurrent, noSpendStreak);

  if (noSpendStreak > 0 || savingsCurrent > 0) {
    unlockAchievementInternal(req.user.id, spaceId, 'savings_piggy');
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/finance/transactions', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, amount, type = 'expense', category = 'café' } = req.body || {};
  const amt = Number(amount) || 0;

  db.prepare(
    'INSERT INTO finance_transactions (id, user_id, space_id, title, amount, type, category, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run('tx-' + crypto.randomUUID(), req.user.id, spaceId, title, amt, type, category, new Date().toISOString());

  if (type === 'savings') {
    db.prepare('UPDATE finance_settings SET savings_current = savings_current + ? WHERE user_id = ?').run(
      amt,
      req.user.id
    );
    unlockAchievementInternal(req.user.id, spaceId, 'savings_piggy');
  }

  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/study-sessions', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { subject = 'Deep Focus', durationMinutes = 25 } = req.body || {};
  db.prepare(
    'INSERT INTO study_sessions (id, space_id, user_id, subject, duration_minutes, completed_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('study-' + crypto.randomUUID(), spaceId, req.user.id, subject, Number(durationMinutes) || 25, new Date().toISOString());

  awardPointsInternal(req.user.id, spaceId, 25, `completed ${durationMinutes}m study session on ${subject}`, 'study_pomodoro');
  unlockAchievementInternal(req.user.id, spaceId, 'study_paws');
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/books', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, author = '', rating = 5, finished = false } = req.body || {};
  db.prepare(
    'INSERT INTO personal_books (id, space_id, user_id, title, author, rating, finished, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run('book-' + crypto.randomUUID(), spaceId, req.user.id, title, author, Number(rating) || 5, finished ? 1 : 0, new Date().toISOString());
  res.json(buildWorkspacePayload(req.user.id));
});

app.patch('/api/books/:id/toggle', authMiddleware, (req, res) => {
  const row = db.prepare('SELECT * FROM personal_books WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (row) {
    db.prepare('UPDATE personal_books SET finished = ? WHERE id = ?').run(row.finished ? 0 : 1, row.id);
  }
  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/books/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM personal_books WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/bucket-list', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { text } = req.body || {};
  db.prepare(
    'INSERT INTO personal_bucket_items (id, space_id, user_id, text, done, created_at) VALUES (?, ?, ?, ?, 0, ?)'
  ).run('bucket-' + crypto.randomUUID(), spaceId, req.user.id, text, new Date().toISOString());
  res.json(buildWorkspacePayload(req.user.id));
});

app.patch('/api/bucket-list/:id/toggle', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const row = db.prepare('SELECT * FROM personal_bucket_items WHERE id = ? AND space_id = ?').get(req.params.id, spaceId);
  if (row) {
    const nextDone = !row.done;
    db.prepare('UPDATE personal_bucket_items SET done = ? WHERE id = ?').run(nextDone ? 1 : 0, row.id);
    if (nextDone) {
      awardPointsInternal(req.user.id, spaceId, 20, `completed bucket list dream "${row.text}"`, 'bucket_list');
    }
  }
  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/bucket-list/:id', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  db.prepare('DELETE FROM personal_bucket_items WHERE id = ? AND space_id = ?').run(req.params.id, spaceId);
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/countdowns', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, date } = req.body || {};
  db.prepare(
    'INSERT INTO personal_countdowns (id, space_id, user_id, title, target_date, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('cd-' + crypto.randomUUID(), spaceId, req.user.id, title, date, new Date().toISOString());
  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/countdowns/:id', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  db.prepare('DELETE FROM personal_countdowns WHERE id = ? AND space_id = ?').run(req.params.id, spaceId);
  res.json(buildWorkspacePayload(req.user.id));
});

app.put('/api/calories/goal', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const {
    dailyGoal,
    targetMode = 'custom',
    heightCm = null,
    weightKg = null,
    age = null,
    sex = 'female',
    activityLevel = 'moderate',
    weightGoal = 'maintain',
  } = req.body || {};

  const safeGoal = Math.max(0, Math.round(Number(dailyGoal) || 2000));
  const mode = targetMode === 'bmi' ? 'bmi' : 'custom';

  db.prepare(
    `INSERT INTO calorie_settings (
      user_id, space_id, daily_goal, target_mode, height_cm, weight_kg, age, sex, activity_level, weight_goal
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET
      daily_goal = excluded.daily_goal,
      target_mode = excluded.target_mode,
      height_cm = excluded.height_cm,
      weight_kg = excluded.weight_kg,
      age = excluded.age,
      sex = excluded.sex,
      activity_level = excluded.activity_level,
      weight_goal = excluded.weight_goal`
  ).run(
    req.user.id,
    spaceId,
    safeGoal,
    mode,
    heightCm ? Number(heightCm) : null,
    weightKg ? Number(weightKg) : null,
    age ? Number(age) : null,
    sex || 'female',
    activityLevel || 'moderate',
    weightGoal || 'maintain'
  );
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/calories/entries', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { foodName, calories, mealType = 'snack', proteinG = 0, carbsG = 0, fatG = 0 } = req.body || {};
  if (!foodName || !String(foodName).trim()) {
    return res.status(400).json({ error: 'Food name is required.' });
  }
  const kcal = Math.max(0, Math.round(Number(calories) || 0));
  const todayStr = getLocalDateString();

  db.prepare(
    `INSERT INTO calorie_entries (id, user_id, space_id, log_date, food_name, calories, meal_type, protein_g, carbs_g, fat_g, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'cal-' + crypto.randomUUID(),
    req.user.id,
    spaceId,
    todayStr,
    String(foodName).trim(),
    kcal,
    mealType,
    Number(proteinG) || 0,
    Number(carbsG) || 0,
    Number(fatG) || 0,
    new Date().toISOString()
  );

  awardPointsInternal(req.user.id, spaceId, 5, `logged meal "${String(foodName).trim()}" (${kcal} kcal)`, 'calorie_log');
  res.json(buildWorkspacePayload(req.user.id));
});

app.delete('/api/calories/entries/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM calorie_entries WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/challenges', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const { title, description = '', targetCount = 5, rewardPoints = 50, deadline = '' } = req.body || {};
  db.prepare(
    'INSERT INTO shared_challenges (id, space_id, title, description, target_count, current_count, reward_points, deadline, is_completed, created_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?, 0, ?)'
  ).run(
    'chal-' + crypto.randomUUID(),
    spaceId,
    title,
    description,
    Number(targetCount) || 5,
    Number(rewardPoints) || 50,
    deadline,
    new Date().toISOString()
  );
  res.json(buildWorkspacePayload(req.user.id));
});

app.post('/api/challenges/:id/advance', authMiddleware, (req, res) => {
  const spaceId = getUserSpaceId(req.user.id);
  const ch = db.prepare('SELECT * FROM shared_challenges WHERE id = ? AND space_id = ?').get(req.params.id, spaceId);
  if (ch && !ch.is_completed) {
    const newCount = Math.min(ch.target_count, ch.current_count + 1);
    const finished = newCount >= ch.target_count;
    db.prepare('UPDATE shared_challenges SET current_count = ?, is_completed = ? WHERE id = ?').run(
      newCount,
      finished ? 1 : 0,
      ch.id
    );
    if (finished) {
      awardPointsInternal(req.user.id, spaceId, ch.reward_points, `completed shared challenge "${ch.title}"!`, 'challenge_milestone');
      unlockAchievementInternal(req.user.id, spaceId, 'twin_paws');
    }
  }
  res.json(buildWorkspacePayload(req.user.id));
});

// Serve built Vite frontend in production (Render single Web Service deployment)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Pixel Café Render backend running on http://localhost:${PORT}`);
});
