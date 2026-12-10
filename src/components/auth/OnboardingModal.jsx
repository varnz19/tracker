import React, { useState, useMemo } from 'react';
import { Sparkles, Check, Users, Target, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { GOAL_THEMES, deriveCatFromHabits } from '../../lib/catHabitEngine';

export function OnboardingModal() {
  const { authUser, completeOnboarding, signOut, playSound } = useApp();

  const defaultName =
    authUser?.user_metadata?.full_name?.split(' ')[0] ||
    authUser?.email?.split('@')[0] ||
    '';

  const [displayName, setDisplayName] = useState(defaultName);
  const [spaceMode, setSpaceMode] = useState('auto'); // auto | create | join
  const [spaceName, setSpaceName] = useState('Our Cozy Pixel Café');
  const [inviteCode, setInviteCode] = useState('');

  // Initial Goal & Starter Habit — drives the cat's customisation!
  const [goalCategory, setGoalCategory] = useState('health');
  const [goalTitle, setGoalTitle] = useState('');
  const [starterHabitTitle, setStarterHabitTitle] = useState('');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);
  const [habitVisibility, setHabitVisibility] = useState('shared');

  const [catName, setCatName] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const theme = GOAL_THEMES[goalCategory] || GOAL_THEMES.health;

  // Live cat preview derived purely from the user's Initial Goal & Habit!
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
      catConfig: derivedCat.suggestedLook,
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
      return;
    }

    try {
      confetti({ particleCount: 45, spread: 70, origin: { y: 0.6 } });
    } catch (_) {}
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'radial-gradient(circle at 20% 20%, #FFFDF9 0%, var(--color-cream-base) 90%)',
      }}
    >
      <div className="pixel-card" style={{ maxWidth: '820px', width: '100%', padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '2px dashed var(--border-soft)', paddingBottom: '14px' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
              🐾 Welcome, {authUser?.email}!
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Set your initial goal &amp; habit — your pixel cat’s look and personality are shaped by what you track!
            </p>
          </div>
          <button type="button" className="btn-pixel-secondary" onClick={signOut} style={{ fontSize: '11px' }}>
            Sign Out
          </button>
        </div>

        {errorMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#FCE7E7', border: '2px solid #D90429', color: '#9B1C1C', fontSize: '12px', fontWeight: '600', marginBottom: '14px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '24px' }}>
            {/* Left: Goal & Habit Setup */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Your Display Name</label>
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
                <label className="form-label">
                  <Target size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  1. Choose Your Initial Goal Focus
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {Object.values(GOAL_THEMES).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className={`user-switch-btn ${goalCategory === g.id ? 'active' : ''}`}
                      onClick={() => {
                        playSound('playPop');
                        setGoalCategory(g.id);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        border: goalCategory === g.id ? '2px solid var(--border-pixel)' : '1px solid var(--border-soft)',
                        fontSize: '11px',
                      }}
                    >
                      {g.emoji} {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">2. Your Initial Goal</label>
                <input
                  type="text"
                  className="form-input"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder={`e.g. ${
                    goalCategory === 'health'
                      ? 'Drink 2L water & sleep 8h'
                      : goalCategory === 'study'
                        ? 'Finish 2 Pomodoro blocks daily'
                        : goalCategory === 'productivity'
                          ? 'Clear daily top 3 priorities'
                          : goalCategory === 'finance'
                            ? 'Save $200/month mindfully'
                            : 'Read 20 pages & journal nightly'
                  }`}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">3. First Habit to Track</label>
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
                    <option value="shared">Shared with Partner ♡</option>
                    <option value="personal">Personal (Private)</option>
                  </select>
                </div>
              </div>

              {/* Café Space Join / Create */}
              <div style={{ background: 'var(--color-cream-light)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-soft)' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <Users size={13} /> Shared 2-Person Café Space
                </label>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <button
                    type="button"
                    className={`user-switch-btn ${spaceMode === 'auto' ? 'active' : ''}`}
                    onClick={() => setSpaceMode('auto')}
                    style={{ fontSize: '11px' }}
                  >
                    Auto Join / Create
                  </button>
                  <button
                    type="button"
                    className={`user-switch-btn ${spaceMode === 'join' ? 'active' : ''}`}
                    onClick={() => setSpaceMode('join')}
                    style={{ fontSize: '11px' }}
                  >
                    Enter Invite Code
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
            </div>

            {/* Right: Live Habit-Driven Cat Preview */}
            <div className="cat-stage-pedestal" style={{ padding: '24px 18px', justifyContent: 'space-between' }}>
              <div style={{ textAlign: 'center' }}>
                <span className="badge-tag shared" style={{ marginBottom: '10px' }}>
                  <Sparkles size={11} /> Habit-Matched Cat
                </span>
                <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '15px', color: 'var(--color-espresso-brown)' }}>
                  {theme.emoji} {theme.archetype}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {theme.description}
                </div>
              </div>

              <div style={{ margin: '14px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <PixelCatSprite
                  furColor={derivedCat.suggestedLook.furColor}
                  furPattern={derivedCat.suggestedLook.furPattern}
                  eyeColor={derivedCat.suggestedLook.eyeColor}
                  earStyle={derivedCat.suggestedLook.earStyle}
                  tailStyle={derivedCat.suggestedLook.tailStyle}
                  expression={derivedCat.suggestedLook.expression}
                  equipped={derivedCat.suggestedLook.equipped}
                  pose="idle"
                  size={140}
                />
                <div className="pedestal-ring" style={{ width: '120px' }} />
              </div>

              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Name Your Companion Cat</label>
                  <input
                    type="text"
                    className="form-input"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Give your cat a name..."
                    required
                  />
                </div>

                <div style={{ background: '#FFF', padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border-soft)', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <strong>Trait Preview:</strong> {derivedCat.generatedPersonality}
                </div>

                <button
                  type="submit"
                  className="btn-pixel-primary"
                  disabled={saving}
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  <Check size={16} />
                  <span>{saving ? 'Preparing Your Café...' : 'Adopt Cat & Enter Café'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
