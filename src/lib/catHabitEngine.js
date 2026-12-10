import { getLocalDateString } from './trackerCalculations';

export const GOAL_THEMES = {
  health: {
    id: 'health',
    label: 'Health & Hydration',
    emoji: '💧',
    archetype: 'Dewdrop Botanical Cat',
    description: 'Calm sage & cream tones tuned to hydration, sleep, and wellness routines.',
    furPreset: 'cream_puff',
    furColor: '#B5C99A',
    furPattern: 'tabby',
    eyeColor: '#8DA885',
    earStyle: 'folded',
    tailStyle: 'fluffy',
    accentColor: '#70A9A1',
    defaultHabitIcon: 'Droplets',
    starterEquipped: {
      clothing: 'cozy_knit_sweater',
      headwear: 'strawberry_beret',
      accessory: 'bell_collar',
    },
    milestoneItem: 'flower_crown',
  },
  study: {
    id: 'study',
    label: 'Study & Deep Work',
    emoji: '📚',
    archetype: 'Starlight Scholar Cat',
    description: 'Cosmic lavender & star-tail traits inspired by Pomodoro focus and learning.',
    furPreset: 'starlight_lavender',
    furColor: '#CDB4DB',
    furPattern: 'spots',
    eyeColor: '#7D6B91',
    earStyle: 'round',
    tailStyle: 'star',
    accentColor: '#7D6B91',
    defaultHabitIcon: 'BookOpen',
    starterEquipped: {
      clothing: 'cozy_knit_sweater',
      headwear: 'strawberry_beret',
      accessory: 'bell_collar',
    },
    milestoneItem: 'heart_glasses',
  },
  productivity: {
    id: 'productivity',
    label: 'Productivity & Routine',
    emoji: '☕',
    archetype: 'Artisan Barista Cat',
    description: 'Warm ginger stripes and barista apron fueled by daily to-dos and streaks.',
    furPreset: 'ginger_biscuit',
    furColor: '#E29578',
    furPattern: 'stripes',
    eyeColor: '#F4A261',
    earStyle: 'pointed',
    tailStyle: 'fluffy',
    accentColor: '#D4A373',
    defaultHabitIcon: 'Sparkles',
    starterEquipped: {
      clothing: 'cafe_apron',
      headwear: 'strawberry_beret',
      accessory: 'bell_collar',
    },
    milestoneItem: 'baker_chef_hat',
  },
  personal: {
    id: 'personal',
    label: 'Mindfulness & Reading',
    emoji: '🌸',
    archetype: 'Cozy Bookworm Cat',
    description: 'Strawberry calico charm shaped by journaling, reading, and mindful moments.',
    furPreset: 'strawberry_calico',
    furColor: '#F7CAD0',
    furPattern: 'calico',
    eyeColor: '#70A9A1',
    earStyle: 'folded',
    tailStyle: 'bobtail',
    accentColor: '#E68385',
    defaultHabitIcon: 'Heart',
    starterEquipped: {
      clothing: 'cozy_knit_sweater',
      headwear: 'strawberry_beret',
      accessory: 'bell_collar',
    },
    milestoneItem: 'frog_beanie',
  },
  finance: {
    id: 'finance',
    label: 'Mindful Spending & Savings',
    emoji: '🪙',
    archetype: 'Velvet Purrse Cat',
    description: 'Sleek tuxedo velvet look powered by no-spend streaks and savings goals.',
    furPreset: 'midnight_velvet',
    furColor: '#2B2B36',
    furPattern: 'tuxedo',
    eyeColor: '#F2C94C',
    earStyle: 'pointed',
    tailStyle: 'sleek',
    accentColor: '#DDA15E',
    defaultHabitIcon: 'PiggyBank',
    starterEquipped: {
      clothing: 'cafe_apron',
      headwear: 'strawberry_beret',
      accessory: 'bell_collar',
    },
    milestoneItem: 'plaid_scarf',
  },
};

export function getGoalTheme(category = 'health') {
  return GOAL_THEMES[category] || GOAL_THEMES.health;
}

/**
 * Derives cat visual customization, expression, evolution tier, and unlocked habit traits
 * strictly from the user's initial goal and actual tracked habits/progress.
 */
