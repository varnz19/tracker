import React, { useState, useEffect } from 'react';
import { Plus, Settings2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function FinanceTracker() {
  const { state, addFinanceTransaction, updateFinanceSettings } = useApp();
  const { financeLog } = state;

  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('café');
  const [txType, setTxType] = useState('expense');

  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(financeLog.budget || 0));
  const [savingsGoalInput, setSavingsGoalInput] = useState(String(financeLog.savingsGoal || 0));
  const [savingsCurrentInput, setSavingsCurrentInput] = useState(String(financeLog.savingsCurrent || 0));
  const [noSpendInput, setNoSpendInput] = useState(String(financeLog.noSpendStreak || 0));

  useEffect(() => {
    setBudgetInput(String(financeLog.budget || 0));
    setSavingsGoalInput(String(financeLog.savingsGoal || 0));
    setSavingsCurrentInput(String(financeLog.savingsCurrent || 0));
    setNoSpendInput(String(financeLog.noSpendStreak || 0));
  }, [financeLog.budget, financeLog.savingsGoal, financeLog.savingsCurrent, financeLog.noSpendStreak]);

  const handleAddTx = async (e) => {
    e.preventDefault();
    if (!txTitle.trim() || !txAmount) return;

    await addFinanceTransaction({
      title: txTitle.trim(),
      amount: parseFloat(txAmount),
      category: txCategory,
      type: txType,
    });

    setTxTitle('');
    setTxAmount('');
  };

  const handleSaveGoals = async (e) => {
    e.preventDefault();
    await updateFinanceSettings({
      budget: Math.max(0, parseFloat(budgetInput) || 0),
      savingsGoal: Math.max(0, parseFloat(savingsGoalInput) || 0),
      savingsCurrent: Math.max(0, parseFloat(savingsCurrentInput) || 0),
      noSpendStreak: Math.max(0, parseInt(noSpendInput, 10) || 0),
    });
    setIsEditingGoals(false);
  };

  const remaining = Math.max(0, (financeLog.budget || 0) - (financeLog.spent || 0));
  const budgetPct = financeLog.budget > 0 ? Math.min(100, (financeLog.spent / financeLog.budget) * 100) : 0;
  const savingsPct =
    financeLog.savingsGoal > 0
      ? Math.min(100, Math.round((financeLog.savingsCurrent / financeLog.savingsGoal) * 100))
      : 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      {/* Daily Budget */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>☕</span> Daily Treat &amp; Essentials Budget
          </div>
          <button
            className="btn-pixel-secondary"
            style={{ fontSize: '11px', padding: '4px 10px' }}
            onClick={() => setIsEditingGoals(!isEditingGoals)}
          >
            <Settings2 size={12} /> {isEditingGoals ? 'Close' : 'Set Goals'}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Spent Today</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: '#B23A48' }}>
              ${(financeLog.spent || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Daily Limit</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
              ${(financeLog.budget || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Remaining</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: '#2E7D32' }}>
              ${remaining.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{
              width: `${budgetPct}%`,
              background: financeLog.budget > 0 && financeLog.spent > financeLog.budget ? '#D90429' : 'linear-gradient(90deg, #8DA885, #E0A899)',
            }}
          />
        </div>

        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span>🔥 No-Spend Streak: <strong>{financeLog.noSpendStreak || 0} days</strong></span>
          <button
            type="button"
            className="btn-pixel-secondary"
            style={{ fontSize: '10px', padding: '3px 8px' }}
            onClick={() => updateFinanceSettings({ noSpendStreak: (financeLog.noSpendStreak || 0) + 1 })}
          >
            +1 No-Spend Day
          </button>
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
            <span style={{ fontSize: '13px', fontWeight: '700' }}>
              Target: ${(financeLog.savingsGoal || 0).toFixed(2)}
            </span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-espresso-brown)' }}>
              Current: ${(financeLog.savingsCurrent || 0).toFixed(2)}
            </span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${savingsPct}%` }} />
          </div>
        </div>

        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          Private to your Google account. Click "Set Goals" to configure your own budget and savings target.
        </p>
      </div>

      {/* Goal Configuration Card */}
      {isEditingGoals && (
        <div className="pixel-card" style={{ gridColumn: '1 / -1', background: 'var(--color-cream-light)' }}>
          <form onSubmit={handleSaveGoals} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr)) auto', gap: '12px', alignItems: 'end' }}>
            <div className="form-group">
              <label className="form-label">Daily Budget ($)</label>
              <input type="number" step="0.01" className="form-input" value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Savings Target ($)</label>
              <input type="number" step="0.01" className="form-input" value={savingsGoalInput} onChange={(e) => setSavingsGoalInput(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Current Saved ($)</label>
              <input type="number" step="0.01" className="form-input" value={savingsCurrentInput} onChange={(e) => setSavingsCurrentInput(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">No-Spend Streak</label>
              <input type="number" className="form-input" value={noSpendInput} onChange={(e) => setNoSpendInput(e.target.value)} />
            </div>
            <button type="submit" className="btn-pixel-primary" style={{ height: '42px' }}>
              Save Targets
            </button>
          </form>
        </div>
      )}

      {/* Log Spending Form & History */}
      <div className="pixel-card" style={{ gridColumn: '1 / -1' }}>
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📝</span> Log Expense or Savings Deposit
          </div>
        </div>

        <form onSubmit={handleAddTx} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr)) 120px', gap: '12px', alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label">Item / Description</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Matcha Latte"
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
              placeholder="0.00"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-select" value={txType} onChange={(e) => setTxType(e.target.value)}>
              <option value="expense">Expense (-)</option>
              <option value="savings">Savings Deposit (+)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={txCategory} onChange={(e) => setTxCategory(e.target.value)}>
              <option value="café">Café &amp; Treats ☕</option>
              <option value="groceries">Groceries 🍎</option>
              <option value="stationery">Stationery &amp; Books 📚</option>
              <option value="gifts">Gifts 🎁</option>
              <option value="essentials">Essentials 💡</option>
            </select>
          </div>

          <button type="submit" className="btn-pixel-primary" style={{ height: '42px', justifyContent: 'center' }}>
            <Plus size={16} /> Log
          </button>
        </form>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '13px', color: 'var(--color-espresso-brown)' }}>Recent Entries</h4>
          {financeLog.transactions.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '12px 0' }}>
              No transactions logged yet.
            </div>
          ) : (
            financeLog.transactions.map((t) => (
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
                <span style={{ fontWeight: '700', color: t.type === 'savings' ? '#2E7D32' : '#B23A48' }}>
                  {t.type === 'savings' ? '+' : '-'}${Number(t.amount).toFixed(2)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
