import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function CustomTrackerBuilder({ isOpen, onClose }) {
  const { addCustomTracker, playSound } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('productivity');
  const [visibility, setVisibility] = useState('shared');
  const [trackingType, setTrackingType] = useState('number');
  const [unit, setUnit] = useState('mins');
  const [targetValue, setTargetValue] = useState('30');
  const [frequency, setFrequency] = useState('daily');
  const [color, setColor] = useState('#8DA885');
  const [contributesRewards, setContributesRewards] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;

    addCustomTracker({
      name,
      category,
      visibility,
      trackingType,
      unit,
      targetValue: parseFloat(targetValue) || 1,
      frequency,
      color,
      contributesRewards,
    });

    onClose();
  };

  const colors = ['#E68385', '#8DA885', '#D4A373', '#B8A7D4', '#70A9A1', '#F4A261'];

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-title">✨ Create Custom Tracker</div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Tracker Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Duolingo Japanese Practice"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="productivity">Productivity 📋</option>
                  <option value="study">Study &amp; Work 📚</option>
                  <option value="health">Health &amp; Self-Care 💧</option>
                  <option value="finance">Money &amp; Treats ☕</option>
                  <option value="personal">Personal Life 🌿</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Visibility</label>
                <select
                  className="form-select"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                >
                  <option value="shared">Shared with Bestie ♡</option>
                  <option value="personal">Personal (Private to me)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Tracking Type</label>
                <select
                  className="form-select"
                  value={trackingType}
                  onChange={(e) => setTrackingType(e.target.value)}
                >
                  <option value="checkbox">Checkbox (Done / Not Done)</option>
                  <option value="number">Numeric Count</option>
                  <option value="duration">Duration (Minutes / Hours)</option>
                  <option value="amount">Amount ($)</option>
                  <option value="rating">Star Rating (1-5)</option>
                  <option value="text">Notes &amp; Text</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Frequency</label>
                <select
                  className="form-select"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Target Value</label>
                <input
                  type="number"
                  className="form-input"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Unit of Measure</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. pages, mins, cups"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tracker Accent Color</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: c,
                      border: color === c ? '3px solid var(--border-pixel)' : '1px solid var(--border-soft)',
                      transform: color === c ? 'scale(1.15)' : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="rewardsCheck"
                checked={contributesRewards}
                onChange={(e) => setContributesRewards(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--color-strawberry-pink)' }}
              />
              <label htmlFor="rewardsCheck" style={{ fontSize: '12px', fontWeight: '700' }}>
                Awards Paw Points upon logging (+10 🐾)
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-pixel-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pixel-primary">
              Create Tracker
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
