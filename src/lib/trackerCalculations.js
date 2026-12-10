/**
 * Tracker and Reward calculations
 * Pure, deterministic functions ready for unit testing.
 */

export function calculateLevelFromExp(exp = 0) {
  // 100 EXP per level
  const safeExp = Math.max(0, Number(exp) || 0);
  const level = Math.floor(safeExp / 100) + 1;
  const currentLevelExp = safeExp % 100;
  const expToNextLevel = 100 - currentLevelExp;
  return { level, currentLevelExp, expToNextLevel, totalExp: safeExp };
}

export function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateHabitStreak(completionDates = []) {
  if (!completionDates || completionDates.length === 0) return 0;

  // Deduplicate and sort descending (most recent first)
  const uniqueSorted = Array.from(new Set(completionDates)).sort().reverse();
  
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const todayStr = getLocalDateString(today);
  const yestStr = getLocalDateString(yesterday);

  // If not completed today or yesterday, streak is 0
  const mostRecent = uniqueSorted[0];
  if (mostRecent !== todayStr && mostRecent !== yestStr) {
    return 0;
  }

  let streak = 0;
  let checkDate = new Date(mostRecent === todayStr ? today : yesterday);

  for (const dateStr of uniqueSorted) {
    const expectedStr = getLocalDateString(checkDate);
    if (dateStr === expectedStr) {
      streak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function filterVisibleItems(items = [], currentUserId = '', spaceMemberUserIds = []) {
  return items.filter((item) => {
    // 1. If user is owner, always visible
    if (item.userId === currentUserId) return true;
    // 2. If visibility is 'shared', visible only to authorized peers in same space
    if (item.visibility === 'shared') {
      return spaceMemberUserIds.includes(item.userId) || spaceMemberUserIds.includes(currentUserId);
    }
    // 3. Otherwise private
    return false;
  });
}

export function calculateRewardPoints(activityType) {
  switch (activityType) {
    case 'task_complete':
      return 15;
    case 'habit_complete':
      return 10;
    case 'study_pomodoro':
      return 25;
    case 'challenge_milestone':
      return 50;
    case 'streak_bonus_7':
      return 35;
    default:
      return 5;
  }
}

export function calculateCompletionRate(tasks = []) {
  if (!tasks.length) return 0;
  const completed = tasks.filter((t) => t.isCompleted).length;
  return Math.round((completed / tasks.length) * 100);
}

export function calculateCalorieSummary(entries = [], dailyGoal = 2000) {
  const consumed = entries.reduce((sum, e) => sum + (Number(e.calories) || 0), 0);
  const proteinG = entries.reduce((sum, e) => sum + (Number(e.proteinG) || 0), 0);
  const carbsG = entries.reduce((sum, e) => sum + (Number(e.carbsG) || 0), 0);
  const fatG = entries.reduce((sum, e) => sum + (Number(e.fatG) || 0), 0);
  const safeGoal = Math.max(0, Number(dailyGoal) || 0);
  const remaining = Math.max(0, safeGoal - consumed);
  const pct = safeGoal > 0 ? Math.min(100, Math.round((consumed / safeGoal) * 100)) : 0;
  return {
    consumed,
    dailyGoal: safeGoal,
    remaining,
    overGoal: safeGoal > 0 && consumed > safeGoal,
    pct,
    proteinG,
    carbsG,
    fatG,
  };
}

export function calculateBmiAndCalories({
  weightKg = 0,
  heightCm = 0,
  age = 25,
  sex = 'female',
  activityLevel = 'moderate',
  weightGoal = 'maintain',
} = {}) {
  const w = Number(weightKg) || 0;
  const h = Number(heightCm) || 0;
  const a = Math.max(10, Number(age) || 25);

  if (w <= 0 || h <= 0) {
    return null;
  }

  const heightM = h / 100;
  const bmi = Number((w / (heightM * heightM)).toFixed(1));

  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 30) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'male' ? 5 : -161);
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };
  const tdee = Math.round(bmr * (multipliers[activityLevel] || 1.55));

  let recommendedCalories = tdee;
  if (weightGoal === 'lose') {
    recommendedCalories = Math.max(1200, tdee - 400);
  } else if (weightGoal === 'gain') {
    recommendedCalories = tdee + 300;
  }

  return {
    bmi,
    bmiCategory,
    bmr: Math.round(bmr),
    tdee,
    recommendedCalories,
  };
}