export function deriveCatFromHabits({
  initialGoal = {},
  habits = [],
  habitCompletions = [],
  healthLog = {},
  userId = '',
  todayStr = getLocalDateString(),
}) {
  const userHabits = userId ? habits.filter((h) => h.userId === userId) : habits;
  const userCompletions = userId
    ? habitCompletions.filter((c) => c.userId === userId)
    : habitCompletions;

  // Determine dominant category weighted by tracked habits & completions
  const categoryScores = {};
  if (initialGoal?.category && GOAL_THEMES[initialGoal.category]) {
    categoryScores[initialGoal.category] = (categoryScores[initialGoal.category] || 0) + 1.5;
  }

  for (const h of userHabits) {
    const cat = GOAL_THEMES[h.category] ? h.category : 'productivity';
    const completionsForHabit = userCompletions.filter((c) => c.habitId === h.id).length;
    categoryScores[cat] = (categoryScores[cat] || 0) + 1 + completionsForHabit * 0.5;
  }

  let dominantCategory = initialGoal?.category || 'health';
  let bestScore = -1;
  for (const [cat, score] of Object.entries(categoryScores)) {
    if (score > bestScore) {
      bestScore = score;
      dominantCategory = cat;
    }
  }

  const theme = getGoalTheme(dominantCategory);
  const totalHabits = userHabits.length;
  const completedToday = userHabits.filter((h) =>
    userCompletions.some((c) => c.habitId === h.id && c.date === todayStr)
  ).length;
  const completionRatioToday = totalHabits > 0 ? completedToday / totalHabits : 0;
  const maxStreak = userHabits.reduce((max, h) => Math.max(max, h.streakCount || 0), 0);
  const bestStreak = userHabits.reduce((max, h) => Math.max(max, h.bestStreak || 0), 0);
  const totalCheckins = userCompletions.length;

  // Evolution tier from real tracked check-ins and streaks
  let evolutionTier = { id: 'apprentice', label: 'Kitten Apprentice', badge: '🌱 Tier 1' };
  if (totalCheckins >= 30 || bestStreak >= 14) {
    evolutionTier = { id: 'guardian', label: 'Starlight Guardian', badge: '🌟 Tier 4' };
  } else if (totalCheckins >= 14 || bestStreak >= 7) {
    evolutionTier = { id: 'master', label: 'Habit Master', badge: '✨ Tier 3' };
  } else if (totalCheckins >= 5 || bestStreak >= 3) {
    evolutionTier = { id: 'regular', label: 'Cozy Regular', badge: '☕ Tier 2' };
  }

  // Dynamic expression based on today's tracked habits and sleep
  let recommendedExpression = 'content';
  if (typeof healthLog?.sleepHours === 'number' && healthLog.sleepHours > 0 && healthLog.sleepHours < 5.5) {
    recommendedExpression = 'sleepy';
  } else if (completionRatioToday >= 0.75 || maxStreak >= 5) {
    recommendedExpression = 'happy';
  } else if (completionRatioToday > 0 || totalCheckins > 0) {
    recommendedExpression = 'playful';
  }

  // Upgrade tail to star when user achieves 7+ day streak or Tier 3+
  const evolvedTail = maxStreak >= 7 || bestStreak >= 7 ? 'star' : theme.tailStyle;

  const unlockedTraits = [
    {
      id: 'initial_goal',
      label: 'Initial Goal Set',
      detail: initialGoal?.title ? `"${initialGoal.title}"` : 'Set your initial goal',
      unlocked: Boolean(initialGoal?.title),
    },
    {
      id: 'habit_active',
      label: `${theme.archetype} Affinity`,
      detail: `Aligned to ${theme.label}`,
      unlocked: totalHabits > 0 || Boolean(initialGoal?.category),
    },
    {
      id: 'streak_3',
      label: '3-Day Streak Spark',
      detail: `Best streak: ${bestStreak}/3 days`,
      unlocked: bestStreak >= 3,
    },
    {
      id: 'streak_7',
      label: '7-Day Starlight Tail',
      detail: `Best streak: ${bestStreak}/7 days`,
      unlocked: bestStreak >= 7,
    },
    {
      id: 'checkins_15',
      label: '15 Habit Check-Ins',
      detail: `${totalCheckins}/15 check-ins logged`,
      unlocked: totalCheckins >= 15,
    },
    {
      id: 'hydrated_8',
      label: '8-Glass Hydration Glow',
      detail: `${healthLog?.waterGlasses || 0}/8 glasses today`,
      unlocked: (healthLog?.waterGlasses || 0) >= 8,
    },
  ];

  const goalSnippet = initialGoal?.title
    ? `Goal: ${initialGoal.title}`
    : `${theme.label} Companion`;
  const streakSnippet = maxStreak > 0 ? ` • ${maxStreak}d streak` : '';
  const generatedPersonality = `${theme.archetype} • ${goalSnippet}${streakSnippet}`;

  return {
    dominantCategory,
    theme,
    totalHabits,
    completedToday,
    completionRatioToday,
    maxStreak,
    bestStreak,
    totalCheckins,
    evolutionTier,
    recommendedExpression,
    unlockedTraits,
    generatedPersonality,
    suggestedLook: {
      furPreset: theme.furPreset,
      furColor: theme.furColor,
      furPattern: theme.furPattern,
      eyeColor: theme.eyeColor,
      earStyle: theme.earStyle,
      tailStyle: evolvedTail,
      expression: recommendedExpression,
      equipped: { ...theme.starterEquipped },
      personality: generatedPersonality,
      habitAffinity: dominantCategory,
      goalMotto: initialGoal?.title || '',
    },
  };
}
