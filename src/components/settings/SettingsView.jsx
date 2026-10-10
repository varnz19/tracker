import React, { useState } from 'react';
import { Settings, User, Volume2, VolumeX, Shield, RotateCcw, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SettingsView({ onOpenSupabaseModal }) {
  const {
    currentUser,
    soundEnabled,
    setSoundEnabled,
    state,
    setState,
    playSound,
  } = useApp();

  const [saved, setSaved] = useState(false);
  const [spaceName, setSpaceName] = useState(state.space.name);

  const handleSave = (e) => {
    e.preventDefault();
    playSound('playSuccess');
    setState((prev) => ({
      ...prev,
      space: {
        ...prev.space,
        name: spaceName,
      },
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all demo state to fresh default values?')) {
      localStorage.removeItem('sam_varnz_pixel_cafe_state_v1');
      window.location.reload();
    }
  };

  return (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>⚙️</span> Café Preferences &amp; Profile
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Shared Café Space Name</label>
            <input
              type="text"
              className="form-input"
              value={spaceName}
              onChange={(e) => setSpaceName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Current Active Profile</label>
            <div style={{ padding: '10px 14px', background: 'var(--color-cream-light)', borderRadius: '10px', border: '1px solid var(--border-soft)', fontSize: '13px' }}>
              <strong>{currentUser.name}</strong> ({currentUser.role})
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Use the top-right pill switcher anytime to switch between Sam and Varnz.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px dashed var(--border-soft)' }}>
            <div>
              <div style={{ fontWeight: '700', fontSize: '13px' }}>Cozy Pixel Sound Effects</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Synthesized Web Audio API sounds for paws, clicks, and meows.
              </div>
            </div>
            <button
              type="button"
              className={`user-switch-btn ${soundEnabled ? 'active' : ''}`}
              onClick={() => setSoundEnabled(!soundEnabled)}
            >
              {soundEnabled ? 'Enabled 🔊' : 'Muted 🔇'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
            {saved ? (
              <span style={{ color: '#2E7D32', fontWeight: '700', fontSize: '12px' }}>
                ✓ Settings saved!
              </span>
            ) : <span />}

            <button type="submit" className="btn-pixel-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>

      {/* Supabase & Privacy Card */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🛡️</span> Data Privacy &amp; Supabase Backend
          </div>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
          This app enforces Row Level Security (RLS). Health and private notes are restricted strictly to the user, while tasks and habits marked as "Shared" synchronize between Sam and Varnz.
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-pixel-secondary" onClick={onOpenSupabaseModal}>
            View Supabase Setup &amp; Migration SQL
          </button>
          <button
            className="btn-pixel-secondary"
            onClick={handleResetData}
            style={{ color: '#D90429' }}
          >
            <RotateCcw size={14} /> Reset Local Data
          </button>
        </div>
      </div>
    </div>
  );
}
