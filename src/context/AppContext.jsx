import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { sounds } from '../lib/soundEffects';
import {
  CAT_PRESETS,
  CATALOG_ITEMS,
  INITIAL_TASKS,
  INITIAL_HABITS,
  INITIAL_SHARED_CHALLENGES,
  ACHIEVEMENTS,
  CUTE_CAT_DIALOGUES,
} from '../lib/constants';
import {
  calculateLevelFromExp,
  calculateHabitStreak,
  getLocalDateString,
} from '../lib/trackerCalculations';
import { supabase, isSupabaseConfigured, checkSupabaseConnection } from '../lib/supabase';

const AppContext = createContext();

const STORAGE_KEY = 'sam_varnz_pixel_cafe_state_v1';

const DEFAULT_USERS = {
  sam: {
    id: 'sam-user-id',
    name: 'Sam',
    avatarColor: '#E0A899',
    role: 'owner',
  },
  varnz: {
    id: 'varnz-user-id',
    name: 'Varnz',
    avatarColor: '#8DA885',
    role: 'member',
  },
};

export function AppProvider({ children }) {
  // Load state or fallback to defaults
  const [activeUserKey, setActiveUserKey] = useState('sam');
  const [activeTab, setActiveTab] = useState('cafe'); // cafe, trackers, shared, wardrobe, decor, shop, calendar, insights, settings
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [supabaseStatus, setSupabaseStatus] = useState({
    configured: isSupabaseConfigured,
    connected: false,
    message: isSupabaseConfigured ? 'Connecting to Supabase...' : 'Running in Local Cozy Mode (Supabase Ready)',
  });

  // Master State
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not read from local storage', e);
    }

    return {
      space: {
        id: 'space-cozy-cafe',
        name: 'Sam & Varnz ♡ Pixel Café',
        inviteCode: 'COZY-SAM-VARNZ',
        members: ['sam-user-id', 'varnz-user-id'],
      },
      cats: {
        'sam-user-id': {
          id: 'cat-sam',
          userId: 'sam-user-id',
          name: 'Mochi',
          furPreset: 'cream_puff',
          furColor: '#F9E2AF',
          furPattern: 'tabby',
          eyeColor: '#8DA885',
          earStyle: 'pointed',
          tailStyle: 'fluffy',
          expression: 'happy',
          level: 3,
          exp: 240,
          equipped: {
            clothing: 'cafe_apron',
            headwear: 'strawberry_beret',
            accessory: 'bell_collar',
          },
          personality: 'Playful barista cat who bakes strawberry scones',
        },
        'varnz-user-id': {
          id: 'cat-varnz',
          userId: 'varnz-user-id',
          name: 'Boba',
          furPreset: 'strawberry_calico',
          furColor: '#F7CAD0',
          furPattern: 'calico',
          eyeColor: '#E68385',
          earStyle: 'folded',
          tailStyle: 'fluffy',
          expression: 'playful',
          level: 3,
          exp: 210,
          equipped: {
            clothing: 'strawberry_hoodie',
            headwear: 'frog_beanie',
            accessory: 'heart_glasses',
          },
          personality: 'Sweet cozy kitten obsessed with matcha and books',
        },
      },
      wallets: {
        'sam-user-id': { balance: 145, totalEarned: 350 },
        'varnz-user-id': { balance: 160, totalEarned: 380 },
      },
      inventory: {
        'sam-user-id': [
          'cafe_apron',
          'cozy_knit_sweater',
          'strawberry_beret',
          'bell_collar',
          'espresso_bar',
          'wooden_booth',
          'cat_cushion_pink',
          'monstera_pot',
          'fairy_lamps',
          'woven_paw_rug',
        ],
        'varnz-user-id': [
          'cafe_apron',
          'strawberry_hoodie',
          'strawberry_beret',
          'frog_beanie',
          'heart_glasses',
          'bell_collar',
          'espresso_bar',
          'wooden_booth',
          'cat_cushion_pink',
          'monstera_pot',
          'fairy_lamps',
          'woven_paw_rug',
        ],
      },
      roomLayout: {
        counter: 'espresso_bar',
        table: 'wooden_booth',
        cushion: 'cat_cushion_pink',
        plant: 'monstera_pot',
        shelf: 'pastry_shelf',
        lighting: 'fairy_lamps',
        rug: 'woven_paw_rug',
      },
      tasks: INITIAL_TASKS,
      habits: INITIAL_HABITS,
      habitCompletions: [
        { habitId: 'habit-1', userId: 'sam-user-id', date: getLocalDateString() },
        { habitId: 'habit-2', userId: 'varnz-user-id', date: getLocalDateString() },
      ],
      sharedChallenges: INITIAL_SHARED_CHALLENGES,
      achievements: ['first_sip', 'fashion_icon'],
      customTrackers: [
        {
          id: 'custom-1',
          userId: 'sam-user-id',
          name: 'Daily Matcha Latte',
          category: 'health',
          visibility: 'shared',
          trackingType: 'checkbox',
          unit: 'cup',
          targetValue: 1,
          frequency: 'daily',
          icon: 'Coffee',
          color: '#84A98C',
          contributesRewards: true,
        },
        {
          id: 'custom-2',
          userId: 'varnz-user-id',
          name: 'Study Focus Timer',
          category: 'study',
          visibility: 'shared',
          trackingType: 'duration',
          unit: 'mins',
          targetValue: 60,
          frequency: 'daily',
          icon: 'Clock',
          color: '#D4A373',
          contributesRewards: true,
        },
      ],
      trackerEntries: [
        {
          id: 'entry-1',
          trackerId: 'custom-1',
          userId: 'sam-user-id',
          date: getLocalDateString(),
          valueBoolean: true,
          notes: 'Ceremonial grade with oat milk ♡',
        },
      ],
      activityFeed: [
        {
          id: 'act-1',
          userId: 'sam-user-id',
          userName: 'Sam',
          text: 'completed “Prep morning cinnamon bun dough”',
          badge: '+15 🐾',
          time: '30m ago',
          icon: 'CheckCircle2',
        },
        {
          id: 'act-2',
          userId: 'varnz-user-id',
          userName: 'Varnz',
          text: 'equipped Strawberry Hoodie & Frog Beanie!',
          badge: 'Fashion ✨',
          time: '1h ago',
          icon: 'Sparkles',
        },
        {
          id: 'act-3',
          userId: 'sam-user-id',
          userName: 'Sam',
          text: 'drank morning hydration glass (500ml)',
          badge: '+10 🐾',
          time: '2h ago',
          icon: 'Droplets',
        },
      ],
      healthLog: {
        waterGlasses: 5,
        sleepHours: 7.5,
        currentMood: 'happy',
        journalNotes: 'Woke up feeling peaceful. Excited to bake pastries with Varnz!',
      },
      financeLog: {
        budget: 50,
        spent: 14.5,
        savingsGoal: 500,
        savingsCurrent: 320,
        noSpendStreak: 3,
        transactions: [
          { id: 'tx-1', title: 'Oat Milk & Cinnamon', amount: 8.5, type: 'expense', category: 'café' },
          { id: 'tx-2', title: 'Cozy Notebook', amount: 6.0, type: 'expense', category: 'stationery' },
        ],
      },
    };
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [state]);

  // Check Supabase connection on load
  useEffect(() => {
    if (isSupabaseConfigured) {
      checkSupabaseConnection().then((res) => {
        setSupabaseStatus({
          configured: true,
          connected: res.connected,
          message: res.message,
        });
      });
    }
  }, []);

  const currentUser = DEFAULT_USERS[activeUserKey];
  const peerUser = activeUserKey === 'sam' ? DEFAULT_USERS.varnz : DEFAULT_USERS.sam;
  const currentCat = state.cats[currentUser.id];
  const currentWallet = state.wallets[currentUser.id] || { balance: 0, totalEarned: 0 };
  const currentInventory = state.inventory[currentUser.id] || [];

  // Helper sound wrapper
  const playSound = (soundFn) => {
    if (soundEnabled && sounds[soundFn]) {
      sounds[soundFn]();
    }
  };

  // Switch between Sam and Varnz for seamless dual-friend testing
  const switchUser = (userKey) => {
    if (userKey === 'sam' || userKey === 'varnz') {
      setActiveUserKey(userKey);
      playSound('playPop');
    }
  };

  // Award Paw Points securely
  const awardPawPoints = (amount, reason, notify = true) => {
    playSound('playCoin');
    setState((prev) => {
      const userWallet = prev.wallets[currentUser.id] || { balance: 0, totalEarned: 0 };
      const newBalance = userWallet.balance + amount;
      const newTotal = userWallet.totalEarned + Math.max(0, amount);

      const userCat = prev.cats[currentUser.id];
      const newExp = (userCat?.exp || 0) + Math.max(0, amount);
      const { level } = calculateLevelFromExp(newExp);

      const newActivity = {
        id: 'act-' + Date.now(),
        userId: currentUser.id,
        userName: currentUser.name,
        text: reason,
        badge: `+${amount} 🐾`,
        time: 'Just now',
        icon: 'PawPrint',
      };

      return {
        ...prev,
        wallets: {
          ...prev.wallets,
          [currentUser.id]: {
            balance: newBalance,
            totalEarned: newTotal,
          },
        },
        cats: {
          ...prev.cats,
          [currentUser.id]: {
            ...userCat,
            exp: newExp,
            level: level,
          },
        },
        activityFeed: [newActivity, ...prev.activityFeed.slice(0, 19)],
      };
    });
  };

  // Purchase Shop Item
  const purchaseItem = (itemId) => {
    const item = CATALOG_ITEMS.find((i) => i.id === itemId);
    if (!item) return { success: false, message: 'Item not found' };

    const owned = currentInventory.includes(itemId);
    if (owned) return { success: false, message: 'Already owned!' };

    if (currentWallet.balance < item.costPaws) {
      playSound('playPop');
      return { success: false, message: `Not enough paws! Need ${item.costPaws} 🐾` };
    }

    playSound('playSuccess');
    try {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
    } catch (_) {}

    setState((prev) => {
      const userWallet = prev.wallets[currentUser.id];
      const newBalance = userWallet.balance - item.costPaws;

      const newInv = [...(prev.inventory[currentUser.id] || []), itemId];

      const newActivity = {
        id: 'act-' + Date.now(),
        userId: currentUser.id,
        userName: currentUser.name,
        text: `unlocked ${item.name}!`,
        badge: 'Shop 🛍️',
        time: 'Just now',
        icon: 'Sparkles',
      };

      return {
        ...prev,
        wallets: {
          ...prev.wallets,
          [currentUser.id]: {
            ...userWallet,
            balance: newBalance,
          },
        },
        inventory: {
          ...prev.inventory,
          [currentUser.id]: newInv,
        },
        activityFeed: [newActivity, ...prev.activityFeed.slice(0, 19)],
      };
    });

    return { success: true, message: `Successfully purchased ${item.name}!` };
  };

  // Equip Item on active cat
  const equipItem = (category, itemId) => {
    playSound('playPop');
    setState((prev) => {
      const cat = prev.cats[currentUser.id];
      const newEquipped = {
        ...cat.equipped,
        [category]: itemId,
      };

      return {
        ...prev,
        cats: {
          ...prev.cats,
          [currentUser.id]: {
            ...cat,
            equipped: newEquipped,
          },
        },
      };
    });
  };

  // Update Cat Appearance & Info
  const updateCat = (catData) => {
    playSound('playSuccess');
    setState((prev) => ({
      ...prev,
      cats: {
        ...prev.cats,
        [currentUser.id]: {
          ...prev.cats[currentUser.id],
          ...catData,
        },
      },
    }));
  };

  // Toggle Task Completion
  const toggleTask = (taskId) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const willComplete = !task.isCompleted;

    if (willComplete) {
      playSound('playSuccess');
      try {
        confetti({ particleCount: 25, spread: 50, origin: { y: 0.8 } });
      } catch (_) {}
      awardPawPoints(task.pointsAwarded || 15, `completed task "${task.title}"`);
    } else {
      playSound('playPop');
    }

    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              isCompleted: willComplete,
              completedAt: willComplete ? new Date().toISOString() : null,
            }
          : t
      ),
    }));
  };

  // Add a new Task
  const addTask = (taskData) => {
    playSound('playPop');
    const newTask = {
      id: 'task-' + Date.now(),
      userId: currentUser.id,
      title: taskData.title,
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      category: taskData.category || 'productivity',
      dueDate: taskData.dueDate || getLocalDateString(),
      isRecurring: Boolean(taskData.isRecurring),
      recurrencePattern: taskData.recurrencePattern || 'none',
      visibility: taskData.visibility || 'personal',
      isCompleted: false,
      completedAt: null,
      pointsAwarded: 15,
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  // Delete Task
  const deleteTask = (taskId) => {
    playSound('playPop');
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  // Log Habit Completion for Date
  const toggleHabitForDate = (habitId, dateStr = getLocalDateString()) => {
    const isDone = state.habitCompletions.some(
      (c) => c.habitId === habitId && c.date === dateStr && c.userId === currentUser.id
    );

    if (!isDone) {
      playSound('playCoin');
      awardPawPoints(10, 'completed daily habit check-in');
      setState((prev) => {
        const habit = prev.habits.find((h) => h.id === habitId);
        const newCompletions = [
          ...prev.habitCompletions,
          { habitId, userId: currentUser.id, date: dateStr },
        ];
        const userDates = newCompletions
          .filter((c) => c.habitId === habitId && c.userId === currentUser.id)
          .map((c) => c.date);
        const streak = calculateHabitStreak(userDates);

        return {
          ...prev,
          habitCompletions: newCompletions,
          habits: prev.habits.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  streakCount: streak,
                  bestStreak: Math.max(h.bestStreak || 0, streak),
                }
              : h
          ),
        };
      });
    } else {
      playSound('playPop');
      setState((prev) => {
        const newCompletions = prev.habitCompletions.filter(
          (c) => !(c.habitId === habitId && c.date === dateStr && c.userId === currentUser.id)
        );
        const userDates = newCompletions
          .filter((c) => c.habitId === habitId && c.userId === currentUser.id)
          .map((c) => c.date);
        const streak = calculateHabitStreak(userDates);

        return {
          ...prev,
          habitCompletions: newCompletions,
          habits: prev.habits.map((h) =>
            h.id === habitId ? { ...h, streakCount: streak } : h
          ),
        };
      });
    }
  };

  // Add Habit
  const addHabit = (habitData) => {
    playSound('playPop');
    const newHabit = {
      id: 'habit-' + Date.now(),
      userId: currentUser.id,
      title: habitData.title,
      icon: habitData.icon || 'Sparkles',
      color: habitData.color || '#8DA885',
      targetDaysPerWeek: habitData.targetDaysPerWeek || 7,
      visibility: habitData.visibility || 'personal',
      streakCount: 0,
      bestStreak: 0,
    };

    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }));
  };

  // Add Custom Tracker
  const addCustomTracker = (trackerData) => {
    playSound('playPop');
    const newTracker = {
      id: 'custom-' + Date.now(),
      userId: currentUser.id,
      name: trackerData.name,
      category: trackerData.category || 'personal',
      visibility: trackerData.visibility || 'personal',
      trackingType: trackerData.trackingType || 'number',
      unit: trackerData.unit || '',
      targetValue: trackerData.targetValue || 10,
      frequency: trackerData.frequency || 'daily',
      icon: trackerData.icon || 'Heart',
      color: trackerData.color || '#E68385',
      contributesRewards: Boolean(trackerData.contributesRewards),
    };

    setState((prev) => ({
      ...prev,
      customTrackers: [...prev.customTrackers, newTracker],
    }));
  };

  // Log Custom Tracker Entry
  const logTrackerEntry = (trackerId, entryData) => {
    playSound('playSuccess');
    const newEntry = {
      id: 'entry-' + Date.now(),
      trackerId,
      userId: currentUser.id,
      date: getLocalDateString(),
      ...entryData,
    };

    awardPawPoints(10, 'logged custom tracker progress');

    setState((prev) => ({
      ...prev,
      trackerEntries: [newEntry, ...prev.trackerEntries],
    }));
  };

  // Update Café Room Furniture Placement
  const updateRoomSlot = (slotKey, itemId) => {
    playSound('playPop');
    setState((prev) => ({
      ...prev,
      roomLayout: {
        ...prev.roomLayout,
        [slotKey]: itemId,
      },
    }));
  };

  // Update Health / Wellness Log
  const updateHealthLog = (data) => {
    setState((prev) => ({
      ...prev,
      healthLog: {
        ...prev.healthLog,
        ...data,
      },
    }));
  };

  // Add Finance Transaction
  const addFinanceTransaction = (tx) => {
    playSound('playCoin');
    setState((prev) => {
      const isExpense = tx.type === 'expense';
      const newSpent = isExpense ? prev.financeLog.spent + tx.amount : prev.financeLog.spent;
      return {
        ...prev,
        financeLog: {
          ...prev.financeLog,
          spent: newSpent,
          transactions: [
            { id: 'tx-' + Date.now(), ...tx },
            ...prev.financeLog.transactions,
          ],
        },
      };
    });
  };

  // Increment Challenge Count
  const advanceChallenge = (challengeId) => {
    playSound('playSuccess');
    setState((prev) => ({
      ...prev,
      sharedChallenges: prev.sharedChallenges.map((c) => {
        if (c.id !== challengeId) return c;
        const newCount = Math.min(c.targetCount, c.currentCount + 1);
        const finished = newCount >= c.targetCount;
        if (finished && !c.isCompleted) {
          awardPawPoints(c.rewardPoints, `completed shared challenge "${c.title}"!`);
          try {
            confetti({ particleCount: 50, spread: 80, origin: { y: 0.5 } });
          } catch (_) {}
        }
        return {
          ...c,
          currentCount: newCount,
          isCompleted: finished,
        };
      }),
    }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        activeUserKey,
        setActiveUserKey,
        currentUser,
        peerUser,
        currentCat,
        currentWallet,
        currentInventory,
        activeTab,
        setActiveTab,
        soundEnabled,
        setSoundEnabled,
        playSound,
        switchUser,
        awardPawPoints,
        purchaseItem,
        equipItem,
        updateCat,
        toggleTask,
        addTask,
        deleteTask,
        toggleHabitForDate,
        addHabit,
        addCustomTracker,
        logTrackerEntry,
        updateRoomSlot,
        updateHealthLog,
        addFinanceTransaction,
        advanceChallenge,
        supabaseStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
