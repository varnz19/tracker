import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLocalDateString } from '../../lib/trackerCalculations';

export function CalendarView() {
  const { state, playSound } = useApp();

  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    playSound('playPop');
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    playSound('playPop');
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const todayStr = getLocalDateString();

  // Habit Heatmap: Last 12 weeks (84 days)
  const heatmapDays = Array.from({ length: 84 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (83 - i));
    const dStr = getLocalDateString(d);
    const count = state.habitCompletions.filter((c) => c.date === dStr).length;
    return { date: dStr, count };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 90-Day Habit Contribution Heatmap */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🌱</span> Habit Consistency Heatmap (12 Weeks)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>Less</span>
            <div className="heatmap-tile" />
            <div className="heatmap-tile lvl-1" />
            <div className="heatmap-tile lvl-2" />
            <div className="heatmap-tile lvl-3" />
            <span>More</span>
          </div>
        </div>

        <div className="heatmap-scroll">
          <div className="heatmap-grid">
            {heatmapDays.map((hd) => {
              let lvl = '';
              if (hd.count >= 3) lvl = 'lvl-3';
              else if (hd.count === 2) lvl = 'lvl-2';
              else if (hd.count === 1) lvl = 'lvl-1';

              return (
                <div
                  key={hd.date}
                  className={`heatmap-tile ${lvl}`}
                  title={`${hd.date}: ${hd.count} habits completed`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Monthly Interactive Calendar */}
      <div className="pixel-card">
        <div className="calendar-header-row">
          <div className="pixel-card-title">
            <span>📅</span> {monthNames[month]} {year}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-pixel-secondary" onClick={prevMonth} style={{ padding: '6px 10px' }}>
              <ChevronLeft size={16} />
            </button>
            <button className="btn-pixel-secondary" onClick={nextMonth} style={{ padding: '6px 10px' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="calendar-day-header">{d}</div>
          ))}

          {/* Empty cells before month start */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="calendar-cell" style={{ opacity: 0.3 }} />
          ))}

          {/* Days of month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = dateStr === todayStr;

            // Find tasks due on this date
            const dueTasks = state.tasks.filter((t) => t.dueDate === dateStr);
            // Habits done on this date
            const habitCount = state.habitCompletions.filter((c) => c.date === dateStr).length;

            return (
              <div key={dayNum} className={`calendar-cell ${isToday ? 'today' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="calendar-cell-date">{dayNum}</span>
                  {habitCount > 0 && (
                    <span style={{ fontSize: '9px', color: '#2E7D32', fontWeight: '800' }}>
                      {habitCount}✨
                    </span>
                  )}
                </div>

                {dueTasks.map((t) => (
                  <div key={t.id} className="calendar-event-dot" title={t.title}>
                    {t.isCompleted ? '✓ ' : '• '} {t.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
