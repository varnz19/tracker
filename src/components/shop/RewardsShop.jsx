import React, { useState } from 'react';
import { ShoppingBag, Sparkles, Award, Check, Lock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATALOG_ITEMS } from '../../lib/constants';
import { PixelCatSprite } from '../../lib/catSprites';
import { PixelDecorSprite } from '../../lib/decorSprites';
import { AchievementsList } from './AchievementsList';

export function RewardsShop() {
  const {
    currentWallet,
    currentInventory,
    purchaseItem,
    currentCat,
    playSound,
  } = useApp();

  const [activeTab, setActiveTab] = useState('all'); // all | wardrobe | decor | achievements
  const [purchaseStatus, setPurchaseStatus] = useState(null);

  const handleBuy = (item) => {
    const res = purchaseItem(item.id);
    setPurchaseStatus(res);
    setTimeout(() => setPurchaseStatus(null), 3000);
  };

  const filteredItems = CATALOG_ITEMS.filter((item) => {
    if (activeTab === 'wardrobe') return item.type === 'wardrobe';
    if (activeTab === 'decor') return item.type === 'decor';
    return true;
  });

  return (
    <div>
      {/* Wallet Banner */}
      <div className="shared-hero-card">
        <div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
            🐾 Paw Points Boutique &amp; Rewards
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Earn points by completing tasks, drinking water, studying, and keeping habit streaks!
          </p>
        </div>

        <div className="paw-counter-card" style={{ padding: '14px 20px' }}>
          <div>
            <div className="paw-counter-label">Your Balance</div>
            <div className="paw-counter-val" style={{ fontSize: '20px' }}>
              🐾 {currentWallet.balance}
            </div>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '16px' }}>
            Total Earned: <strong>{currentWallet.totalEarned} 🐾</strong>
          </div>
        </div>
      </div>

      {purchaseStatus && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '12px',
            marginBottom: '16px',
            border: '2px solid var(--border-pixel)',
            background: purchaseStatus.success ? '#E8F5E9' : '#FFEBEE',
            color: purchaseStatus.success ? '#2E7D32' : '#C62828',
            fontWeight: '700',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {purchaseStatus.success ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{purchaseStatus.message}</span>
        </div>
      )}

      {/* Navigation Subtabs */}
      <div className="trackers-subnav" style={{ marginBottom: '20px' }}>
        <button
          className={`subnav-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <Sparkles size={16} /> All Goodies
        </button>
        <button
          className={`subnav-btn ${activeTab === 'wardrobe' ? 'active' : ''}`}
          onClick={() => setActiveTab('wardrobe')}
        >
          <ShoppingBag size={16} /> Cat Outfits &amp; Hats
        </button>
        <button
          className={`subnav-btn ${activeTab === 'decor' ? 'active' : ''}`}
          onClick={() => setActiveTab('decor')}
        >
          <Sparkles size={16} /> Café Decor &amp; Furniture
        </button>
        <button
          className={`subnav-btn ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setActiveTab('achievements')}
        >
          <Award size={16} /> Achievements &amp; Badges
        </button>
      </div>

      {activeTab === 'achievements' ? (
        <AchievementsList />
      ) : (
        <div className="shop-grid">
          {filteredItems.map((item) => {
            const isOwned = currentInventory.includes(item.id);
            const canAfford = currentWallet.balance >= item.costPaws;

            return (
              <div key={item.id} className="shop-item-card">
                <span className={`item-rarity-pill rarity-${item.rarity}`}>
                  {item.rarity}
                </span>

                <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.type === 'wardrobe' ? (
                    <PixelCatSprite
                      furColor={currentCat?.furColor}
                      equipped={{ [item.category]: item.id }}
                      size={60}
                    />
                  ) : (
                    <PixelDecorSprite id={item.id} size={56} />
                  )}
                </div>

                <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--color-espresso-brown)' }}>
                  {item.name}
                </div>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', minHeight: '32px' }}>
                  {item.description}
                </div>

                <div className="shop-cost-tag">
                  {item.costPaws === 0 ? 'Free Starter' : `🐾 ${item.costPaws}`}
                </div>

                {isOwned ? (
                  <button
                    className="btn-pixel-secondary"
                    style={{ width: '100%', justifyContent: 'center', opacity: 0.8 }}
                    disabled
                  >
                    Owned ✓
                  </button>
                ) : (
                  <button
                    className="btn-pixel-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => handleBuy(item)}
                    disabled={!canAfford}
                  >
                    {canAfford ? 'Adopt / Buy' : 'Need More Paws'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
