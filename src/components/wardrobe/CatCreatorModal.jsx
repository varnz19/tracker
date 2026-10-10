import React, { useState } from 'react';
import { X, Sparkles, Check, RefreshCw, Heart, Palette } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { CAT_PRESETS, CATALOG_ITEMS } from '../../lib/constants';

export function CatCreatorModal({ isOpen, onClose }) {
  const {
    state,
    updateCat,
    currentUser,
    peerUser,
    playSound,
  } = useApp();

  // Target friend to customize
  const [selectedFriend, setSelectedFriend] = useState(currentUser.id); // 'sam-user-id' | 'varnz-user-id'

  const activeFriendCat = state.cats[selectedFriend] || state.cats['sam-user-id'];

  // Form State
  const [name, setName] = useState(activeFriendCat?.name || 'Mochi');
  const [personality, setPersonality] = useState(activeFriendCat?.personality || 'Playful café regular');
  const [furPreset, setFurPreset] = useState(activeFriendCat?.furPreset || 'cream_puff');
  const [furColor, setFurColor] = useState(activeFriendCat?.furColor || '#F9E2AF');
  const [furPattern, setFurPattern] = useState(activeFriendCat?.furPattern || 'tabby');
  const [eyeColor, setEyeColor] = useState(activeFriendCat?.eyeColor || '#8DA885');
  const [earStyle, setEarStyle] = useState(activeFriendCat?.earStyle || 'pointed');
  const [tailStyle, setTailStyle] = useState(activeFriendCat?.tailStyle || 'fluffy');
  const [expression, setExpression] = useState(activeFriendCat?.expression || 'happy');
  const [clothing, setClothing] = useState(activeFriendCat?.equipped?.clothing || 'cafe_apron');
  const [headwear, setHeadwear] = useState(activeFriendCat?.equipped?.headwear || 'strawberry_beret');
  const [accessory, setAccessory] = useState(activeFriendCat?.equipped?.accessory || 'bell_collar');
  const [previewPose, setPreviewPose] = useState('idle');

  // When switching between Sam's cat and Varnz's cat in modal
  const handleSwitchTarget = (friendId) => {
    playSound('playPop');
    setSelectedFriend(friendId);
    const cat = state.cats[friendId];
    if (cat) {
      setName(cat.name);
      setPersonality(cat.personality || '');
      setFurPreset(cat.furPreset || 'cream_puff');
      setFurColor(cat.furColor);
      setFurPattern(cat.furPattern);
      setEyeColor(cat.eyeColor);
      setEarStyle(cat.earStyle);
      setTailStyle(cat.tailStyle);
      setExpression(cat.expression);
      setClothing(cat.equipped?.clothing || 'none');
      setHeadwear(cat.equipped?.headwear || 'none');
      setAccessory(cat.equipped?.accessory || 'none');
    }
  };

  if (!isOpen) return null;

  const handleApplyPreset = (preset) => {
    playSound('playSuccess');
    setFurPreset(preset.id);
    setName(preset.name);
    setFurColor(preset.furColor);
    setFurPattern(preset.furPattern);
    setEyeColor(preset.eyeColor);
    setEarStyle(preset.earStyle);
    setTailStyle(preset.tailStyle);
    setExpression(preset.expression);
    setPersonality(preset.personality);
  };

  const handleSave = (e) => {
    e.preventDefault();
    playSound('playSuccess');
    try {
      confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });
    } catch (_) {}

    // Save customized cat for target friend
    updateCat({
      name,
      personality,
      furPreset,
      furColor,
      furPattern,
      eyeColor,
      earStyle,
      tailStyle,
      expression,
      equipped: {
        clothing,
        headwear,
        accessory,
      },
    });

    onClose();
  };

  const furColors = [
    { label: 'Cream', hex: '#F9E2AF' },
    { label: 'Ginger', hex: '#E29578' },
    { label: 'Oat Milk', hex: '#EAD7C3' },
    { label: 'Silver Blue', hex: '#9FA5B5' },
    { label: 'Velvet Midnight', hex: '#2B2B36' },
    { label: 'Strawberry Pink', hex: '#F7CAD0' },
    { label: 'Cosmic Lavender', hex: '#CDB4DB' },
    { label: 'Matcha Sage', hex: '#B5C99A' },
    { label: 'Pure Cloud', hex: '#FFFFFF' },
    { label: 'Espresso Chocolate', hex: '#4A2E18' },
  ];

  const eyeColors = [
    { label: 'Emerald Green', hex: '#8DA885' },
    { label: 'Sky Turquoise', hex: '#70A9A1' },
    { label: 'Golden Amber', hex: '#F4A261' },
    { label: 'Ruby Strawberry', hex: '#E68385' },
    { label: 'Amethyst Violet', hex: '#9D4EDD' },
    { label: 'Topaz Honey', hex: '#F2C94C' },
    { label: 'Deep Ocean', hex: '#457B9D' },
  ];

  const patterns = ['tabby', 'stripes', 'tuxedo', 'calico', 'spots', 'solid'];
  const ears = ['pointed', 'folded', 'round'];
  const tails = ['fluffy', 'bobtail', 'sleek', 'star'];
  const expressions = ['happy', 'content', 'playful', 'sleepy'];

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: '780px', maxHeight: '92vh' }}>
        <div className="modal-header">
          <div className="modal-title">
            <span style={{ marginRight: '8px' }}>🐾</span>
            Adopt &amp; Customize Your Pixel Cat
          </div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body" style={{ maxHeight: 'calc(90vh - 140px)', overflowY: 'auto' }}>
            {/* Target Friend Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--color-cream-light)', borderRadius: '12px', border: '2px solid var(--border-pixel)' }}>
              <span style={{ fontWeight: '700', fontSize: '13px' }}>
                Currently Customizing:
              </span>
              <div className="user-switch-pill">
                <button
                  type="button"
                  className={`user-switch-btn ${selectedFriend === 'sam-user-id' ? 'active' : ''}`}
                  onClick={() => handleSwitchTarget('sam-user-id')}
                >
                  ☕ Sam's Cat
                </button>
                <button
                  type="button"
                  className={`user-switch-btn ${selectedFriend === 'varnz-user-id' ? 'active' : ''}`}
                  onClick={() => handleSwitchTarget('varnz-user-id')}
                >
                  🍵 Varnz's Cat
                </button>
              </div>
            </div>

            {/* Live Interactive Preview Center */}
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'center' }}>
              <div className="cat-stage-pedestal" style={{ padding: '20px 10px' }}>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
                  {['idle', 'walk', 'sit', 'sleep'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`user-switch-btn ${previewPose === p ? 'active' : ''}`}
                      style={{ fontSize: '9px', padding: '2px 8px', textTransform: 'capitalize' }}
                      onClick={() => setPreviewPose(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <PixelCatSprite
                  furColor={furColor}
                  furPattern={furPattern}
                  eyeColor={eyeColor}
                  earStyle={earStyle}
                  tailStyle={tailStyle}
                  expression={expression}
                  equipped={{ clothing, headwear, accessory }}
                  pose={previewPose}
                  size={140}
                />
                <div className="pedestal-ring" style={{ width: '120px' }} />

                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '16px', color: 'var(--color-espresso-brown)' }}>
                    {name || 'Cat Name'} ♡
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-strawberry-pink)', fontWeight: '700' }}>
                    {selectedFriend === 'sam-user-id' ? "Sam's Companion" : "Varnz's Companion"}
                  </div>
                </div>
              </div>

              {/* Name & Personality Inputs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Cat Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mochi, Boba, Peaches, Biscuit"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Personality &amp; Quirks</label>
                  <input
                    type="text"
                    className="form-input"
                    value={personality}
                    onChange={(e) => setPersonality(e.target.value)}
                    placeholder="e.g. Loves strawberry tea and morning stretches"
                  />
                </div>

                <div>
                  <label className="form-label">Starter Breeds &amp; Presets</label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                    {CAT_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn-pixel-secondary"
                        style={{ fontSize: '10px', padding: '4px 8px' }}
                        onClick={() => handleApplyPreset(p)}
                      >
                        🐾 {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Fur Color Palette */}
            <div>
              <label className="form-label">Fur Base Color</label>
              <div className="wardrobe-color-palette" style={{ marginTop: '6px' }}>
                {furColors.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    className={`color-swatch-btn ${furColor === c.hex ? 'active' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => setFurColor(c.hex)}
                  />
                ))}
              </div>
            </div>

            {/* Fur Patterns & Markings */}
            <div>
              <label className="form-label">Markings &amp; Fur Pattern</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {patterns.map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    className={`user-switch-btn ${furPattern === pat ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize', fontSize: '12px' }}
                    onClick={() => setFurPattern(pat)}
                  >
                    {pat}
                  </button>
                ))}
              </div>
            </div>

            {/* Eye Color */}
            <div>
              <label className="form-label">Eye Sparkle Color</label>
              <div className="wardrobe-color-palette" style={{ marginTop: '6px' }}>
                {eyeColors.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    className={`color-swatch-btn ${eyeColor === c.hex ? 'active' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => setEyeColor(c.hex)}
                  />
                ))}
              </div>
            </div>

            {/* Ears, Tail & Expression */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
              <div>
                <label className="form-label">Ear Style</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {ears.map((e) => (
                    <button
                      key={e}
                      type="button"
                      className={`user-switch-btn ${earStyle === e ? 'active' : ''}`}
                      style={{ textTransform: 'capitalize', fontSize: '11px' }}
                      onClick={() => setEarStyle(e)}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label">Tail Style</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {tails.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`user-switch-btn ${tailStyle === t ? 'active' : ''}`}
                      style={{ textTransform: 'capitalize', fontSize: '11px' }}
                      onClick={() => setTailStyle(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label">Expression</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {expressions.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      className={`user-switch-btn ${expression === ex ? 'active' : ''}`}
                      style={{ textTransform: 'capitalize', fontSize: '11px' }}
                      onClick={() => setExpression(ex)}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Starter Outfit Options */}
            <div style={{ borderTop: '2px dashed var(--border-soft)', paddingTop: '14px' }}>
              <label className="form-label">Starter Outfit &amp; Accessories</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '8px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Outfit</span>
                  <select
                    className="form-select"
                    value={clothing}
                    onChange={(e) => setClothing(e.target.value)}
                  >
                    <option value="none">No Outfit (Au Naturel)</option>
                    <option value="cafe_apron">Barista Apron</option>
                    <option value="strawberry_hoodie">Strawberry Hoodie</option>
                    <option value="cozy_knit_sweater">Oat Cream Sweater</option>
                    <option value="matcha_overalls">Matcha Dungarees</option>
                  </select>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Headwear</span>
                  <select
                    className="form-select"
                    value={headwear}
                    onChange={(e) => setHeadwear(e.target.value)}
                  >
                    <option value="none">No Hat</option>
                    <option value="strawberry_beret">Strawberry Beret</option>
                    <option value="frog_beanie">Frog Beanie</option>
                    <option value="baker_chef_hat">Pastry Chef Toque</option>
                  </select>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Accessory</span>
                  <select
                    className="form-select"
                    value={accessory}
                    onChange={(e) => setAccessory(e.target.value)}
                  >
                    <option value="none">None</option>
                    <option value="bell_collar">Jingle Bell Collar</option>
                    <option value="heart_glasses">Rose Heart Spectacles</option>
                    <option value="plaid_scarf">Autumn Plaid Scarf</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-pixel-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pixel-primary">
              <Check size={16} /> Save &amp; Welcome to Café! ♡
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
