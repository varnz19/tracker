import { describe, it, expect } from 'vitest';
import {
  calculateLevelFromExp,
  calculateHabitStreak,
  filterVisibleItems,
  calculateRewardPoints,
  calculateCompletionRate,
  calculateCalorieSummary,
  calculateBmiAndCalories,
  getLocalDateString,
} from '../lib/trackerCalculations';
import { deriveCatFromHabits } from '../lib/catHabitEngine';
import { buildCatDialogues } from '../lib/constants';
import { isGoogleVerifiedUser } from '../lib/supabase';

describe('Tracker Calculations & Core Logic', () => {
  it('correctly calculates cat level and EXP progression', () => {
    const { level, currentLevelExp, expToNextLevel } = calculateLevelFromExp(240);
    expect(level).toBe(3);
    expect(currentLevelExp).toBe(40);
    expect(expToNextLevel).toBe(60);

    const base = calculateLevelFromExp(0);
    expect(base.level).toBe(1);
    expect(base.currentLevelExp).toBe(0);
  });

  it('calculates habit streak correctly for consecutive days', () => {
    const today = new Date();
    const d1 = new Date(today);
    const d2 = new Date(today);
    d2.setDate(today.getDate() - 1);
    const d3 = new Date(today);
    d3.setDate(today.getDate() - 2);

    const dates = [
      getLocalDateString(d1),
      getLocalDateString(d2),
      getLocalDateString(d3),
    ];

    expect(calculateHabitStreak(dates)).toBe(3);

    const oldDates = ['2026-01-01', '2026-01-02'];
    expect(calculateHabitStreak(oldDates)).toBe(0);
  });

  it('enforces privacy filters between users', () => {
    const currentUserId = 'user-1';
    const peerUserId = 'user-2';
    const spaceMembers = [currentUserId, peerUserId];

    const items = [
      { id: 1, userId: 'user-1', visibility: 'personal', title: 'Private User 1 Journal' },
      { id: 2, userId: 'user-1', visibility: 'shared', title: 'Shared Café Goal' },
      { id: 3, userId: 'user-2', visibility: 'personal', title: 'Private User 2 Secret' },
      { id: 4, userId: 'user-2', visibility: 'shared', title: 'Shared Reading Habit' },
      { id: 5, userId: 'stranger', visibility: 'personal', title: 'Stranger Note' },
    ];

    const visibleToUser1 = filterVisibleItems(items, currentUserId, spaceMembers);
    expect(visibleToUser1.map((i) => i.id)).toEqual([1, 2, 4]);
  });

  it('awards valid idempotent reward points per activity', () => {
    expect(calculateRewardPoints('task_complete')).toBe(15);
    expect(calculateRewardPoints('habit_complete')).toBe(10);
    expect(calculateRewardPoints('study_pomodoro')).toBe(25);
    expect(calculateRewardPoints('challenge_milestone')).toBe(50);
  });

  it('calculates task completion percentage accurately', () => {
    const tasks = [
      { id: 1, isCompleted: true },
      { id: 2, isCompleted: false },
      { id: 3, isCompleted: true },
      { id: 4, isCompleted: false },
    ];
    expect(calculateCompletionRate(tasks)).toBe(50);
    expect(calculateCompletionRate([])).toBe(0);
  });
});

describe('Habit-Based Cat Customisation & Verification', () => {
  it('derives cat appearance, evolution tier, and traits from initial goal & tracked habits', () => {
    const todayStr = getLocalDateString();
    const derived = deriveCatFromHabits({
      initialGoal: { title: 'Finish 2 Pomodoro blocks daily', category: 'study' },
      habits: [
        { id: 'h1', userId: 'u1', title: 'Deep Study', category: 'study', streakCount: 8, bestStreak: 8 },
      ],
      habitCompletions: [
        { habitId: 'h1', userId: 'u1', date: todayStr },
      ],
      healthLog: { waterGlasses: 8, sleepHours: 8 },
      userId: 'u1',
      todayStr,
    });

    expect(derived.dominantCategory).toBe('study');
    expect(derived.suggestedLook.furPreset).toBe('starlight_lavender');
    expect(derived.suggestedLook.tailStyle).toBe('star');
    expect(derived.suggestedLook.expression).toBe('happy');
    expect(derived.evolutionTier.id).toBe('master');
    expect(derived.unlockedTraits.find((t) => t.id === 'streak_7')?.unlocked).toBe(true);
    expect(derived.unlockedTraits.find((t) => t.id === 'hydrated_8')?.unlocked).toBe(true);
  });

  it('builds dynamic dialogues without hardcoded names', () => {
    const lines = buildCatDialogues({
      currentUser: { name: 'Alex' },
      partnerUser: { name: 'Jordan' },
      currentCat: { name: 'Matcha', goalMotto: 'Run 5k' },
      partnerCat: { name: 'Nori' },
      habitsCount: 2,
      completedTasksCount: 3,
      highestStreak: 4,
    });

    expect(lines.some((l) => l.text.includes('Alex') && l.text.includes('Run 5k'))).toBe(true);
    expect(lines.some((l) => l.text.includes('Jordan'))).toBe(true);
    expect(lines.every((l) => !l.text.includes('Sam') && !l.text.includes('Varnz'))).toBe(true);
  });

  it('verifies Google provider identity on auth user', () => {
    expect(
      isGoogleVerifiedUser({
        email: 'friend@gmail.com',
        email_confirmed_at: '2026-01-01T00:00:00Z',
        app_metadata: { provider: 'google' },
      })
    ).toBe(true);

    expect(
      isGoogleVerifiedUser({
        email: 'friend@gmail.com',
        app_metadata: { provider: 'email' },
      })
    ).toBe(false);
  });

  it('calculates daily calorie & macro summary accurately', () => {
    const entries = [
      { calories: 420, proteinG: 20, carbsG: 45, fatG: 15 },
      { calories: 680, proteinG: 35, carbsG: 70, fatG: 22 },
    ];
    const summary = calculateCalorieSummary(entries, 2000);
    expect(summary.consumed).toBe(1100);
    expect(summary.remaining).toBe(900);
    expect(summary.overGoal).toBe(false);
    expect(summary.pct).toBe(55);
    expect(summary.proteinG).toBe(55);
    expect(summary.carbsG).toBe(115);
    expect(summary.fatG).toBe(37);
  });

  it('calculates BMI and recommended calories when opted in', () => {
    const res = calculateBmiAndCalories({
      weightKg: 60,
      heightCm: 165,
      age: 25,
      sex: 'female',
      activityLevel: 'moderate',
      weightGoal: 'maintain',
    });
    expect(res.bmi).toBe(22);
    expect(res.bmiCategory).toBe('Normal');
    expect(res.tdee).toBeGreaterThan(1800);
    expect(res.recommendedCalories).toBe(res.tdee);
  });
});
