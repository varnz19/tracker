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
