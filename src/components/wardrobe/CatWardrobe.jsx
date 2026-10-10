import React, { useState } from 'react';
import { Shirt, Sparkles, Crown, Glasses, Check, Lock, Palette } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { CATALOG_ITEMS, CAT_PRESETS } from '../../lib/constants';

export function CatWardrobe() {
  const {
    currentCat,
    currentInventory,
    equipItem,
    updateCat,
    playSound,
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState('clothing'); // clothing | headwear | accessory | genetics
  const [previewPose, setPreviewPose] = useState('idle');

  const wardrobeItems = CATALOG_ITEMS.filter((i) => i.type === 'wardrobe');
  const filteredItems = wardrobeItems.filter((i) => i.category === activeTab);

  const furColors = ['#F9E2AF', '#E29578', '#9FA5B5', '#2B2B36', '#F7CAD0', '#CDB4DB', '#FFFFFF'];
  const eyeColors = ['#8DA885', '#70A9A1', '#F4A261', '#E68385', '#9D4EDD', '#F2C94C', '#457B9D'];
  const earStyles = ['pointed', 'folded', 'round'];
  const tailStyles = ['fluffy', 'bobtail', 'sleek', 'star'];
  const expressions = ['happy', 'content', 'playful', 'sleepy'];
  const furPatterns = ['tabby', 'stripes', 'tuxedo', 'calico', 'spots', 'solid'];

  const applyPreset = (preset) => {
    playSound('playSuccess');
    updateCat({
      furPreset: preset.id,
      furColor: preset.furColor,
      furPattern: preset.furPattern,
      eyeColor: preset.eyeColor,
      earStyle: preset.earStyle,
      tailStyle: preset.tailStyle,
      expression: preset.expression,
      personality: preset.personality,
    });
  };

  return (
    <div className="wardrobe-layout">
      {/* Left Pedestal Stage Preview */}
      <div className="cat-stage-pedestal">
        <div style={{ marginBottom: '14px', display: 'flex', gap: '6px' }}>
          {['idle', 'walk', 'sit', 'sleep'].map((p) => (
            <button
              key={p}
              className={`user-switch-btn ${previewPose === p ? 'active' : ''}`}
              style={{ fontSize: '10px', textTransform: 'capitalize' }}
              onClick={() => setPreviewPose(p)}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Big Pixel Cat Display */}
        <PixelCatSprite
          furColor={currentCat?.furColor}
          furPattern={currentCat?.furPattern}
          eyeColor={currentCat?.eyeColor}
          earStyle={currentCat?.earStyle}
          tailStyle={currentCat?.tailStyle}
          expression={currentCat?.expression}
          equipped={currentCat?.equipped}
          pose={previewPose}
          size={160}
        />

        <div className="pedestal-ring" />

        <div className="cat-info-tag">
          <div className="cat-name-heading">
            {currentCat?.name || 'Mochi'} ♡
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Belongs to {currentUser.name}
          </div>
          <div className="cat-level-badge">
            Level {currentCat?.level || 1} • {currentCat?.exp || 0} EXP
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', maxWidth: '240px', marginTop: '6px' }}>
            "{currentCat?.personality}"
          </p>
        </div>
      </div>

      {/* Right Wardrobe Controls */}
      <div className="pixel-card">
        <div className="wardrobe-tabs-row">
          <button
            className={`subnav-btn ${activeTab === 'clothing' ? 'active' : ''}`}
            onClick={() => setActiveTab('clothing')}
          >
            <Shirt size={16} /> Outfits
          </button>
          <button
            className={`subnav-btn ${activeTab === 'headwear' ? 'active' : ''}`}
            onClick={() => setActiveTab('headwear')}
          >
            <Crown size={16} /> Hats &amp; Berets
          </button>
          <button
            className={`subnav-btn ${activeTab === 'accessory' ? 'active' : ''}`}
            onClick={() => setActiveTab('accessory')}
          >
            <Glasses size={16} /> Accessories
          </button>
          <button
            className={`subnav-btn ${activeTab === 'genetics' ? 'active' : ''}`}
            onClick={() => setActiveTab('genetics')}
          >
            <Palette size={16} /> Cat Features
          </button>
        </div>

        {/* GENETICS / CUSTOMIZER TAB */}
        {activeTab === 'genetics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Quick Presets */}
            <div>
              <label className="form-label">Cozy Cat Presets</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {CAT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    className="btn-pixel-secondary"
                    style={{ fontSize: '11px', padding: '6px 12px' }}
                    onClick={() => applyPreset(p)}
                  >
                    🐾 {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Fur Color */}
            <div>
              <label className="form-label">Fur Color</label>
              <div className="wardrobe-color-palette">
                {furColors.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch-btn ${currentCat?.furColor === c ? 'active' : ''}`}
                    style={{ background: c }}
                    onClick={() => updateCat({ furColor: c })}
                  />
                ))}
              </div>
            </div>

            {/* Fur Patterns */}
            <div>
              <label className="form-label">Fur Pattern / Markings</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {furPatterns.map((pat) => (
                  <button
                    key={pat}
                    className={`user-switch-btn ${currentCat?.furPattern === pat ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize' }}
                    onClick={() => updateCat({ furPattern: pat })}
                  >
                    {pat}
                  </button>
                ))}
              </div>
            </div>

            {/* Eye Color */}
            <div>
              <label className="form-label">Eye Color</label>
              <div className="wardrobe-color-palette">
                {eyeColors.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch-btn ${currentCat?.eyeColor === c ? 'active' : ''}`}
                    style={{ background: c }}
                    onClick={() => updateCat({ eyeColor: c })}
                  />
                ))}
              </div>
            </div>

            {/* Ears & Tail Styles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="form-label">Ear Style</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {earStyles.map((e) => (
                    <button
                      key={e}
                      className={`user-switch-btn ${currentCat?.earStyle === e ? 'active' : ''}`}
                      style={{ textTransform: 'capitalize' }}
                      onClick={() => updateCat({ earStyle: e })}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label">Tail Style</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {tailStyles.map((t) => (
                    <button
                      key={t}
                      className={`user-switch-btn ${currentCat?.tailStyle === t ? 'active' : ''}`}
                      style={{ textTransform: 'capitalize' }}
                      onClick={() => updateCat({ tailStyle: t })}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Expression */}
            <div>
              <label className="form-label">Expression</label>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                {expressions.map((ex) => (
                  <button
                    key={ex}
                    className={`user-switch-btn ${currentCat?.expression === ex ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize' }}
                    onClick={() => updateCat({ expression: ex })}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* WARDROBE ITEMS GRID */}
        {activeTab !== 'genetics' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Click owned item to equip. Visit <strong>Shop</strong> to unlock more!
              </span>
              <button
                className="btn-pixel-secondary"
                style={{ fontSize: '11px', padding: '4px 10px' }}
                onClick={() => equipItem(activeTab, 'none')}
              >
                Unequip
              </button>
            </div>

            <div className="wardrobe-items-grid">
              {filteredItems.map((item) => {
                const isOwned = currentInventory.includes(item.id);
                const isEquipped = currentCat?.equipped?.[item.category] === item.id;

                return (
                  <div
                    key={item.id}
                    className={`wardrobe-item-card ${isEquipped ? 'equipped' : ''}`}
                    onClick={() => isOwned && equipItem(item.category, item.id)}
                    style={{ opacity: isOwned ? 1 : 0.6, cursor: isOwned ? 'pointer' : 'not-allowed' }}
                  >
                    {isEquipped && <span className="item-equipped-badge">Worn</span>}
                    {!isOwned && (
                      <span className="badge-tag" style={{ position: 'absolute', top: '6px', left: '6px', background: '#FFF' }}>
                        <Lock size={10} /> {item.costPaws} 🐾
                      </span>
                    )}

                    <div style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PixelCatSprite
                        furColor={currentCat?.furColor}
                        equipped={{ [item.category]: item.id }}
                        size={48}
                      />
                    </div>

                    <div style={{ fontWeight: '700', fontSize: '12px' }}>{item.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {item.rarity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
