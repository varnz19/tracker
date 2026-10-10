import React from 'react';
import { Plus, Database, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function TopHeader({ onOpenQuickAdd, onOpenSupabaseModal, onOpenCatCreator }) {
  const {
    currentUser,
    activeUserKey,
    switchUser,
    supabaseStatus,
    currentWallet,
  } = useApp();

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="top-header">
      <div className="header-left">
        <div className="header-greeting">
          Good day, {currentUser.name}! ♡
        </div>
        <div className="header-date-badge">
          📅 {todayFormatted}
        </div>
      </div>

      <div className="header-right">
        {/* Instant Friend Switcher for local pair testing */}
        <div className="user-switch-pill" title="Switch between Sam and Varnz to test shared experience">
          <button
            className={`user-switch-btn ${activeUserKey === 'sam' ? 'active' : ''}`}
            onClick={() => switchUser('sam')}
          >
            ☕ Sam
          </button>
          <button
            className={`user-switch-btn ${activeUserKey === 'varnz' ? 'active' : ''}`}
            onClick={() => switchUser('varnz')}
          >
            🍵 Varnz
          </button>
        </div>

        {/* Adopt & Customize Cat Button */}
        <button
          className="btn-pixel-secondary"
          onClick={onOpenCatCreator}
          style={{ padding: '6px 12px', fontSize: '12px' }}
          title="Adopt and deeply customize your cat!"
        >
          <span>🐾</span> Customize Cat
        </button>

        {/* Paw Points Counter */}
        <div className="paw-counter-card" style={{ padding: '6px 12px' }}>
          <div className="paw-counter-val" style={{ fontSize: '12px' }}>
            🐾 {currentWallet.balance}
          </div>
        </div>

        {/* Supabase Status Pill */}
        <button
          className="header-icon-btn"
          style={{ width: 'auto', padding: '0 10px', gap: '6px' }}
          onClick={onOpenSupabaseModal}
          title="Supabase Database Status & Setup Guide"
        >
          <Database size={15} color={supabaseStatus.connected ? '#2E7D32' : '#CA6702'} />
          <span style={{ fontSize: '11px', fontWeight: '700' }}>
            {supabaseStatus.connected ? 'Supabase' : 'Offline Mode'}
          </span>
        </button>

        {/* Quick Add Button */}
        <button className="btn-quick-add" onClick={onOpenQuickAdd}>
          <Plus size={16} />
          <span>Quick Add</span>
        </button>
      </div>
    </header>
  );
}
