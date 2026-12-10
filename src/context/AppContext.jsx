import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { sounds } from '../lib/soundEffects';
import { deriveCatFromHabits } from '../lib/catHabitEngine';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';

const AppContext = createContext();

function createEmptyState() {
  return {
    space: {
      id: null,
      name: 'Our Cozy Pixel Café',
      inviteCode: '',
      members: [],
    },
    members: [],
    cats: {},
    wallets: {},
    inventory: {},
    roomLayout: {
      counter: 'espresso_bar',
      table: 'wooden_booth',
      cushion: 'cat_cushion_pink',
      plant: 'monstera_pot',
      shelf: 'pastry_shelf',
      lighting: 'fairy_lamps',
      rug: 'woven_paw_rug',
    },
    tasks: [],
    habits: [],
    habitCompletions: [],
    sharedChallenges: [],
    achievements: [],
    customTrackers: [],
    trackerEntries: [],
    activityFeed: [],
    studySessions: [],
    books: [],
    bucketList: [],
    countdowns: [],
    healthLog: {
      waterGlasses: 0,
      sleepHours: 8,
      currentMood: '',
      journalNotes: '',
    },
    financeLog: {
      budget: 0,
      spent: 0,
      savingsGoal: 0,
      savingsCurrent: 0,
      noSpendStreak: 0,
      transactions: [],
    },
    calorieLog: {
      dailyGoal: 2000,
      totalCalories: 0,
      entries: [],
    },
  };
}

