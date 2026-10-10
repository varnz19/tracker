import { describe, it, expect } from 'vitest';
import {
  calculateLevelFromExp,
  calculateHabitStreak,
  filterVisibleItems,
  calculateRewardPoints,
  calculateCompletionRate,
  getLocalDateString,
} from '../lib/trackerCalculations';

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

    // If broken streak (missed yesterday and today)
    const oldDates = ['2026-01-01', '2026-01-02'];
    expect(calculateHabitStreak(oldDates)).toBe(0);
  });

  it('enforces privacy filters between users', () => {
    const currentUserId = 'sam-user';
    const peerUserId = 'varnz-user';
    const spaceMembers = [currentUserId, peerUserId];

    const items = [
      { id: 1, userId: 'sam-user', visibility: 'personal', title: 'Private Sam Journal' },
      { id: 2, userId: 'sam-user', visibility: 'shared', title: 'Shared Café Goal' },
      { id: 3, userId: 'varnz-user', visibility: 'personal', title: 'Private Varnz Secret' },
      { id: 4, userId: 'varnz-user', visibility: 'shared', title: 'Shared Reading Habit' },
      { id: 5, userId: 'stranger', visibility: 'personal', title: 'Stranger Note' },
    ];

    const visibleToSam = filterVisibleItems(items, currentUserId, spaceMembers);

    // Sam should see: item 1 (his personal), item 2 (his shared), item 4 (varnz's shared)
    // Sam should NOT see item 3 (Varnz's personal) or item 5 (Stranger)
    expect(visibleToSam.map((i) => i.id)).toEqual([1, 2, 4]);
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
