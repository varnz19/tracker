import React from 'react';
import {
  Coffee,
  CheckSquare,
  Users,
  Shirt,
  Sparkles,
  ShoppingBag,
  Calendar,
  BarChart3,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Sidebar() {
  const {
    activeTab,
    setActiveTab,
    currentWallet,
    soundEnabled,
    setSoundEnabled,
    playSound,
    state,
  } = useApp();

  const navItems = [
    { id: 'cafe', label: 'Café Home', icon: Coffee },
    { id: 'trackers', label: 'My Trackers', icon: CheckSquare },
    { id: 'shared', label: 'Shared Space', icon: Users },
    { id: 'wardrobe', label: 'Cat Wardrobe', icon: Shirt },
    { id: 'decor', label: 'Café Decor', icon: Sparkles },
    { id: 'shop', label: 'Rewards & Shop', icon: ShoppingBag },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    playSound('playPop');
  };

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
  };

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">
            <span style={{ fontSize: '22px' }}>☕</span>
          </div>
          <div>
            <h1 className="sidebar-brand-title">{state.space.name || 'Pixel Café'}</h1>
            <div className="sidebar-brand-sub">♡ Pixel Café</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={18} className="nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="paw-counter-card">
          <div className="paw-counter-label">Paw Points</div>
          <div className="paw-counter-val">🐾 {currentWallet.balance}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
            Code: <strong style={{ color: 'var(--color-espresso-brown)' }}>{state.space.inviteCode}</strong>
          </div>
          <button
            onClick={toggleSound}
            title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
            style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