export function AppProvider({ children }) {
  const [activeTab, setActiveTab] = useState('cafe');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    backend: 'Render Node/Express',
    demoMode: true,
    googleClientIdConfigured: false,
    seats: [{ seat: 1, open: true }, { seat: 2, open: true }],
    message: 'Connecting to backend...',
  });

  const [state, setState] = useState(createEmptyState);

  const playSound = useCallback(
    (soundFn) => {
      if (soundEnabled && sounds[soundFn]) {
        sounds[soundFn]();
      }
    },
    [soundEnabled]
  );

  const applyWorkspacePayload = useCallback((payload) => {
    if (!payload) return;
    if (payload.needsOnboarding) {
      setNeedsOnboarding(true);
      setState(createEmptyState());
      return;
    }
    setNeedsOnboarding(false);
    setState((prev) => ({
      ...prev,
      ...payload,
    }));
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const h = await apiRequest('/api/health');
      setBackendStatus({
        connected: Boolean(h.ok),
        backend: h.backend || 'Render Node/Express + SQLite',
        demoMode: Boolean(h.demoMode),
        googleClientIdConfigured: Boolean(h.googleClientIdConfigured),
        allowedEmailsCount: h.allowedEmailsCount || 0,
        registeredUsersCount: h.registeredUsersCount || 0,
        maxUsers: h.maxUsers || 2,
        seats: h.seats || [],
        message: 'Connected to Render Node/Express Backend',
      });
    } catch (err) {
      setBackendStatus((prev) => ({
        ...prev,
        connected: false,
        message: err.message || 'Backend unreachable',
      }));
    }
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    setDataLoading(true);
    try {
      const data = await apiRequest('/api/workspace');
      applyWorkspacePayload(data);
    } catch (err) {
      console.error('Failed to load workspace:', err);
    } finally {
      setDataLoading(false);
    }
  }, [applyWorkspacePayload]);

  // Initial session & backend check
  useEffect(() => {
    let mounted = true;
    async function init() {
      await refreshHealth();
      const token = getStoredToken();
      if (!token) {
        if (mounted) setAuthLoading(false);
        return;
      }

      try {
        const me = await apiRequest('/api/auth/me');
        if (!mounted) return;
        setAuthUser(me.user);
        await loadWorkspaceData();
      } catch {
        setStoredToken('');
        if (mounted) {
          setAuthUser(null);
          setState(createEmptyState());
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [refreshHealth, loadWorkspaceData]);

  // Periodic background sync when signed in so both seats see updates
  useEffect(() => {
    if (!authUser || needsOnboarding) return undefined;
    const interval = setInterval(() => {
      apiRequest('/api/workspace')
        .then((data) => applyWorkspacePayload(data))
        .catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, [authUser, needsOnboarding, applyWorkspacePayload]);

  const signInWithGoogleToken = async (idToken) => {
    setAuthError('');
    try {
      const res = await apiRequest('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });
      setStoredToken(res.token);
      setAuthUser(res.user);
      await loadWorkspaceData();
      await refreshHealth();
      return { success: true };
    } catch (err) {
      setAuthError(err.message || 'Google verification failed.');
      return { success: false, message: err.message };
    }
  };

  const signInDemoSeat = async (seat) => {
    setAuthError('');
    try {
      const res = await apiRequest('/api/auth/demo', {
        method: 'POST',
        body: JSON.stringify({ seat }),
      });
      setStoredToken(res.token);
      setAuthUser(res.user);
      await loadWorkspaceData();
      await refreshHealth();
      return { success: true };
    } catch (err) {
      setAuthError(err.message || 'Could not enter demo seat.');
      return { success: false, message: err.message };
    }
  };

  const signOut = async () => {
    setStoredToken('');
    setAuthUser(null);
    setAuthError('');
    setNeedsOnboarding(false);
    setState(createEmptyState());
    await refreshHealth();
  };

  const completeOnboarding = async (payload) => {
    try {
      const data = await apiRequest('/api/onboarding', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      applyWorkspacePayload(data);
      await refreshHealth();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || 'Setup failed' };
    }
  };

  const isAuthorized = Boolean(authUser && !authError);

  const currentUser =
    state.members.find((m) => m.id === authUser?.id) ||
    (authUser
      ? {
          id: authUser.id,
          name: authUser.name || authUser.email?.split('@')[0] || 'You',
          email: authUser.email || '',
          role: 'member',
          initialGoal: {},
        }
      : { id: '', name: '', email: '', role: 'member', initialGoal: {} });

  const partnerUser = state.members.find((m) => m.id !== currentUser.id) || null;
  const currentCat = state.cats[currentUser.id] || null;
  const partnerCat = partnerUser ? state.cats[partnerUser.id] || null : null;
  const currentWallet = state.wallets[currentUser.id] || { balance: 0, totalEarned: 0 };
  const currentInventory = state.inventory[currentUser.id] || [];

  const syncCatWithHabits = async (
    overrideGoal = null,
    explicitApplyAll = false,
    nextWorkspace = null
  ) => {
    const srcState = nextWorkspace || state;
    const cat = srcState.cats?.[currentUser.id];
    if (!currentUser.id || !cat) return;

    const member = (srcState.members || []).find((m) => m.id === currentUser.id);
    const goal = overrideGoal || member?.initialGoal || {};
    const derived = deriveCatFromHabits({
      initialGoal: goal,
      habits: srcState.habits || [],
      habitCompletions: srcState.habitCompletions || [],
      healthLog: srcState.healthLog || {},
      userId: currentUser.id,
    });

    const catData = explicitApplyAll
      ? { ...derived.suggestedLook }
      : {
          expression: derived.recommendedExpression,
          habitAffinity: derived.dominantCategory,
          goalMotto: goal.title || cat.goalMotto || '',
          personality: derived.generatedPersonality,
          tailStyle: derived.bestStreak >= 7 ? 'star' : cat.tailStyle,
        };

    const updated = await apiRequest('/api/cat', {
      method: 'PUT',
      body: JSON.stringify({ catData, initialGoal: overrideGoal || undefined }),
    });
    applyWorkspacePayload(updated);
  };

  const awardPawPoints = async (_amount, reason, eventType = 'reward') => {
    if (eventType === 'cheer') {
      const updated = await apiRequest('/api/cheer', {
        method: 'POST',
        body: JSON.stringify({ partnerName: partnerUser?.name || 'Partner' }),
      });
      applyWorkspacePayload(updated);
      playSound('playCoin');
      return;
    }
    if (reason) playSound('playCoin');
  };

  const purchaseItem = async (itemId) => {
    try {
      const res = await apiRequest('/api/shop/purchase', {
        method: 'POST',
        body: JSON.stringify({ itemId }),
      });
      if (res.workspace) applyWorkspacePayload(res.workspace);
      playSound('playSuccess');
      try {
        confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
      } catch {
        // ignore confetti error
      }
      return { success: true, message: res.message };
    } catch (err) {
      playSound('playPop');
      return { success: false, message: err.message };
    }
  };

  const equipItem = async (category, itemId) => {
    playSound('playPop');
    if (!currentCat) return;
    const newEquipped = { ...currentCat.equipped, [category]: itemId };
    const updated = await apiRequest('/api/cat', {
      method: 'PUT',
      body: JSON.stringify({ catData: { equipped: newEquipped } }),
    });
    applyWorkspacePayload(updated);
  };

  const updateCat = async (catData, initialGoalUpdate = null) => {
    playSound('playSuccess');
    const updated = await apiRequest('/api/cat', {
      method: 'PUT',
      body: JSON.stringify({ catData, initialGoal: initialGoalUpdate }),
    });
    applyWorkspacePayload(updated);
  };

  const addTask = async (taskData) => {
    playSound('playPop');
    const updated = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
    applyWorkspacePayload(updated);
  };

  const toggleTask = async (taskId) => {
    const task = state.tasks.find((t) => t.id === taskId);
    const willComplete = task ? !task.isCompleted : false;
    const updated = await apiRequest(`/api/tasks/${taskId}/toggle`, {
      method: 'PATCH',
    });
    applyWorkspacePayload(updated);
    if (willComplete) {
      playSound('playSuccess');
      try {
        confetti({ particleCount: 25, spread: 50, origin: { y: 0.8 } });
      } catch {
        // ignore
      }
    } else {
      playSound('playPop');
    }
  };

  const deleteTask = async (taskId) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' });
    applyWorkspacePayload(updated);
  };

  const addHabit = async (habitData) => {
    playSound('playPop');
    const updated = await apiRequest('/api/habits', {
      method: 'POST',
      body: JSON.stringify(habitData),
    });
    applyWorkspacePayload(updated);
    await syncCatWithHabits(null, false, updated);
  };

  const deleteHabit = async (habitId) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/habits/${habitId}`, { method: 'DELETE' });
    applyWorkspacePayload(updated);
    await syncCatWithHabits(null, false, updated);
  };

  const toggleHabitForDate = async (habitId, dateStr) => {
    const updated = await apiRequest(`/api/habits/${habitId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ dateStr }),
    });
    playSound('playCoin');
    applyWorkspacePayload(updated);
    await syncCatWithHabits(null, false, updated);
  };

  const addCustomTracker = async (trackerData) => {
    playSound('playPop');
    const updated = await apiRequest('/api/trackers', {
      method: 'POST',
      body: JSON.stringify(trackerData),
    });
    applyWorkspacePayload(updated);
  };

  const logTrackerEntry = async (trackerId, entryData) => {
    playSound('playSuccess');
    const updated = await apiRequest(`/api/trackers/${trackerId}/entries`, {
      method: 'POST',
      body: JSON.stringify(entryData),
    });
    applyWorkspacePayload(updated);
  };

  const updateRoomSlot = async (slotKey, itemId) => {
    playSound('playPop');
    const nextLayout = { ...state.roomLayout, [slotKey]: itemId };
    const updated = await apiRequest('/api/room', {
      method: 'PUT',
      body: JSON.stringify({ roomLayout: nextLayout }),
    });
    applyWorkspacePayload(updated);
  };

  const updateHealthLog = async (data) => {
    const updated = await apiRequest('/api/health-log', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    applyWorkspacePayload(updated);
    await syncCatWithHabits(null, false, updated);
  };

  const updateFinanceSettings = async (updates) => {
    playSound('playSuccess');
    const updated = await apiRequest('/api/finance/settings', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    applyWorkspacePayload(updated);
  };

  const addFinanceTransaction = async (tx) => {
    playSound('playCoin');
    const updated = await apiRequest('/api/finance/transactions', {
      method: 'POST',
      body: JSON.stringify(tx),
    });
    applyWorkspacePayload(updated);
  };

  const logStudySession = async ({ subject, durationMinutes = 25 }) => {
    const updated = await apiRequest('/api/study-sessions', {
      method: 'POST',
      body: JSON.stringify({ subject, durationMinutes }),
    });
    applyWorkspacePayload(updated);
  };

  const addBook = async (bookData) => {
    playSound('playPop');
    const updated = await apiRequest('/api/books', {
      method: 'POST',
      body: JSON.stringify(bookData),
    });
    applyWorkspacePayload(updated);
  };

  const toggleBookFinished = async (bookId) => {
    playSound('playSuccess');
    const updated = await apiRequest(`/api/books/${bookId}/toggle`, { method: 'PATCH' });
    applyWorkspacePayload(updated);
  };

  const deleteBook = async (bookId) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/books/${bookId}`, { method: 'DELETE' });
    applyWorkspacePayload(updated);
  };

  const addBucketItem = async (text) => {
    playSound('playPop');
    const updated = await apiRequest('/api/bucket-list', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    applyWorkspacePayload(updated);
  };

  const toggleBucketItem = async (itemId) => {
    playSound('playSuccess');
    const updated = await apiRequest(`/api/bucket-list/${itemId}/toggle`, { method: 'PATCH' });
    applyWorkspacePayload(updated);
  };

  const deleteBucketItem = async (itemId) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/bucket-list/${itemId}`, { method: 'DELETE' });
    applyWorkspacePayload(updated);
  };

  const addCountdown = async (cd) => {
    playSound('playPop');
    const updated = await apiRequest('/api/countdowns', {
      method: 'POST',
      body: JSON.stringify(cd),
    });
    applyWorkspacePayload(updated);
  };

  const deleteCountdown = async (id) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/countdowns/${id}`, { method: 'DELETE' });
    applyWorkspacePayload(updated);
  };

  const addSharedChallenge = async (chal) => {
    playSound('playPop');
    const updated = await apiRequest('/api/challenges', {
      method: 'POST',
      body: JSON.stringify(chal),
    });
    applyWorkspacePayload(updated);
  };

  const advanceChallenge = async (challengeId) => {
    playSound('playSuccess');
    const updated = await apiRequest(`/api/challenges/${challengeId}/advance`, { method: 'POST' });
    applyWorkspacePayload(updated);
  };

  const updateSpaceName = async (name) => {
    await apiRequest('/api/space/name', {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
    setState((prev) => ({ ...prev, space: { ...prev.space, name } }));
  };

  const updateCalorieGoal = async (goalPayload) => {
    playSound('playSuccess');
    const body = typeof goalPayload === 'number' ? { dailyGoal: goalPayload } : goalPayload;
    const updated = await apiRequest('/api/calories/goal', {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    applyWorkspacePayload(updated);
  };

  const addCalorieEntry = async (entry) => {
    playSound('playCoin');
    const updated = await apiRequest('/api/calories/entries', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
    applyWorkspacePayload(updated);
  };

  const deleteCalorieEntry = async (id) => {
    playSound('playPop');
    const updated = await apiRequest(`/api/calories/entries/${id}`, {
      method: 'DELETE',
    });
    applyWorkspacePayload(updated);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        authLoading,
        dataLoading,
        authUser,
        authError,
        isAuthorized,
        needsOnboarding,
        signInWithGoogleToken,
        signInDemoSeat,
        signOut,
        completeOnboarding,
        refreshSpace: loadWorkspaceData,
        currentUser,
        partnerUser,
        currentCat,
        partnerCat,
        currentWallet,
        currentInventory,
        activeTab,
        setActiveTab,
        soundEnabled,
        setSoundEnabled,
        playSound,
        awardPawPoints,
        purchaseItem,
        equipItem,
        updateCat,
        syncCatWithHabits,
        toggleTask,
        addTask,
        deleteTask,
        toggleHabitForDate,
        addHabit,
        deleteHabit,
        addCustomTracker,
        logTrackerEntry,
        updateRoomSlot,
        updateHealthLog,
        updateFinanceSettings,
        addFinanceTransaction,
        logStudySession,
        addBook,
        toggleBookFinished,
        deleteBook,
        addBucketItem,
        toggleBucketItem,
        deleteBucketItem,
        addCountdown,
        deleteCountdown,
        addSharedChallenge,
        advanceChallenge,
        updateSpaceName,
        updateCalorieGoal,
        addCalorieEntry,
        deleteCalorieEntry,
        supabaseStatus: backendStatus,
        backendStatus,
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
