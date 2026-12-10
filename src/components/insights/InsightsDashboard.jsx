import React, { useState, useMemo } from 'react';
import { Download, Filter, BarChart3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateCompletionRate, getLocalDateString } from '../../lib/trackerCalculations';

export function InsightsDashboard() {
  const { state, currentUser, partnerUser, playSound } = useApp();

  const [timeHorizon, setTimeHorizon] = useState('7d'); // '7d' | '30d' | 'all'
  const [entityFilter, setEntityFilter] = useState('combined'); // 'combined' | 'me' | 'partner'
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const horizonDays = timeHorizon === '7d' ? 7 : timeHorizon === '30d' ? 30 : null;
  const cutoffDateStr = useMemo(() => {
    if (!horizonDays) return null;
    const d = new Date();
    d.setDate(d.getDate() - (horizonDays - 1));
    return getLocalDateString(d);
  }, [horizonDays]);

  const matchesEntity = React.useCallback(
    (userId) => {
      if (entityFilter === 'me') return userId === currentUser.id;
      if (entityFilter === 'partner') return partnerUser ? userId === partnerUser.id : false;
      return true;
    },
    [entityFilter, currentUser.id, partnerUser]
  );

  // Filtered Tasks & Habits
  const filteredTasks = state.tasks.filter((t) => {
    if (!matchesEntity(t.userId)) return false;
    if (!cutoffDateStr || !t.dueDate) return true;
    return t.dueDate >= cutoffDateStr;
  });

  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t) => t.isCompleted).length;
  const taskRate = calculateCompletionRate(filteredTasks);

  const filteredHabits = state.habits.filter((h) => matchesEntity(h.userId));
  const filteredCompletions = state.habitCompletions.filter((c) => {
    if (!matchesEntity(c.userId)) return false;
    if (!cutoffDateStr) return true;
    return c.date >= cutoffDateStr;
  });

  const windowDaysCount = horizonDays || 30;
  const habitRate =
    filteredHabits.length > 0
      ? Math.min(100, Math.round((filteredCompletions.length / (filteredHabits.length * windowDaysCount)) * 100))
      : 0;

  // Hydration & Finance (private to currentUser)
  const waterGlasses = state.healthLog?.waterGlasses || 0;
  const hydrationRate = Math.round((waterGlasses / 8) * 100);

  const spent = state.financeLog?.spent || 0;
  const budget = state.financeLog?.budget || 0;
  const budgetBurnPct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;

  const savingsCurrent = state.financeLog?.savingsCurrent || 0;
  const savingsGoal = state.financeLog?.savingsGoal || 0;
  const savingsPct = savingsGoal > 0 ? Math.min(100, Math.round((savingsCurrent / savingsGoal) * 100)) : 0;

  // Real Duo Synergy: completion percentage across shared items
  const sharedTasks = state.tasks.filter((t) => t.visibility === 'shared');
  const sharedTasksDone = sharedTasks.filter((t) => t.isCompleted).length;
  const sharedChallengesTotal = state.sharedChallenges.length;
  const sharedChallengesDone = state.sharedChallenges.filter((c) => c.isCompleted).length;
  const totalSharedItems = sharedTasks.length + sharedChallengesTotal;
  const synergyPct =
    totalSharedItems > 0
      ? Math.round(((sharedTasksDone + sharedChallengesDone) / totalSharedItems) * 100)
      : 0;

  // Real Daily Completion Trend (Past 7 days)
  const dailyTarget = Math.max(1, filteredHabits.length);
  const trendSeries = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = getLocalDateString(d);
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

      const habitsOnDay = state.habitCompletions.filter(
        (c) => c.date === dateStr && matchesEntity(c.userId)
      ).length;
      const tasksOnDay = state.tasks.filter(
        (t) =>
          t.isCompleted &&
          matchesEntity(t.userId) &&
          (t.completedAt ? getLocalDateString(new Date(t.completedAt)) === dateStr : t.dueDate === dateStr)
      ).length;

      const completed = habitsOnDay + tasksOnDay;
      return {
        dateStr,
        day: dayLabel,
        completed,
        target: dailyTarget,
        label: `${dayLabel} (${dateStr}): ${completed} completed (Goal: ${dailyTarget})`,
      };
    });
  }, [state.habitCompletions, state.tasks, entityFilter, dailyTarget, currentUser.id, partnerUser]);

  const maxTrendVal = Math.max(dailyTarget, ...trendSeries.map((pt) => pt.completed), 4);
  const chartPoints = trendSeries.map((pt, idx) => {
    const x = 40 + idx * 68;
    const y = 160 - (pt.completed / maxTrendVal) * 120;
    return { ...pt, x, y: Math.round(y) };
  });
  const targetLineY = Math.round(160 - (dailyTarget / maxTrendVal) * 120);
  const polylineStr = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPolygonStr = `40,165 ${polylineStr} ${chartPoints[chartPoints.length - 1].x},165`;

  // Real Study Focus Aggregation from studySessions
  const studyBreakdown = useMemo(() => {
    const relevantSessions = state.studySessions.filter((s) => {
      if (!matchesEntity(s.userId)) return false;
      if (!cutoffDateStr || !s.completedAt) return true;
      return getLocalDateString(new Date(s.completedAt)) >= cutoffDateStr;
    });

    const totals = {};
    let grandMinutes = 0;
    for (const s of relevantSessions) {
      const mins = s.durationMinutes || 25;
      totals[s.subject] = (totals[s.subject] || 0) + mins;
      grandMinutes += mins;
    }

    const palette = ['#D4A373', '#E68385', '#8DA885', '#98C1D9', '#B8A7D4'];
    const items = Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([subject, mins], idx) => ({
        subject,
        hours: Number((mins / 60).toFixed(1)),
        mins,
        pct: grandMinutes > 0 ? Math.round((mins / grandMinutes) * 100) : 0,
        color: palette[idx % palette.length],
      }));

    return { items, totalHours: (grandMinutes / 60).toFixed(1), totalMins: grandMinutes };
  }, [state.studySessions, matchesEntity, cutoffDateStr]);

  // Real per-partner comparison metrics
  const myTasksDone = state.tasks.filter((t) => t.userId === currentUser.id && t.isCompleted).length;
  const myHabitsDone = state.habitCompletions.filter((c) => c.userId === currentUser.id).length;
  const myStudyMins = state.studySessions
    .filter((s) => s.userId === currentUser.id)
    .reduce((sum, s) => sum + (s.durationMinutes || 25), 0);

  const partnerTasksDone = partnerUser
    ? state.tasks.filter((t) => t.userId === partnerUser.id && t.isCompleted).length
    : 0;
  const partnerHabitsDone = partnerUser
    ? state.habitCompletions.filter((c) => c.userId === partnerUser.id).length
    : 0;
  const partnerStudyMins = partnerUser
    ? state.studySessions
        .filter((s) => s.userId === partnerUser.id)
        .reduce((sum, s) => sum + (s.durationMinutes || 25), 0)
    : 0;

  const handleExportData = () => {
    playSound('playSuccess');
    const dataset = {
      space: state.space.name,
      exportedAt: new Date().toISOString(),
      kpis: {
        taskCompletionRate: taskRate,
        habitAdherenceRate: habitRate,
        hydrationScore: hydrationRate,
        budgetBurnRate: budgetBurnPct,
        savingsProgress: savingsPct,
        sharedSynergyRate: synergyPct,
      },
      tasks: state.tasks,
      habits: state.habits,
      habitCompletions: state.habitCompletions,
      studySessions: state.studySessions,
      financeLog: state.financeLog,
      healthLog: state.healthLog,
    };

    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PixelCafe_Insights_${getLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Cozy Pixel Café Insights Header */}
      <div className="pixel-card" style={{ background: 'var(--color-cream-light)', padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                background: 'var(--color-strawberry-soft)',
                border: '2px solid var(--border-pixel)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-pixel-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-espresso-brown)',
              }}
            >
              <BarChart3 size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
                  Café Insights &amp; Habit Analytics
                </span>
                <span className="badge-tag shared">Live Data</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {state.space.name} • Real-time reflection of your tracked habits, tasks, study, and goals
              </div>
            </div>
          </div>

          <button
            onClick={handleExportData}
            className="btn-pixel-secondary"
            style={{ fontSize: '12px', padding: '8px 14px' }}
          >
            <Download size={14} />
            <span>Export Café JSON</span>
          </button>
        </div>

        {/* Cozy Filter Slicers Bar */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '2px dashed var(--border-soft)',
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            alignItems: 'center',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontWeight: '700' }}>
            <Filter size={13} /> Filters:
          </div>

          <div className="user-switch-pill">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeHorizon(t.id)}
                className={`user-switch-btn ${timeHorizon === t.id ? 'active' : ''}`}
                style={{ fontSize: '11px' }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="user-switch-pill">
            <button
              onClick={() => setEntityFilter('combined')}
              className={`user-switch-btn ${entityFilter === 'combined' ? 'active' : ''}`}
              style={{ fontSize: '11px' }}
            >
              Both Partners
            </button>
            <button
              onClick={() => setEntityFilter('me')}
              className={`user-switch-btn ${entityFilter === 'me' ? 'active' : ''}`}
              style={{ fontSize: '11px' }}
            >
              {currentUser.name}
            </button>
            {partnerUser && (
              <button
                onClick={() => setEntityFilter('partner')}
                className={`user-switch-btn ${entityFilter === 'partner' ? 'active' : ''}`}
                style={{ fontSize: '11px' }}
              >
                {partnerUser.name}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Scorecards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-sage-green)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Habit Adherence
            </span>
            <span className="badge-tag shared" style={{ fontSize: '10px' }}>
              {filteredHabits.length} Active
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
            {habitRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <strong>{filteredCompletions.length}</strong> check-ins logged
          </div>
        </div>

        <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-strawberry-pink)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Task Completion
            </span>
            <span className="badge-tag" style={{ background: '#FCE4EC', color: '#C2185B', fontSize: '10px' }}>
              To-Dos
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
            {taskRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <strong>{completedTasks} / {totalTasks}</strong> tasks done
          </div>
        </div>

        <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-sky-blue)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Hydration Today
            </span>
            <span className="badge-tag" style={{ background: '#E0F2FE', color: '#0369A1', fontSize: '10px' }}>
              💧 {waterGlasses * 250} ml
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
            {hydrationRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <strong>{waterGlasses} / 8</strong> glasses logged
          </div>
        </div>

        <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-amber-gold)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Budget Used Today
            </span>
            <span className="badge-tag" style={{ background: '#FEF3C7', color: '#B45309', fontSize: '10px' }}>
              {budget > 0 && spent <= budget ? 'On Track ✓' : budget > 0 ? 'Over Cap' : 'Unset'}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
            {budgetBurnPct}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <strong>${spent.toFixed(2)}</strong> of ${budget.toFixed(2)} daily cap
          </div>
        </div>

        <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-soft-lavender)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Shared Synergy
            </span>
            <span className="badge-tag personal" style={{ fontSize: '10px' }}>
              Duo Goals ♡
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
            {synergyPct}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <strong>{sharedTasksDone + sharedChallengesDone} / {totalSharedItems}</strong> shared items done
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* 7-Day Real Activity Chart */}
        <div className="pixel-card">
          <div className="pixel-card-header">
            <div>
              <div className="pixel-card-title">
                <span>📈</span> Daily Check-Ins vs Habit Goal
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Combined habit check-ins &amp; completed tasks over the past 7 days
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '11px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', background: 'var(--color-strawberry-pink)', borderRadius: '2px' }} /> Completed
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '10px', height: '2px', background: 'var(--color-espresso-brown)' }} /> Goal ({dailyTarget})
              </span>
            </div>
          </div>

          <div style={{ height: '210px', position: 'relative', marginTop: '10px' }}>
            <svg viewBox="0 0 500 195" width="100%" height="100%" style={{ overflow: 'visible' }}>
              {[40, 80, 120, 160].map((y) => (
                <line key={y} x1="30" y1={y} x2="470" y2={y} stroke="#EBE0D2" strokeDasharray="3 3" />
              ))}

              <line x1="30" y1={targetLineY} x2="470" y2={targetLineY} stroke="#4A2E18" strokeWidth="2" strokeDasharray="4 4" />

              <defs>
                <linearGradient id="cafeTrendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E68385" />
                  <stop offset="100%" stopColor="#FDF8F0" stopOpacity="0" />
                </linearGradient>
              </defs>

              <polygon points={areaPolygonStr} fill="url(#cafeTrendGrad)" opacity="0.35" />

              <polyline
                fill="none"
                stroke="#E68385"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />

              {chartPoints.map((pt, idx) => (
                <g key={pt.dateStr}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint === idx ? '7' : '4.5'}
                    fill="#FFF"
                    stroke="#E68385"
                    strokeWidth="3"
                    style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                    onMouseEnter={() => setHoveredPoint(idx)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                  <text x={pt.x} y="185" fontSize="11" textAnchor="middle" fill="#7A5C47" fontWeight="700">
                    {pt.day}
                  </text>
                </g>
              ))}
            </svg>

            {hoveredPoint !== null && (
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '12px',
                  background: 'var(--color-espresso-brown)',
                  color: '#FFF',
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: '700',
                }}
              >
                {trendSeries[hoveredPoint].label}
              </div>
            )}
          </div>
        </div>

        {/* Savings & Budget Cozy Gauge */}
        <div className="pixel-card">
          <div className="pixel-card-header">
            <div>
              <div className="pixel-card-title">
                <span>🐷</span> Savings Goal Progress
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Real progress from Money &amp; Treats tracker
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
            <svg viewBox="0 0 200 130" width="190" height="115">
              <path
                d="M 25 110 A 75 75 0 0 1 175 110"
                fill="none"
                stroke="#F1E4D4"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 25 110 A 75 75 0 0 1 175 110"
                fill="none"
                stroke="url(#cafeGaugeGrad)"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray="235"
                strokeDashoffset={235 - (235 * savingsPct) / 100}
              />
              <defs>
                <linearGradient id="cafeGaugeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8DA885" />
                  <stop offset="100%" stopColor="#E68385" />
                </linearGradient>
              </defs>
              <text x="100" y="96" fontSize="26" fontWeight="800" textAnchor="middle" fill="#4A2E18" fontFamily="var(--font-pixel-heading)">
                {savingsPct}%
              </text>
              <text x="100" y="112" fontSize="10" textAnchor="middle" fill="#7A5C47" fontWeight="700">
                {savingsGoal > 0 ? 'OF SAVINGS GOAL' : 'SET A SAVINGS GOAL'}
              </text>
            </svg>

            <div style={{ width: '100%', marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderTop: '1px dashed var(--border-soft)', paddingTop: '10px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Saved:</span> <strong>${savingsCurrent.toFixed(2)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Target:</span> <strong>${savingsGoal.toFixed(2)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Spent:</span> <strong style={{ color: '#B23A48' }}>${spent.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Study Breakdown & Partner Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        <div className="pixel-card">
          <div className="pixel-card-header">
            <div className="pixel-card-title">
              <span>📚</span> Focus Time by Subject
            </div>
            <span className="badge-tag shared">Total {studyBreakdown.totalHours} hrs</span>
          </div>

          {studyBreakdown.items.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '24px 12px' }}>
              No Pomodoro sessions logged yet. Start a focus timer in <strong>Trackers → Study &amp; Pomodoro</strong>!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
              {studyBreakdown.items.map((sub) => (
                <div key={sub.subject}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '3px' }}>
                    <span>{sub.subject}</span>
                    <span>{sub.mins} mins ({sub.pct}%)</span>
                  </div>
                  <div className="progress-bar-track" style={{ height: '12px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${sub.pct}%`, background: sub.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pixel-card">
          <div className="pixel-card-header">
            <div className="pixel-card-title">
              <span>👭</span> Resident Progress Summary
            </div>
            <span className="badge-tag shared">{state.members.length} / 2 Joined</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '6px' }}>
            <div style={{ background: 'var(--color-cream-light)', padding: '12px', borderRadius: '12px', border: '2px solid var(--border-soft)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>{currentUser.name}</div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
                {myTasksDone} Tasks
              </div>
              <div style={{ fontSize: '11px', color: '#2E7D32', marginTop: '4px', fontWeight: '600' }}>
                {myHabitsDone} habit check-ins • {myStudyMins}m focus
              </div>
            </div>

            {partnerUser ? (
              <div style={{ background: '#F5FAF5', padding: '12px', borderRadius: '12px', border: '2px solid var(--border-soft)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>{partnerUser.name}</div>
                <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
                  {partnerTasksDone} Tasks
                </div>
                <div style={{ fontSize: '11px', color: '#2E7D32', marginTop: '4px', fontWeight: '600' }}>
                  {partnerHabitsDone} habit check-ins • {partnerStudyMins}m focus
                </div>
              </div>
            ) : (
              <div style={{ background: '#FFF', padding: '12px', borderRadius: '12px', border: '2px dashed var(--border-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
                Partner seat open (Invite via Shared tab)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Habits & Streaks Scorecard */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>✨</span> Habit Performance &amp; Streak Scorecard
          </div>
          <span className="badge-tag shared">{filteredHabits.length} Tracked</span>
        </div>

        {filteredHabits.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '18px' }}>
            No habits tracked yet. Add a habit to see streak analytics here! 🌱
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {filteredHabits.map((h) => (
              <div
                key={h.id}
                style={{
                  background: 'var(--color-cream-light)',
                  border: '2px solid var(--border-soft)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--color-espresso-brown)' }}>
                    {h.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Target: {h.targetDaysPerWeek} days/week
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="habit-streak-badge">
                    🔥 {h.streakCount}d
                  </span>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Best: {h.bestStreak}d
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
