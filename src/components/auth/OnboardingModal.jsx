import React, { useState, useMemo } from 'react';
import { Check, Users, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { GOAL_THEMES, deriveCatFromHabits } from '../../lib/catHabitEngine';

export function OnboardingModal() {
  const { authUser, completeOnboarding, signOut, playSound } = useApp();

  const defaultName =
    authUser?.user_metadata?.full_name?.split(' ')[0] ||
    authUser?.email?.split('@')[0] ||
    '';

  const [step, setStep] = useState(1); // 1 = Details & Goal, 2 = Adopt Cat

  // Step 1: Details & Goal
  const [displayName, setDisplayName] = useState(defaultName);
  const [spaceMode, setSpaceMode] = useState('auto'); // auto | join
  const [spaceName, setSpaceName] = useState('Our Cozy Pixel Café');
  const [inviteCode, setInviteCode] = useState('');
  const [goalCategory, setGoalCategory] = useState('health');
  const [goalTitle, setGoalTitle] = useState('');
  const [starterHabitTitle, setStarterHabitTitle] = useState('');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);
  const [habitVisibility, setHabitVisibility] = useState('shared');

  // Step 2: Adopt Cat
  const [catName, setCatName] = useState('');
  const [customFurColor, setCustomFurColor] = useState('');
  const [customEarStyle, setCustomEarStyle] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const theme = GOAL_THEMES[goalCategory] || GOAL_THEMES.health;

  const derivedCat = useMemo(() => {
    const initialGoal = {
      title: goalTitle || theme.label,
      category: goalCategory,
      targetDaysPerWeek,
    };
    const previewHabits = starterHabitTitle
      ? [{ id: 'preview', title: starterHabitTitle, category: goalCategory, streakCount: 0, bestStreak: 0 }]
      : [];
    return deriveCatFromHabits({
      initialGoal,
      habits: previewHabits,
      habitCompletions: [],
      healthLog: {},
    });
  }, [goalCategory, goalTitle, starterHabitTitle, targetDaysPerWeek, theme.label]);

  const activeFurColor = customFurColor || derivedCat.suggestedLook.furColor;
  const activeEarStyle = customEarStyle || derivedCat.suggestedLook.earStyle;

  const handleNextStep = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!displayName.trim() || !goalTitle.trim() || !starterHabitTitle.trim()) {
      setErrorMsg('Please fill in your name, goal, and first habit.');
      return;
    }
    playSound('playPop');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    playSound('playSuccess');

    const finalGoalTitle = goalTitle.trim() || theme.label;
    const finalHabitTitle = starterHabitTitle.trim() || finalGoalTitle;

    const res = await completeOnboarding({
      displayName: displayName.trim() || defaultName || 'Friend',
      spaceName: spaceName.trim() || 'Our Cozy Pixel Café',
      inviteCode: spaceMode === 'join' ? inviteCode.trim() : null,
      catName: catName.trim() || theme.archetype.split(' ')[0],
      initialGoal: {
        title: finalGoalTitle,
        category: goalCategory,
        targetDaysPerWeek: Number(targetDaysPerWeek) || 7,
      },
      catConfig: {
        ...derivedCat.suggestedLook,
        furColor: activeFurColor,
        earStyle: activeEarStyle,
      },
      starterHabit: {
        title: finalHabitTitle,
        category: goalCategory,
        icon: theme.defaultHabitIcon,
        color: theme.accentColor,
        targetDaysPerWeek: Number(targetDaysPerWeek) || 7,
        visibility: habitVisibility,
      },
    });

    setSaving(false);
    if (!res.success) {
      setErrorMsg(res.message || 'Could not set up your café.');
    }
  };

  const furOptions = [
    { label: 'Goal Default', hex: '' },
    { label: 'Sage', hex: '#B5C99A' },
    { label: 'Cream', hex: '#F9E2AF' },
    { label: 'Ginger', hex: '#E29578' },
    { label: 'Rose', hex: '#F7CAD0' },
    { label: 'Lavender', hex: '#CDB4DB' },
    { label: 'Charcoal', hex: '#2B2B36' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--color-cream-base)',
      }}
    >
      <div className="pixel-card" style={{ maxWidth: '500px', width: '100%', padding: '28px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '2px dashed var(--border-soft)', paddingBottom: '14px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Step {step} of 2
            </div>
            <h2 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
              {step === 1 ? 'Enter Your Details & Goal' : 'Adopt Your Companion Cat'}
            </h2>
          </div>
          <button type="button" className="btn-pixel-secondary" onClick={signOut} style={{ fontSize: '11px', padding: '6px 10px' }}>
            Sign Out
          </button>
        </div>

        {errorMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#FCE7E7', border: '2px solid #D90429', color: '#9B1C1C', fontSize: '12px', fontWeight: '600', marginBottom: '14px' }}>
            {errorMsg}
          </div>
        )}

        {/* STEP 1: DETAILS & GOAL */}
        {step === 1 && (
          <form onSubmit={handleNextStep} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input
                type="text"
                className="form-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name in the café"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Goal Focus</label>
              <select
                className="form-select"
                value={goalCategory}
                onChange={(e) => {
                  playSound('playPop');
                  setGoalCategory(e.target.value);
                  setCustomFurColor('');
                  setCustomEarStyle('');
                }}
              >
                {Object.values(GOAL_THEMES).map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Initial Goal</label>
              <input
                type="text"
                className="form-input"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder={
                  goalCategory === 'health'
                    ? 'e.g. Drink 2L water & sleep 8h'
                    : goalCategory === 'study'
                      ? 'e.g. Finish 2 Pomodoro blocks daily'
                      : goalCategory === 'productivity'
                        ? 'e.g. Clear daily top 3 priorities'
                        : goalCategory === 'finance'
                          ? 'e.g. Save $200/month mindfully'
                          : 'e.g. Read 20 pages & journal nightly'
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">First Habit to Track</label>
              <input
                type="text"
                className="form-input"
                value={starterHabitTitle}
                onChange={(e) => setStarterHabitTitle(e.target.value)}
                placeholder="e.g. Morning hydration check-in"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Weekly Target</label>
                <select
                  className="form-select"
                  value={targetDaysPerWeek}
                  onChange={(e) => setTargetDaysPerWeek(Number(e.target.value))}
                >
                  {[3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>{d} days / week</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Habit Visibility</label>
                <select
                  className="form-select"
                  value={habitVisibility}
                  onChange={(e) => setHabitVisibility(e.target.value)}
                >
                  <option value="shared">Shared with Partner</option>
                  <option value="personal">Personal (Private)</option>
                </select>
              </div>
            </div>

            <div style={{ background: 'var(--color-cream-light)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-soft)' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Users size={13} /> Café Space
              </label>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <button
                  type="button"
                  className={`user-switch-btn ${spaceMode === 'auto' ? 'active' : ''}`}
                  onClick={() => setSpaceMode('auto')}
                  style={{ fontSize: '11px' }}
                >
                  Create / Auto-Join
                </button>
                <button
                  type="button"
                  className={`user-switch-btn ${spaceMode === 'join' ? 'active' : ''}`}
                  onClick={() => setSpaceMode('join')}
                  style={{ fontSize: '11px' }}
                >
                  Use Invite Code
                </button>
              </div>

              {spaceMode === 'join' ? (
                <input
                  type="text"
                  className="form-input"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="e.g. CAFE-XXXXXX"
                />
              ) : (
                <input
                  type="text"
                  className="form-input"
                  value={spaceName}
                  onChange={(e) => setSpaceName(e.target.value)}
                  placeholder="Name your shared café"
                />
              )}
            </div>

            <button
              type="submit"
              className="btn-pixel-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '4px' }}
            >
              <span>Next: Adopt Your Cat</span>
              <ArrowRight size={15} />
            </button>
          </form>
        )}

        {/* STEP 2: ADOPT & CUSTOMIZE CAT */}
        {step === 2 && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="cat-stage-pedestal" style={{ padding: '20px 16px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-espresso-brown)', marginBottom: '4px' }}>
                {theme.archetype}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px', textAlign: 'center' }}>
                Matched to your goal: <strong>{goalTitle}</strong>
              </div>

              <PixelCatSprite
                furColor={activeFurColor}
                furPattern={derivedCat.suggestedLook.furPattern}
                eyeColor={derivedCat.suggestedLook.eyeColor}
                earStyle={activeEarStyle}
                tailStyle={derivedCat.suggestedLook.tailStyle}
                expression={derivedCat.suggestedLook.expression}
                equipped={derivedCat.suggestedLook.equipped}
                pose="idle"
                size={130}
              />
              <div className="pedestal-ring" style={{ width: '110px' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Name Your Cat</label>
              <input
                type="text"
                className="form-input"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Give your cat a name..."
                required
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Coat Color</label>
                <select
                  className="form-select"
                  value={customFurColor}
                  onChange={(e) => setCustomFurColor(e.target.value)}
                >
                  {furOptions.map((c) => (
                    <option key={c.label} value={c.hex}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ear Style</label>
                <select
                  className="form-select"
                  value={customEarStyle}
                  onChange={(e) => setCustomEarStyle(e.target.value)}
                >
                  <option value="">Goal Default ({derivedCat.suggestedLook.earStyle})</option>
                  <option value="pointed">Pointed</option>
                  <option value="folded">Folded</option>
                  <option value="round">Round</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                className="btn-pixel-secondary"
                onClick={() => setStep(1)}
                style={{ padding: '12px 16px' }}
              >
                <ArrowLeft size={15} /> Back
              </button>
              <button
                type="submit"
                className="btn-pixel-primary"
                disabled={saving}
                style={{ flex: 1, justifyContent: 'center', padding: '12px' }}
              >
                <Check size={16} />
                <span>{saving ? 'Entering Café...' : 'Adopt Cat & Enter Café'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
