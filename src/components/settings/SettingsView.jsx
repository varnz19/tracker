import React, { useState, useEffect } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SettingsView({ onOpenSupabaseModal }) {
  const {
    currentUser,
    partnerUser,
    soundEnabled,
    setSoundEnabled,
    state,
    updateSpaceName,
    signOut,
    playSound,
  } = useApp();

  const [saved, setSaved] = useState(false);
  const [spaceName, setSpaceName] = useState(state.space.name);

  useEffect(() => {
    setSpaceName(state.space.name);
  }, [state.space.name]);

  const handleSave = async (e) => {
    e.preventDefault();
    playSound('playSuccess');
    await updateSpaceName(spaceName.trim() || 'Our Cozy Pixel Café');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>⚙️</span> Café Preferences &amp; Google Account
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
            <label className="form-label">Verified Google Account</label>
            <div style={{ padding: '10px 14px', background: 'var(--color-cream-light)', borderRadius: '10px', border: '1px solid var(--border-soft)', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} color="#2E7D32" />
                <strong>{currentUser.name}</strong> ({currentUser.email})
              </span>
              <span className="badge-tag shared">{state.members.length} / 2 Seats Filled</span>
            </div>
            {partnerUser && (
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Partner account: {partnerUser.name} ({partnerUser.email})
              </span>
            )}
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

      {/* Backend & Privacy Card */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🛡️</span> Data Privacy &amp; Render Backend
          </div>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
          Strictly restricted to 2 verified accounts. Health, finance, and personal journal logs are stored privately per user on the backend.
        </p>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn-pixel-secondary" onClick={onOpenSupabaseModal}>
            View Render Backend &amp; Google Setup
          </button>
          <button
            className="btn-pixel-secondary"
            onClick={signOut}
            style={{ color: '#D90429' }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
