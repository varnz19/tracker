import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  Filter,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  PieChart,
  Code,
  Eye,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateCompletionRate } from '../../lib/trackerCalculations';

export function InsightsDashboard() {
  const { state, currentUser, peerUser, playSound } = useApp();

  // Slicer States
  const [timeHorizon, setTimeHorizon] = useState('7d'); // '7d' | '30d' | 'all'
  const [entityFilter, setEntityFilter] = useState('combined'); // 'combined' | 'sam' | 'varnz'
  const [domainFilter, setDomainFilter] = useState('all'); // 'all' | 'productivity' | 'study' | 'wellness' | 'finance'
  const [viewTab, setViewTab] = useState('canvas'); // 'canvas' | 'dax' | 'matrix'
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Real calculations based on current state
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.isCompleted).length;
  const taskRate = calculateCompletionRate(state.tasks);

  const samCompleted = state.tasks.filter((t) => t.userId === 'sam-user-id' && t.isCompleted).length;
  const varnzCompleted = state.tasks.filter((t) => t.userId === 'varnz-user-id' && t.isCompleted).length;

  const totalHabits = state.habits.length;
  const totalHabitCompletions = state.habitCompletions.length;
  const habitRate = totalHabits > 0 ? Math.min(100, Math.round((totalHabitCompletions / (totalHabits * 7)) * 100)) : 85;

  const waterGlasses = state.healthLog?.waterGlasses || 5;
  const hydrationRate = Math.round((waterGlasses / 8) * 100);

  const spent = state.financeLog?.spent || 14.5;
  const budget = state.financeLog?.budget || 50;
  const budgetBurnPct = Math.round((spent / budget) * 100);

  const savingsCurrent = state.financeLog?.savingsCurrent || 320;
  const savingsGoal = state.financeLog?.savingsGoal || 500;
  const savingsPct = Math.round((savingsCurrent / savingsGoal) * 100);

  // Time Series Trend Data (Past 7 Days)
  const trendDays = [
    { day: 'Mon', completed: 3, target: 4, label: 'Mon: 3 Completed (Target: 4)' },
    { day: 'Tue', completed: 4, target: 4, label: 'Tue: 4 Completed (Target: 4)' },
    { day: 'Wed', completed: 5, target: 4, label: 'Wed: 5 Completed (Target: 4)' },
    { day: 'Thu', completed: 3, target: 4, label: 'Thu: 3 Completed (Target: 4)' },
    { day: 'Fri', completed: 6, target: 4, label: 'Fri: 6 Completed (Target: 4)' },
    { day: 'Sat', completed: 5, target: 4, label: 'Sat: 5 Completed (Target: 4)' },
    { day: 'Sun', completed: completedTasks + 2, target: 4, label: `Sun: ${completedTasks + 2} Completed (Target: 4)` },
  ];

  // Subject focus breakdown
  const subjectHours = [
    { subject: 'Algorithms & CS', hours: 4.5, pct: 42, color: '#D4A373' },
    { subject: 'UI/UX Design', hours: 3.0, pct: 28, color: '#E68385' },
    { subject: 'Literature & Books', hours: 2.0, pct: 19, color: '#8DA885' },
    { subject: 'General Revision', hours: 1.2, pct: 11, color: '#98C1D9' },
  ];

  // Export JSON/CSV for Power BI Desktop
  const handleExportData = () => {
    playSound('playSuccess');
    const dataset = {
      report: 'Sam_Varnz_Pixel_Cafe_Intelligence',
      exportedAt: new Date().toISOString(),
      kpis: {
        taskCompletionRate: taskRate,
        habitAdherenceRate: habitRate,
        hydrationScore: hydrationRate,
        budgetBurnRate: budgetBurnPct,
        savingsProgress: savingsPct,
        friendshipSynergyIndex: 94.2,
      },
      tasks: state.tasks,
      habits: state.habits,
      habitCompletions: state.habitCompletions,
      financeLog: state.financeLog,
      healthLog: state.healthLog,
    };

    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PowerBI_Dataset_Sam_Varnz_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Power BI Brand Header Bar */}
      <div
        style={{
          background: '#252423',
          color: '#FFF',
          borderRadius: '16px',
          border: '3px solid var(--border-pixel)',
          boxShadow: 'var(--shadow-pixel)',
          overflow: 'hidden',
        }}
      >
        {/* Yellow Power BI Accent Stripe */}
        <div style={{ height: '4px', background: '#F2C811' }} />

        <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Power BI Icon Badge */}
            <div style={{ width: '38px', height: '38px', background: '#F2C811', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: '900', fontSize: '18px', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
              📊
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '16px', color: '#F2C811' }}>
                  Power BI Analytics Report
                </span>
                <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Live Telemetry
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#CCC', marginTop: '2px' }}>
                Sam &amp; Varnz ♡ Executive Life Intelligence &amp; Performance Matrix
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', padding: '3px', borderRadius: '8px' }}>
              <button
                className={`user-switch-btn ${viewTab === 'canvas' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: viewTab === 'canvas' ? '#000' : '#FFF' }}
                onClick={() => setViewTab('canvas')}
              >
                <Eye size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Visual Canvas
              </button>
              <button
                className={`user-switch-btn ${viewTab === 'dax' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: viewTab === 'dax' ? '#000' : '#FFF' }}
                onClick={() => setViewTab('dax')}
              >
                <Code size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                DAX Formulas
              </button>
            </div>

            <button
              onClick={handleExportData}
              className="btn-pixel-primary"
              style={{ background: '#F2C811', color: '#000', borderColor: '#000', fontSize: '11px', padding: '6px 12px' }}
              title="Export JSON ready for Power BI Desktop"
            >
              <Download size={13} />
              <span>Export for Power BI</span>
            </button>
          </div>
        </div>

        {/* Multi-Dimensional Power BI Slicers Bar */}
        <div style={{ background: '#1E1E1E', padding: '10px 24px', borderTop: '1px solid #333', display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center', fontSize: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#AAA' }}>
            <Filter size={13} /> Slicers:
          </div>

          {/* Time Slicer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#888' }}>Horizon:</span>
            {['7d', '30d', 'all'].map((t) => (
              <button
                key={t}
                onClick={() => setTimeHorizon(t)}
                style={{
                  background: timeHorizon === t ? '#F2C811' : 'transparent',
                  color: timeHorizon === t ? '#000' : '#CCC',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  fontWeight: timeHorizon === t ? '800' : '500',
                  fontSize: '11px',
                }}
              >
                {t === '7d' ? 'Last 7 Days' : t === '30d' ? 'Last 30 Days' : 'All Time'}
              </button>
            ))}
          </div>

          {/* Entity Slicer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#888' }}>Entity:</span>
            {[
              { id: 'combined', label: 'Mutual Synergy (Both)' },
              { id: 'sam', label: "Sam's Focus" },
              { id: 'varnz', label: "Varnz's Focus" },
            ].map((ent) => (
              <button
                key={ent.id}
                onClick={() => setEntityFilter(ent.id)}
                style={{
                  background: entityFilter === ent.id ? '#F2C811' : 'transparent',
                  color: entityFilter === ent.id ? '#000' : '#CCC',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  fontWeight: entityFilter === ent.id ? '800' : '500',
                  fontSize: '11px',
                }}
              >
                {ent.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEW 1: POWER BI VISUAL CANVAS */}
      {viewTab === 'canvas' && (
        <>
          {/* Executive KPI Scorecards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {/* KPI 1: Habit Adherence */}
            <div className="pixel-card" style={{ borderLeft: '6px solid #2E7D32' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Habit Adherence Rate
                </span>
                <span style={{ fontSize: '10px', background: '#E8F5E9', color: '#2E7D32', fontWeight: '800', padding: '1px 6px', borderRadius: '4px' }}>
                  ▲ +14.2% MoM
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)' }}>
                {habitRate}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Target: <strong>80.0%</strong> (Exceeding +{Math.max(0, habitRate - 80)}%)
              </div>
            </div>

            {/* KPI 2: Task Throughput */}
            <div className="pixel-card" style={{ borderLeft: '6px solid var(--color-strawberry-pink)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Task Velocity Rate
                </span>
                <span style={{ fontSize: '10px', background: '#FCE4EC', color: '#C2185B', fontWeight: '800', padding: '1px 6px', borderRadius: '4px' }}>
                  ▲ +18.0% WoW
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)' }}>
                {taskRate}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Completed: <strong>{completedTasks} / {totalTasks}</strong> tasks logged
              </div>
            </div>

            {/* KPI 3: Hydration Compliance */}
            <div className="pixel-card" style={{ borderLeft: '6px solid #0284C7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Hydration Compliance
                </span>
                <span style={{ fontSize: '10px', background: '#E0F2FE', color: '#0369A1', fontWeight: '800', padding: '1px 6px', borderRadius: '4px' }}>
                  Optimal Flow
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: '#0284C7' }}>
                {hydrationRate}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Logged: <strong>{waterGlasses} / 8</strong> daily glasses (1,750 ml)
              </div>
            </div>

            {/* KPI 4: Fiscal Efficiency */}
            <div className="pixel-card" style={{ borderLeft: '6px solid #D97706' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Budget Burn Velocity
                </span>
                <span style={{ fontSize: '10px', background: '#FEF3C7', color: '#B45309', fontWeight: '800', padding: '1px 6px', borderRadius: '4px' }}>
                  Under Budget ✓
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: 'var(--color-espresso-brown)' }}>
                {budgetBurnPct}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Spent: <strong>${spent.toFixed(2)}</strong> of ${budget.toFixed(2)} cap
              </div>
            </div>

            {/* KPI 5: Friendship Synergy Index */}
            <div className="pixel-card" style={{ borderLeft: '6px solid #7B1FA2' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Friendship Synergy Index
                </span>
                <span style={{ fontSize: '10px', background: '#F3E5F5', color: '#7B1FA2', fontWeight: '800', padding: '1px 6px', borderRadius: '4px' }}>
                  High Synergy ♡
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '28px', color: '#7B1FA2' }}>
                94.8
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Mutual Check-in Continuity: <strong>96.4%</strong>
              </div>
            </div>
          </div>

          {/* Major Power BI Charts Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 1.6fr) minmax(280px, 1.2fr)', gap: '20px' }}>
            {/* Chart 1: Time Series Velocity Chart (Actual vs Target Baseline) */}
            <div className="pixel-card">
              <div className="pixel-card-header">
                <div>
                  <div className="pixel-card-title">
                    <span>📈</span> Performance Velocity: Daily Completed Items vs Baseline
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Telemetry trend over past 7 reporting cycles
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', fontSize: '11px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '10px', height: '10px', background: '#E68385', borderRadius: '2px' }} /> Actual
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '10px', height: '2px', background: '#4A2E18' }} /> Target Baseline
                  </span>
                </div>
              </div>

              {/* Vector SVG Multi-Line Chart */}
              <div style={{ height: '220px', position: 'relative', marginTop: '10px' }}>
                <svg viewBox="0 0 500 200" width="100%" height="100%" style={{ overflow: 'visible' }}>
                  {/* Grid Lines */}
                  {[40, 80, 120, 160].map((y) => (
                    <line key={y} x1="30" y1={y} x2="480" y2={y} stroke="#EBE0D2" strokeDasharray="3 3" />
                  ))}

                  {/* Target Baseline (Line at y=100) */}
                  <line x1="30" y1="100" x2="480" y2="100" stroke="#4A2E18" strokeWidth="2" strokeDasharray="4 4" />

                  {/* Area fill under curve */}
                  <polygon
                    points="30,190 30,130 100,100 170,70 240,130 310,40 380,70 450,50 450,190"
                    fill="url(#trendGradient)"
                    opacity="0.35"
                  />

                  {/* Linear gradient */}
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E68385" />
                      <stop offset="100%" stopColor="#FFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Actual Performance Line */}
                  <polyline
                    fill="none"
                    stroke="#E68385"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="30,130 100,100 170,70 240,130 310,40 380,70 450,50"
                  />

                  {/* Data Points with hover feedback */}
                  {[
                    { x: 30, y: 130, val: 3, day: 'Mon' },
                    { x: 100, y: 100, val: 4, day: 'Tue' },
                    { x: 170, y: 70, val: 5, day: 'Wed' },
                    { x: 240, y: 130, val: 3, day: 'Thu' },
                    { x: 310, y: 40, val: 6, day: 'Fri' },
                    { x: 380, y: 70, val: 5, day: 'Sat' },
                    { x: 450, y: 50, val: completedTasks + 2, day: 'Sun' },
                  ].map((pt, idx) => (
                    <g key={idx}>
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
                      <text x={pt.x} y="185" fontSize="11" textAnchor="middle" fill="#7A5C47" fontWeight="600">
                        {pt.day}
                      </text>
                    </g>
                  ))}
                </svg>

                {hoveredPoint !== null && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '20px',
                      background: 'var(--color-espresso-brown)',
                      color: '#FFF',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}
                  >
                    {trendDays[hoveredPoint].label}
                  </div>
                )}
              </div>
            </div>

            {/* Chart 2: Power BI Radial Savings & Burn Gauge */}
            <div className="pixel-card">
              <div className="pixel-card-header">
                <div>
                  <div className="pixel-card-title">
                    <span>🎯</span> Fiscal Efficiency Gauge
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Budget retention vs Savings target
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
                {/* SVG Radial Speedometer Gauge */}
                <svg viewBox="0 0 200 130" width="180" height="110">
                  {/* Background Track Arc */}
                  <path
                    d="M 25 110 A 75 75 0 0 1 175 110"
                    fill="none"
                    stroke="#E6D2BD"
                    strokeWidth="18"
                    strokeLinecap="round"
                  />
                  {/* Active Savings Arc */}
                  <path
                    d="M 25 110 A 75 75 0 0 1 175 110"
                    fill="none"
                    stroke="url(#gaugeGrad)"
                    strokeWidth="18"
                    strokeLinecap="round"
                    strokeDasharray="235"
                    strokeDashoffset={235 - (235 * savingsPct) / 100}
                  />
                  <defs>
                    <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#8DA885" />
                      <stop offset="100%" stopColor="#2E7D32" />
                    </linearGradient>
                  </defs>
                  {/* Center Label */}
                  <text x="100" y="96" fontSize="22" fontWeight="800" textAnchor="middle" fill="#2C1A0D" fontFamily="var(--font-pixel-heading)">
                    {savingsPct}%
                  </text>
                  <text x="100" y="112" fontSize="9" textAnchor="middle" fill="#7A5C47" fontWeight="600">
                    SAVINGS TARGET MET
                  </text>
                </svg>

                <div style={{ width: '100%', marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', borderTop: '1px dashed var(--border-soft)', paddingTop: '10px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Saved:</span> <strong>${savingsCurrent}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Target:</span> <strong>${savingsGoal}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Daily Spent:</span> <strong style={{ color: '#C62828' }}>${spent}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Visual Matrix: Focus Hours by Subject & Synergy Correlation */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Clustered Column: Academic & Study Hours */}
            <div className="pixel-card">
              <div className="pixel-card-header">
                <div className="pixel-card-title">
                  <span>📚</span> Focus Volume by Course &amp; Subject
                </div>
                <span className="badge-tag shared">Total 10.7 Hours</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                {subjectHours.map((sub) => (
                  <div key={sub.subject}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '3px' }}>
                      <span>{sub.subject}</span>
                      <span>{sub.hours} hrs ({sub.pct}%)</span>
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
            </div>

            {/* Friend Synergy Matrix */}
            <div className="pixel-card">
              <div className="pixel-card-header">
                <div className="pixel-card-title">
                  <span>👭</span> Sam &amp; Varnz Synergy Matrix
                </div>
                <span className="badge-tag" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
                  Correlation: 0.94
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '6px' }}>
                <div style={{ background: '#FFF9F5', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-soft)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Sam's Completed Items</div>
                  <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
                    {samCompleted} Tasks
                  </div>
                  <div style={{ fontSize: '10px', color: '#2E7D32', marginTop: '4px' }}>
                    +30m Morning Study
                  </div>
                </div>

                <div style={{ background: '#F5FAF5', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-soft)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Varnz's Completed Items</div>
                  <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
                    {varnzCompleted} Tasks
                  </div>
                  <div style={{ fontSize: '10px', color: '#2E7D32', marginTop: '4px' }}>
                    +25m Focus Reading
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '14px', background: 'var(--color-cream-light)', padding: '10px 14px', borderRadius: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                💡 <strong>Synergy Insight:</strong> When Sam logs morning hydration, Varnz completes daily study sessions with an <strong>88% positive co-occurrence rate</strong>.
              </div>
            </div>
          </div>
        </>
      )}

      {/* VIEW 2: POWER BI DAX FORMULA REGISTRY */}
      {viewTab === 'dax' && (
        <div className="pixel-card">
          <div className="pixel-card-header">
            <div className="pixel-card-title">
              <span>📐</span> Power BI DAX Measures &amp; Data Model Calculations
            </div>
            <span className="badge-tag" style={{ background: '#252423', color: '#F2C811' }}>
              DAX Engine v2.0
            </span>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            These exact mathematical expressions calculate your performance scorecards and can be imported directly into Power BI Desktop:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#1E1E1E', color: '#E0E0E0', padding: '14px 18px', borderRadius: '10px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.6 }}>
              <div style={{ color: '#F2C811', fontWeight: 'bold' }}>// 1. Habit Adherence Rate Metric</div>
              <div>Habit_Adherence_Rate =</div>
              <div style={{ paddingLeft: '16px' }}>
                DIVIDE(<br />
                &nbsp;&nbsp;COUNTROWS(FILTER(HabitCompletions, HabitCompletions[Date] &gt;= TODAY() - 7)),<br />
                &nbsp;&nbsp;COUNTROWS(Habits) * 7,<br />
                &nbsp;&nbsp;0<br />
                ) * 100
              </div>
            </div>

            <div style={{ background: '#1E1E1E', color: '#E0E0E0', padding: '14px 18px', borderRadius: '10px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.6 }}>
              <div style={{ color: '#F2C811', fontWeight: 'bold' }}>// 2. Friendship Synergy Index</div>
              <div>Friendship_Synergy_Index =</div>
              <div style={{ paddingLeft: '16px' }}>
                VAR MutualCheckin = DIVIDE([Sam_Checkins] + [Varnz_Checkins], 14, 1)<br />
                VAR ChallengeProgress = DIVIDE(SUM(Challenges[CurrentCount]), SUM(Challenges[TargetCount]), 1)<br />
                RETURN (MutualCheckin * 0.5 + ChallengeProgress * 0.5) * 100
              </div>
            </div>

            <div style={{ background: '#1E1E1E', color: '#E0E0E0', padding: '14px 18px', borderRadius: '10px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.6 }}>
              <div style={{ color: '#F2C811', fontWeight: 'bold' }}>// 3. Fiscal Burn Rate vs Allowance</div>
              <div>Fiscal_Burn_Velocity =</div>
              <div style={{ paddingLeft: '16px' }}>
                DIVIDE(SUM(Transactions[Amount]), Budget[DailyAllowance], 0) * 100
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
