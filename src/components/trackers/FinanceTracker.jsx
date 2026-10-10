import React, { useState } from 'react';
import { DollarSign, PiggyBank, Plus, ShoppingBag, ShieldCheck, TrendingDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function FinanceTracker() {
  const { state, addFinanceTransaction, playSound } = useApp();
  const { financeLog } = state;

  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('café');
  const [txType, setTxType] = useState('expense');

  const handleAddTx = (e) => {
    e.preventDefault();
    if (!txTitle || !txAmount) return;

    addFinanceTransaction({
      title: txTitle,
      amount: parseFloat(txAmount),
      category: txCategory,
      type: txType,
    });

    setTxTitle('');
    setTxAmount('');
  };

  const remaining = Math.max(0, financeLog.budget - financeLog.spent);
  const savingsPct = Math.min(100, Math.round((financeLog.savingsCurrent / financeLog.savingsGoal) * 100));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      {/* Daily Café & Treat Budget */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>☕</span> Daily Treat &amp; Essentials Budget
          </div>
          <span className="badge-tag personal">Private</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Spent Today</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: '#B23A48' }}>
              ${financeLog.spent.toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Budget Limit</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
              ${financeLog.budget.toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Remaining</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: '#2E7D32' }}>
              ${remaining.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{
              width: `${Math.min(100, (financeLog.spent / financeLog.budget) * 100)}%`,
              background: financeLog.spent > financeLog.budget ? '#D90429' : 'linear-gradient(90deg, #8DA885, #E0A899)',
            }}
          />
        </div>

        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span>🔥</span> No-Spend Streak: <strong>{financeLog.noSpendStreak} days</strong>!
        </div>
      </div>

      {/* Savings Goal */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🐷</span> Rainy Day Savings Goal
          </div>
          <span className="badge-tag" style={{ background: '#FEF3C7', color: '#B45309' }}>
            {savingsPct}% Saved
          </span>
        </div>

        <div style={{ margin: '14px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700' }}>Target: $500.00</span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-espresso-brown)' }}>
              Current: ${financeLog.savingsCurrent}
            </span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${savingsPct}%` }} />
          </div>
        </div>

        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          Safe, client-side life tracker for mindful spending. Never connects to actual banks.
        </p>
      </div>

      {/* Log Spending Form & History */}
      <div className="pixel-card" style={{ gridColumn: '1 / -1' }}>
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📝</span> Log Spending or Treat
          </div>
        </div>

        <form onSubmit={handleAddTx} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr)) 120px', gap: '12px', alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label">Item / Description</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Lavender Matcha Latte"
              value={txTitle}
              onChange={(e) => setTxTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              className="form-input"
              placeholder="6.50"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={txCategory}
              onChange={(e) => setTxCategory(e.target.value)}
            >
              <option value="café">Café &amp; Treats ☕</option>
              <option value="groceries">Groceries 🍎</option>
              <option value="stationery">Stationery &amp; Books 📚</option>
              <option value="gifts">Gifts &amp; Friendship 🎁</option>
              <option value="essentials">Essentials 💡</option>
            </select>
          </div>

          <button type="submit" className="btn-pixel-primary" style={{ height: '42px', justifyContent: 'center' }}>
            <Plus size={16} /> Log
          </button>
        </form>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '13px', color: 'var(--color-espresso-brown)' }}>Recent Entries</h4>
          {financeLog.transactions.map((t) => (
            <div
              key={t.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'var(--color-cream-light)',
                borderRadius: '8px',
                border: '1px solid var(--border-soft)',
                fontSize: '13px',
              }}
            >
              <div>
                <strong>{t.title}</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>
                  ({t.category})
                </span>
              </div>
              <span style={{ fontWeight: '700', color: '#B23A48' }}>
                -${t.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
