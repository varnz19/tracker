import React, { useState } from 'react';
import { Plus, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

export function TopHeader({ onOpenQuickAdd, onOpenCatCreator }) {
  const {
    currentUser,
    partnerUser,
    currentCat,
    partnerCat,
    currentWallet,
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
      {/* Left: Clean Greeting & Date */}
      <div className="header-left" style={{ gap: '12px' }}>
        <div className="header-greeting">
          Hi, {currentUser.name} ♡
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
          {todayFormatted}
        </span>
      </div>

      {/* Center: Compact Cats Companion Pill */}
      <div
        className="header-cats-stage"
        title="Click cats to snuggle, or click ♡ to customize"
      >
        {catCheer && (
          <div className="header-cat-bubble">
            {catCheer.name}: {catCheer.text}
          </div>
        )}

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
            size={34}
          />
          <span className="header-cat-nametag">{currentCat?.name || 'My Cat'}</span>
        </div>

        <span className="header-cats-heart" onClick={onOpenCatCreator} title="Customize your cat">
          ♡
        </span>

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
              size={34}
            />
            <span className="header-cat-nametag">{partnerCat?.name}</span>
          </div>
        ) : (
          <span className="header-cat-nametag" style={{ color: 'var(--text-muted)', paddingRight: '4px' }}>
            1/2
          </span>
        )}
      </div>

      {/* Right Controls: Streamlined */}
      <div className="header-right">
        <div className="paw-counter-card" style={{ padding: '5px 12px' }}>
          <div className="paw-counter-val" style={{ fontSize: '13px' }}>
            🐾 {currentWallet.balance}
          </div>
        </div>

        <button className="btn-quick-add" onClick={onOpenQuickAdd}>
          <Plus size={16} />
          <span>Add</span>
        </button>

        <button
          className="header-icon-btn"
          onClick={signOut}
          title={`Sign out (${currentUser.email})`}
          style={{ width: '36px', height: '36px' }}
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
}
