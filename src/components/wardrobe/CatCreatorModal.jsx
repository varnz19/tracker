import React, { useState, useEffect, useMemo } from 'react';
import { X, Sparkles, Check, Target, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { CATALOG_ITEMS } from '../../lib/constants';
import { GOAL_THEMES, deriveCatFromHabits } from '../../lib/catHabitEngine';

export function CatCreatorModal({ isOpen, onClose }) {
  const {
    state,
    updateCat,
    currentUser,
    currentCat,
    currentInventory,
    playSound,
  } = useApp();

  const initialGoal = currentUser?.initialGoal || {};
  const [goalTitle, setGoalTitle] = useState(initialGoal.title || '');
  const [goalCategory, setGoalCategory] = useState(initialGoal.category || currentCat?.habitAffinity || 'health');

  const [name, setName] = useState(currentCat?.name || '');
  const [personality, setPersonality] = useState(currentCat?.personality || '');
  const [furPreset, setFurPreset] = useState(currentCat?.furPreset || 'cream_puff');
  const [furColor, setFurColor] = useState(currentCat?.furColor || '#B5C99A');
  const [furPattern, setFurPattern] = useState(currentCat?.furPattern || 'tabby');
  const [eyeColor, setEyeColor] = useState(currentCat?.eyeColor || '#8DA885');
  const [earStyle, setEarStyle] = useState(currentCat?.earStyle || 'folded');
  const [tailStyle, setTailStyle] = useState(currentCat?.tailStyle || 'fluffy');
  const [expression, setExpression] = useState(currentCat?.expression || 'happy');
  const [clothing, setClothing] = useState(currentCat?.equipped?.clothing || 'cafe_apron');
  const [headwear, setHeadwear] = useState(currentCat?.equipped?.headwear || 'strawberry_beret');
  const [accessory, setAccessory] = useState(currentCat?.equipped?.accessory || 'bell_collar');
  const [previewPose, setPreviewPose] = useState('idle');

  useEffect(() => {
    if (isOpen && currentCat) {
      setGoalTitle(currentUser?.initialGoal?.title || currentCat.goalMotto || '');
      setGoalCategory(currentUser?.initialGoal?.category || currentCat.habitAffinity || 'health');
      setName(currentCat.name || '');
      setPersonality(currentCat.personality || '');
      setFurPreset(currentCat.furPreset || 'cream_puff');
      setFurColor(currentCat.furColor || '#B5C99A');
      setFurPattern(currentCat.furPattern || 'tabby');
      setEyeColor(currentCat.eyeColor || '#8DA885');
      setEarStyle(currentCat.earStyle || 'folded');
      setTailStyle(currentCat.tailStyle || 'fluffy');
      setExpression(currentCat.expression || 'happy');
      setClothing(currentCat.equipped?.clothing || 'none');
      setHeadwear(currentCat.equipped?.headwear || 'none');
      setAccessory(currentCat.equipped?.accessory || 'none');
    }
  }, [isOpen, currentCat, currentUser]);

  const habitAnalysis = useMemo(
    () =>
      deriveCatFromHabits({
        initialGoal: { title: goalTitle, category: goalCategory },
        habits: state.habits,
        habitCompletions: state.habitCompletions,
        healthLog: state.healthLog,
        userId: currentUser.id,
      }),
    [goalTitle, goalCategory, state.habits, state.habitCompletions, state.healthLog, currentUser.id]
  );

  if (!isOpen) return null;

  const handleSyncToHabits = () => {
    playSound('playSuccess');
    const look = habitAnalysis.suggestedLook;
    setFurPreset(look.furPreset);
    setFurColor(look.furColor);
    setFurPattern(look.furPattern);
    setEyeColor(look.eyeColor);
    setEarStyle(look.earStyle);
    setTailStyle(look.tailStyle);
    setExpression(look.expression);
    setPersonality(look.personality);
    if (currentInventory.includes(look.equipped.clothing)) setClothing(look.equipped.clothing);
    if (currentInventory.includes(look.equipped.headwear)) setHeadwear(look.equipped.headwear);
    if (currentInventory.includes(look.equipped.accessory)) setAccessory(look.equipped.accessory);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    playSound('playSuccess');
    try {
      confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });
    } catch (_) {}

    const nextGoal = {
      title: goalTitle.trim() || GOAL_THEMES[goalCategory]?.label || 'Daily Habits',
      category: goalCategory,
      targetDaysPerWeek: currentUser?.initialGoal?.targetDaysPerWeek || 7,
    };

    await updateCat(
      {
        name: name.trim() || 'Companion',
        personality: personality.trim() || habitAnalysis.generatedPersonality,
        furPreset,
        furColor,
        furPattern,
        eyeColor,
        earStyle,
        tailStyle,
        expression,
        habitAffinity: habitAnalysis.dominantCategory,
        goalMotto: nextGoal.title,
        equipped: { clothing, headwear, accessory },
      },
      nextGoal
    );

    onClose();
  };

  const furColors = [
    { label: 'Matcha Sage', hex: '#B5C99A' },
    { label: 'Cream', hex: '#F9E2AF' },
    { label: 'Ginger', hex: '#E29578' },
    { label: 'Oat Milk', hex: '#EAD7C3' },
    { label: 'Silver Blue', hex: '#9FA5B5' },
    { label: 'Velvet Midnight', hex: '#2B2B36' },
    { label: 'Strawberry Pink', hex: '#F7CAD0' },
    { label: 'Cosmic Lavender', hex: '#CDB4DB' },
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

  const ownedClothes = CATALOG_ITEMS.filter((i) => i.type === 'wardrobe' && i.category === 'clothing' && currentInventory.includes(i.id));
  const ownedHats = CATALOG_ITEMS.filter((i) => i.type === 'wardrobe' && i.category === 'headwear' && currentInventory.includes(i.id));
  const ownedAcc = CATALOG_ITEMS.filter((i) => i.type === 'wardrobe' && i.category === 'accessory' && currentInventory.includes(i.id));

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: '800px', maxHeight: '92vh' }}>
        <div className="modal-header">
          <div className="modal-title">
            <span style={{ marginRight: '8px' }}>🐾</span>
            Habit-Based Cat Customisation ({currentUser.name})
          </div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body" style={{ maxHeight: 'calc(90vh - 140px)', overflowY: 'auto' }}>
            {/* Habit & Initial Goal Sync Banner */}
            <div style={{ padding: '14px 16px', background: 'var(--color-cream-light)', borderRadius: '12px', border: '2px solid var(--border-pixel)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontWeight: '800', fontSize: '13px', color: 'var(--color-espresso-brown)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Target size={15} /> Initial Goal &amp; Habit Affinity ({habitAnalysis.evolutionTier.badge} {habitAnalysis.evolutionTier.label})
                </div>
                <button
                  type="button"
                  className="btn-pixel-secondary"
                  style={{ fontSize: '11px', padding: '5px 10px' }}
                  onClick={handleSyncToHabits}
                >
                  <RefreshCw size={12} /> Apply Habit-Matched Look
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Initial Goal Focus</label>
                  <select
                    className="form-select"
                    value={goalCategory}
                    onChange={(e) => setGoalCategory(e.target.value)}
                  >
                    {Object.values(GOAL_THEMES).map((g) => (
                      <option key={g.id} value={g.id}>{g.emoji} {g.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Goal Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="What are you working toward?"
                  />
                </div>
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Tracked habits: <strong>{habitAnalysis.totalHabits}</strong> • Completed today: <strong>{habitAnalysis.completedToday}</strong> • Best streak: <strong>{habitAnalysis.bestStreak}d</strong> → Suggested archetype: <strong>{habitAnalysis.theme.archetype}</strong>
              </div>
            </div>

            {/* Live Interactive Preview Center */}
            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '20px', alignItems: 'center' }}>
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
                    {habitAnalysis.theme.emoji} {habitAnalysis.theme.archetype}
                  </div>
                </div>
              </div>

              {/* Name & Habit-Generated Traits */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Cat Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name your companion"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Goal Motto &amp; Personality</label>
                  <input
                    type="text"
                    className="form-input"
                    value={personality}
                    onChange={(e) => setPersonality(e.target.value)}
                    placeholder={habitAnalysis.generatedPersonality}
                  />
                </div>

                <div>
                  <label className="form-label">Habit-Unlocked Traits</label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                    {habitAnalysis.unlockedTraits.map((tr) => (
                      <span
                        key={tr.id}
                        className="badge-tag"
                        style={{
                          background: tr.unlocked ? '#E8F5E9' : '#F5F5F5',
                          color: tr.unlocked ? '#2E7D32' : '#888',
                          fontSize: '10px',
                        }}
                        title={tr.detail}
                      >
                        {tr.unlocked ? '✓' : '🔒'} {tr.label}
                      </span>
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

            {/* Fur Patterns */}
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
                <label className="form-label">Expression (Habit Mood)</label>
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

            {/* Owned Wardrobe Selector */}
            <div style={{ borderTop: '2px dashed var(--border-soft)', paddingTop: '14px' }}>
              <label className="form-label">Owned Outfit &amp; Accessories</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '8px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Outfit</span>
                  <select className="form-select" value={clothing} onChange={(e) => setClothing(e.target.value)}>
                    <option value="none">No Outfit</option>
                    {ownedClothes.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Headwear</span>
                  <select className="form-select" value={headwear} onChange={(e) => setHeadwear(e.target.value)}>
                    <option value="none">No Hat</option>
                    {ownedHats.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Accessory</span>
                  <select className="form-select" value={accessory} onChange={(e) => setAccessory(e.target.value)}>
                    <option value="none">None</option>
                    {ownedAcc.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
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
              <Check size={16} /> Save Cat Customisation ♡
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
