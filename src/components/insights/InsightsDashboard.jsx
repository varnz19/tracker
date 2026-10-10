import React, { useState } from 'react';
import { BarChart3, PieChart, TrendingUp, Users, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateCompletionRate } from '../../lib/trackerCalculations';

export function InsightsDashboard() {
  const { state, playSound } = useApp();

  const [scope, setScope] = useState('all'); // all | sam | varnz | shared

  // Real calculations based on actual state
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.isCompleted).length;
  const taskCompletionRate = calculateCompletionRate(state.tasks);

  // Category breakdown
  const categoryCounts = {
    productivity: state.tasks.filter((t) => t.category === 'productivity').length,
    study: state.tasks.filter((t) => t.category === 'study').length,
    health: state.customTrackers.filter((t) => t.category === 'health').length + 1, // water log
    finance: state.financeLog.transactions.length,
    personal: state.tasks.filter((t) => t.category === 'personal').length + 2,
  };

  const totalCatSum = Object.values(categoryCounts).reduce((a, b) => a + b, 0) || 1;

  // Sam vs Varnz comparisons
  const samTasksDone = state.tasks.filter((t) => t.userId === 'sam-user-id' && t.isCompleted).length;
  const varnzTasksDone = state.tasks.filter((t) => t.userId === 'varnz-user-id' && t.isCompleted).length;

  const samHabitsDone = state.habitCompletions.filter((c) => c.userId === 'sam-user-id').length;
  const varnzHabitsDone = state.habitCompletions.filter((c) => c.userId === 'varnz-user-id').length;

  const samWallet = state.wallets['sam-user-id']?.totalEarned || 0;
  const varnzWallet = state.wallets['varnz-user-id']?.totalEarned || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="pixel-card">
          <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
            Overall Task Completion
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '26px', color: 'var(--color-espresso-brown)', margin: '8px 0' }}>
            {taskCompletionRate}%
          </div>
          <div style={{ fontSize: '11px', color: '#2E7D32' }}>
            {completedTasks} of {totalTasks} tasks finished
          </div>
        </div>

        <div className="pixel-card">
          <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
            Total Habits Checked
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '26px', color: 'var(--color-strawberry-pink)', margin: '8px 0' }}>
            {state.habitCompletions.length} ✨
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Across all shared &amp; personal routines
          </div>
        </div>

        <div className="pixel-card">
          <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
            Shared Challenges
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '26px', color: 'var(--color-amber-gold)', margin: '8px 0' }}>
            {state.sharedChallenges.filter((c) => c.isCompleted).length} / {state.sharedChallenges.length}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Collaborative duo milestones
          </div>
        </div>

        <div className="pixel-card">
          <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
            Total Paw Economy
          </div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '26px', color: '#7B1FA2', margin: '8px 0' }}>
            🐾 {samWallet + varnzWallet}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Lifetime paw points earned
          </div>
        </div>
      </div>

      {/* Category Distribution Breakdown Chart */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📊</span> Activity Category Distribution
          </div>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Calculated from all active tracker records and logging history in your café space.
        </p>

        {/* CSS/SVG Bar Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.entries(categoryCounts).map(([cat, count]) => {
            const pct = Math.round((count / totalCatSum) * 100);
            const colorMap = {
              productivity: '#E68385',
              study: '#D4A373',
              health: '#8DA885',
              finance: '#70A9A1',
              personal: '#B8A7D4',
            };

            return (
              <div key={cat}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '4px' }}>
                  <span style={{ textTransform: 'capitalize' }}>{cat}</span>
                  <span>{count} entries ({pct}%)</span>
                </div>
                <div className="progress-bar-track" style={{ height: '14px' }}>
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${pct}%`, background: colorMap[cat] || '#8DA885' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sam vs Varnz Comparison Matrix */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>👭</span> Sam &amp; Varnz Friendship Comparison
          </div>
          <span className="badge-tag shared">Mutual Synergy</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Sam Card */}
          <div style={{ background: '#FFF9F5', border: '2px solid var(--border-pixel)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '15px', color: 'var(--color-espresso-brown)', marginBottom: '8px' }}>
              ☕ Sam's Stats
            </div>
            <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>Completed Tasks: <strong>{samTasksDone}</strong></div>
              <div>Habit Logs: <strong>{samHabitsDone}</strong></div>
              <div>Total Paws Earned: <strong>🐾 {samWallet}</strong></div>
              <div>Cat Level: <strong>Lv. {state.cats['sam-user-id']?.level || 1}</strong></div>
            </div>
          </div>

          {/* Varnz Card */}
          <div style={{ background: '#F5FAF5', border: '2px solid var(--border-pixel)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '15px', color: 'var(--color-espresso-brown)', marginBottom: '8px' }}>
              🍵 Varnz's Stats
            </div>
            <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>Completed Tasks: <strong>{varnzTasksDone}</strong></div>
              <div>Habit Logs: <strong>{varnzHabitsDone}</strong></div>
              <div>Total Paws Earned: <strong>🐾 {varnzWallet}</strong></div>
              <div>Cat Level: <strong>Lv. {state.cats['varnz-user-id']?.level || 1}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
