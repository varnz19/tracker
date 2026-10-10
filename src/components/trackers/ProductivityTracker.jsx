import React, { useState } from 'react';
import { Check, Plus, Trash2, Calendar, Flag, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { filterVisibleItems, getLocalDateString } from '../../lib/trackerCalculations';

export function ProductivityTracker({ onOpenQuickAdd }) {
  const {
    state,
    currentUser,
    toggleTask,
    deleteTask,
    toggleHabitForDate,
    playSound,
  } = useApp();

  const [filter, setFilter] = useState('all'); // all | personal | shared

  // Filter tasks visible to current user
  const spaceMembers = state.space.members;
  const userVisibleTasks = filterVisibleItems(state.tasks, currentUser.id, spaceMembers);

  const filteredTasks = userVisibleTasks.filter((task) => {
    if (filter === 'personal') return task.visibility === 'personal' && task.userId === currentUser.id;
    if (filter === 'shared') return task.visibility === 'shared';
    return true;
  });

  // 7 days for the weekly habit view (past 6 days + today)
  const today = new Date();
  const weekDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return {
      dateStr: getLocalDateString(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      dayNum: d.getDate(),
      isToday: i === 6,
    };
  });

  const userVisibleHabits = filterVisibleItems(state.habits, currentUser.id, spaceMembers);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* HABITS SECTION */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>✨</span> Daily Habits &amp; Streaks
          </div>
          <button className="btn-pixel-secondary" onClick={onOpenQuickAdd}>
            <Plus size={14} /> Add Habit
          </button>
        </div>

        <table className="habits-grid-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '12px', color: 'var(--text-muted)' }}>Habit</th>
              <th style={{ textAlign: 'center', padding: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>Streak</th>
              {weekDays.map((d) => (
                <th key={d.dateStr} style={{ textAlign: 'center', padding: '6px', fontSize: '11px', color: d.isToday ? 'var(--color-strawberry-pink)' : 'var(--text-muted)' }}>
                  <div>{d.dayName}</div>
                  <div style={{ fontWeight: d.isToday ? '800' : '500' }}>{d.dayNum}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {userVisibleHabits.map((habit) => {
              return (
                <tr key={habit.id} className="habit-row-card">
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: habit.color || 'var(--color-sage-green)',
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '13px' }}>{habit.title}</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {habit.visibility === 'shared' ? 'Shared with bestie ♡' : 'Personal Habit'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="habit-streak-badge">
                      🔥 {habit.streakCount || 0}d
                    </span>
                  </td>
                  {weekDays.map((d) => {
                    const isDone = state.habitCompletions.some(
                      (c) => c.habitId === habit.id && c.date === d.dateStr && c.userId === currentUser.id
                    );
                    return (
                      <td key={d.dateStr} style={{ textAlign: 'center' }}>
                        <button
                          className={`habit-day-check ${isDone ? 'done' : ''}`}
                          onClick={() => toggleHabitForDate(habit.id, d.dateStr)}
                          title={`${habit.title} on ${d.dateStr}`}
                        >
                          {isDone && <Check size={14} strokeWidth={3} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* TASKS SECTION */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📋</span> Daily To-Do &amp; Productivity
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {/* Filter buttons */}
            <div className="user-switch-pill">
              <button
                className={`user-switch-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={`user-switch-btn ${filter === 'personal' ? 'active' : ''}`}
                onClick={() => setFilter('personal')}
              >
                Personal
              </button>
              <button
                className={`user-switch-btn ${filter === 'shared' ? 'active' : ''}`}
                onClick={() => setFilter('shared')}
              >
                Shared
              </button>
            </div>
            <button className="btn-pixel-primary" onClick={onOpenQuickAdd}>
              <Plus size={14} /> New Task
            </button>
          </div>
        </div>

        <div className="task-list">
          {filteredTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
              No tasks found in this view. Click "New Task" to add one! 🐾
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`task-item-card ${task.isCompleted ? 'completed' : ''}`}
              >
                <div className="task-left-group">
                  <button
                    className={`task-check-btn ${task.isCompleted ? 'checked' : ''}`}
                    onClick={() => toggleTask(task.id)}
                    title={task.isCompleted ? 'Mark incomplete' : 'Mark done (+15 🐾)'}
                  >
                    {task.isCompleted && <Check size={16} strokeWidth={3} />}
                  </button>

                  <div className="task-details">
                    <div className="task-title">{task.title}</div>
                    <div className="task-meta-row">
                      <span className={`badge-tag priority-${task.priority}`}>
                        <Flag size={10} /> {task.priority}
                      </span>
                      <span className={`badge-tag ${task.visibility}`}>
                        {task.visibility === 'shared' ? 'Shared' : 'Personal'}
                      </span>
                      {task.dueDate && (
                        <span>📅 Due: {task.dueDate}</span>
                      )}
                      {task.isRecurring && (
                        <span>🔄 Daily</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteTask(task.id)}
                  style={{ color: '#D90429', opacity: 0.6, padding: '4px' }}
                  title="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
