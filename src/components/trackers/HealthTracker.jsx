import React, { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function HealthTracker() {
  const { state, updateHealthLog, awardPawPoints, playSound } = useApp();
  const { healthLog } = state;

  const [savedNotesMessage, setSavedNotesMessage] = useState(false);
  const [journalText, setJournalText] = useState(healthLog.journalNotes || '');

  useEffect(() => {
    setJournalText(healthLog.journalNotes || '');
  }, [healthLog.journalNotes]);

  const moods = [
    { id: 'happy', emoji: '😸', label: 'Purrfect' },
    { id: 'calm', emoji: '🐱', label: 'Cozy' },
    { id: 'playful', emoji: '😺', label: 'Playful' },
    { id: 'sleepy', emoji: '😽', label: 'Sleepy' },
    { id: 'anxious', emoji: '😿', label: 'Gentle Hug' },
  ];

  const handleWaterClick = async (index) => {
    playSound('playPop');
    const newGlasses = index + 1 === healthLog.waterGlasses ? index : index + 1;
    await updateHealthLog({ waterGlasses: newGlasses });
    if (newGlasses === 8) {
      await awardPawPoints(20, 'drank all 8 glasses of daily water! 💧', 'water_goal');
    }
  };

  const handleMoodSelect = async (moodId) => {
    playSound('playPop');
    await updateHealthLog({ currentMood: moodId });
    await awardPawPoints(5, 'logged daily mood check-in', 'mood_log');
  };

  const handleSleepChange = (hours) => {
    updateHealthLog({ sleepHours: Number(hours) });
  };

  const saveJournal = async () => {
    playSound('playSuccess');
    await updateHealthLog({ journalNotes: journalText });
    setSavedNotesMessage(true);
    setTimeout(() => setSavedNotesMessage(false), 2000);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      {/* Water Hydration */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>💧</span> Water Hydration (2,000 ml)
          </div>
          <span className="badge-tag" style={{ background: '#E0F2FE', color: '#0369A1' }}>
            {healthLog.waterGlasses} / 8 Glasses
          </span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Click each glass to log your daily sips. Reach 8 glasses to earn <strong>+20 🐾</strong>!
        </p>

        <div className="water-glasses-row">
          {Array.from({ length: 8 }).map((_, i) => {
            const isFilled = i < healthLog.waterGlasses;
            return (
              <button
                key={i}
                className={`water-glass-btn ${isFilled ? 'filled' : ''}`}
                onClick={() => handleWaterClick(i)}
                title={`Glass ${i + 1}`}
              >
                {isFilled ? '💧' : '🥛'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mood Tracker */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🐾</span> Daily Mood Log
          </div>
          <span className="badge-tag personal">
            <Lock size={10} /> Private
          </span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          How is your heart feeling today?
        </p>

        <div className="mood-picker-row">
          {moods.map((m) => {
            const isActive = healthLog.currentMood === m.id;
            return (
              <button
                key={m.id}
                className={`mood-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleMoodSelect(m.id)}
              >
                <span className="mood-btn-emoji">{m.emoji}</span>
                <span className="mood-btn-label">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sleep Duration */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🌙</span> Sleep &amp; Rest
          </div>
          <span className="badge-tag" style={{ background: '#F3E8FF', color: '#6B21A8' }}>
            {healthLog.sleepHours} Hours
          </span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
          Quality rest keeps your cat energetic and happy!
        </p>

        <input
          type="range"
          min="3"
          max="12"
          step="0.5"
          value={healthLog.sleepHours}
          onChange={(e) => handleSleepChange(e.target.value)}
          style={{ width: '100%', accentColor: 'var(--color-strawberry-pink)' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
          <span>3h (Nap)</span>
          <span>7-8h (Ideal)</span>
          <span>12h (Deep slumber)</span>
        </div>
      </div>

      {/* Private Wellness Journal */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📖</span> Private Sanctuary Journal
          </div>
          <span className="badge-tag personal">
            <Lock size={10} /> Private to you
          </span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
          A confidential space to jot thoughts and gentle reflections.
        </p>

        <textarea
          className="form-textarea"
          value={journalText}
          onChange={(e) => setJournalText(e.target.value)}
          placeholder="Write your reflection for today..."
          rows={3}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
          {savedNotesMessage && (
            <span style={{ fontSize: '11px', color: '#2E7D32', fontWeight: '700' }}>
              ✓ Saved securely!
            </span>
          )}
          <button className="btn-pixel-secondary" onClick={saveJournal}>
            Save Journal Entry
          </button>
        </div>
      </div>
    </div>
  );
}
