import React, { useState } from 'react';
import { Plus, Heart, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

export function TopHeader({ onOpenQuickAdd, onOpenCatCreator }) {
  const {
    currentUser,
    activeUserKey,
    switchUser,
    currentWallet,
    state,
    playSound,
  } = useApp();

  const [catCheer, setCatCheer] = useState(null);

  const samCat = state.cats['sam-user-id'];
  const varnzCat = state.cats['varnz-user-id'];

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

        {/* Cats visible right on top of the screen! */}
        <div
          className="header-cats-stage"
          title="Click to snuggle or customize cats!"
        >
          {catCheer && (
            <div className="header-cat-bubble">
              {catCheer.name}: {catCheer.text}
            </div>
          )}

          {/* Sam's Mini Cat on Top */}
          <div
            className="header-mini-cat"
            onClick={() => handleTopCatClick(samCat?.name || "Sam's Cat")}
          >
            <PixelCatSprite
              furColor={samCat?.furColor}
              furPattern={samCat?.furPattern}
              eyeColor={samCat?.eyeColor}
              earStyle={samCat?.earStyle}
              tailStyle={samCat?.tailStyle}
              expression={samCat?.expression}
              equipped={samCat?.equipped}
              pose="idle"
              size={36}
            />
            <span className="header-cat-nametag">{samCat?.name || 'Mochi'}</span>
          </div>

          {/* Heart Connection between them */}
          <span className="header-cats-heart" onClick={onOpenCatCreator}>♡</span>

          {/* Varnz's Mini Cat on Top */}
          <div
            className="header-mini-cat"
            onClick={() => handleTopCatClick(varnzCat?.name || "Varnz's Cat")}
          >
            <PixelCatSprite
              furColor={varnzCat?.furColor}
              furPattern={varnzCat?.furPattern}
              eyeColor={varnzCat?.eyeColor}
              earStyle={varnzCat?.earStyle}
              tailStyle={varnzCat?.tailStyle}
              expression={varnzCat?.expression}
              equipped={varnzCat?.equipped}
              pose="idle"
              flip={true}
              size={36}
            />
            <span className="header-cat-nametag">{varnzCat?.name || 'Boba'}</span>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="header-right">
        {/* Instant Friend Switcher */}
        <div className="user-switch-pill" title="Switch between Sam and Varnz">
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

        {/* Customize Cat Button */}
        <button
          className="btn-pixel-secondary"
          onClick={onOpenCatCreator}
          style={{ padding: '6px 12px', fontSize: '12px' }}
          title="Adopt and customize your cats!"
        >
          <span>🐾</span> Customize Cats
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
      </div>
    </header>
  );
}
