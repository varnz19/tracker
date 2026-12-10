import React, { useState } from 'react';
import { Plus, LogOut, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

export function TopHeader({ onOpenQuickAdd, onOpenCatCreator }) {
  const {
    currentUser,
    partnerUser,
    currentCat,
    partnerCat,
    currentWallet,
    state,
    signOut,
    playSound,
  } = useApp();

  const [catCheer, setCatCheer] = useState(null);

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const handleTopCatClick = (catName) => {
    playSound('playMeow');
    const cheers = ['Purrrr! ♡', 'Meow! ✨', 'You got this! 🐾', 'Snuggle~ 💕'];
    const text = cheers[Math.floor(Math.random() * cheers.length)];
    setCatCheer({ name: catName, text });
    setTimeout(() => setCatCheer(null), 1800);
  };

  return (
    <header className="top-header">
      {/* Left: Greeting & Date */}
      <div className="header-left">
        <div>
          <div className="header-greeting">
            Good day, {currentUser.name}! ♡
          </div>
          <div className="header-date-badge">
            📅 {todayFormatted}
          </div>
        </div>

        {/* Cats visible right on top of the screen */}
        <div
          className="header-cats-stage"
          title="Click to snuggle or customize your cat!"
        >
          {catCheer && (
            <div className="header-cat-bubble">
              {catCheer.name}: {catCheer.text}
            </div>
          )}

          {/* Current User's Mini Cat */}
          <div
            className="header-mini-cat"
            onClick={() => handleTopCatClick(currentCat?.name || 'Your Cat')}
          >
            <PixelCatSprite
              furColor={currentCat?.furColor}
              furPattern={currentCat?.furPattern}
              eyeColor={currentCat?.eyeColor}
              earStyle={currentCat?.earStyle}
              tailStyle={currentCat?.tailStyle}
              expression={currentCat?.expression}
              equipped={currentCat?.equipped}
              pose="idle"
              size={36}
            />
            <span className="header-cat-nametag">{currentCat?.name || 'My Cat'}</span>
          </div>

          <span className="header-cats-heart" onClick={onOpenCatCreator} title="Customize your cat">
            ♡
          </span>

          {/* Partner's Mini Cat (only if 2nd user has joined) */}
          {partnerUser && partnerCat ? (
            <div
              className="header-mini-cat"
              onClick={() => handleTopCatClick(partnerCat?.name || `${partnerUser.name}'s Cat`)}
            >
              <PixelCatSprite
                furColor={partnerCat?.furColor}
                furPattern={partnerCat?.furPattern}
                eyeColor={partnerCat?.eyeColor}
                earStyle={partnerCat?.earStyle}
                tailStyle={partnerCat?.tailStyle}
                expression={partnerCat?.expression}
                equipped={partnerCat?.equipped}
                pose="idle"
                flip={true}
                size={36}
              />
              <span className="header-cat-nametag">{partnerCat?.name}</span>
            </div>
          ) : (
            <span className="header-cat-nametag" style={{ color: 'var(--text-muted)', paddingRight: '4px' }}>
              1/2 Joined
            </span>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="header-right">
        {/* Verified Google Member Pill */}
        <div
          className="user-switch-pill"
          title={`Signed in via Google: ${currentUser.email}`}
          style={{ alignItems: 'center', gap: '8px', padding: '4px 12px', fontSize: '12px', fontWeight: '700', color: 'var(--color-espresso-brown)' }}
        >
          <ShieldCheck size={14} color="#2E7D32" />
          <span>{currentUser.name}</span>
          {partnerUser && (
            <span style={{ color: 'var(--text-muted)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              • <Users size={12} /> {partnerUser.name}
            </span>
          )}
        </div>

        {/* Customize Cat Button */}
        <button
          className="btn-pixel-secondary"
          onClick={onOpenCatCreator}
          style={{ padding: '6px 12px', fontSize: '12px' }}
          title="Customize your cat based on your habits & goal!"
        >
          <span>🐾</span> Habit Cat
        </button>

        {/* Paw Points Counter */}
        <div className="paw-counter-card" style={{ padding: '6px 12px' }}>
          <div className="paw-counter-val" style={{ fontSize: '13px' }}>
            🐾 {currentWallet.balance}
          </div>
        </div>

        {/* Quick Add Button */}
        <button className="btn-quick-add" onClick={onOpenQuickAdd}>
          <Plus size={16} />
          <span>Quick Add</span>
        </button>

        {/* Sign Out */}
        <button
          className="header-icon-btn"
          onClick={signOut}
          title={`Sign out (${currentUser.email})`}
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
