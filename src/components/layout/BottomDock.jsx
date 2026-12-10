import React, { useState, useRef, useEffect } from 'react';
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
  Menu,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Cat,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function BottomDock({ onOpenCatCreator }) {
  const {
    activeTab,
    setActiveTab,
    currentWallet,
    soundEnabled,
    setSoundEnabled,
    playSound,
    state,
  } = useApp();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

  const mainNavItems = [
    { id: 'cafe', label: 'Café', icon: Coffee },
    { id: 'trackers', label: 'Trackers', icon: CheckSquare },
    { id: 'shared', label: 'Shared', icon: Users },
    { id: 'wardrobe', label: 'Wardrobe', icon: Shirt },
    { id: 'decor', label: 'Decor', icon: Sparkles },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    playSound('playPop');
    setIsMenuOpen(false);
  };

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
  };

  const copyCode = () => {
    playSound('playPop');
    navigator.clipboard?.writeText(state.space.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  return (
    <div className="bottom-dock-wrapper" ref={menuRef}>
      {/* Expandable Options Popover Tray */}
      {isMenuOpen && (
        <div className="dock-popover-tray">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '2px dashed var(--border-soft)' }}>
            <span style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '13px', color: 'var(--color-espresso-brown)' }}>
              🐾 Café Quick Actions
            </span>
            <div className="paw-counter-val" style={{ fontSize: '12px' }}>
              🐾 {currentWallet.balance}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', margin: '8px 0' }}>
            <button
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '8px 10px', justifyContent: 'flex-start' }}
              onClick={() => {
                onOpenCatCreator();
                setIsMenuOpen(false);
              }}
            >
              <Cat size={14} /> Customize Cat
            </button>

            <button
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '8px 10px', justifyContent: 'flex-start' }}
              onClick={() => handleNavClick('settings')}
            >
              <Settings size={14} /> Settings
            </button>

            <button
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '8px 10px', justifyContent: 'flex-start' }}
              onClick={copyCode}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Space Code'}</span>
            </button>

            <button
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '8px 10px', justifyContent: 'flex-start' }}
              onClick={toggleSound}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{soundEnabled ? 'Mute' : 'Sound On'}</span>
            </button>
          </div>
        </div>
      )}

      {/* The Sleek Bottom Dock Bar */}
      <nav className="bottom-dock-bar">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`dock-item-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
              title={item.label}
            >
              <div className="dock-icon-box">
                <Icon size={18} />
              </div>
              <span className="dock-label">{item.label}</span>
            </button>
          );
        })}

        {/* More Options / Drawer Toggle */}
        <button
          className={`dock-item-btn ${isMenuOpen || activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => {
            playSound('playPop');
            setIsMenuOpen(!isMenuOpen);
          }}
          title="More Café Options"
        >
          <div className="dock-icon-box">
            <Menu size={18} />
          </div>
          <span className="dock-label">Menu</span>
        </button>
      </nav>
    </div>
  );
}
