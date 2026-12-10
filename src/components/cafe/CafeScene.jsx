import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Flame, CheckCircle2, Check, ArrowRight, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { PixelDecorSprite } from '../../lib/decorSprites';
import { buildCatDialogues } from '../../lib/constants';
import { filterVisibleItems, getLocalDateString } from '../../lib/trackerCalculations';

export function CafeScene({ onOpenCatCreator, onOpenQuickAdd }) {
  const {
    state,
    currentUser,
    partnerUser,
    currentCat,
    partnerCat,
    toggleHabitForDate,
    setActiveTab,
    playSound,
  } = useApp();

  const [dialogueIndex, setDialogueIndex] = useState(0);

  const [myPos, setMyPos] = useState({ x: 25, y: 245, flip: false, pose: 'idle', isBlinking: false });
  const [partnerPos, setPartnerPos] = useState({ x: 65, y: 260, flip: true, pose: 'idle', isBlinking: false });
  const [clickedFeedback, setClickedFeedback] = useState({ cat: null, text: '' });

  useEffect(() => {
    const moveInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        setMyPos((prev) => {
          const poses = ['idle', 'walk', 'sit', 'sleep'];
          const nextPose = poses[Math.floor(Math.random() * poses.length)];
          const deltaX = (Math.random() - 0.5) * 28;
          const newX = Math.max(10, Math.min(48, prev.x + deltaX));
          const newY = Math.max(230, Math.min(290, prev.y + (Math.random() - 0.5) * 16));
          return {
            x: newX,
            y: newY,
            flip: deltaX < 0,
            pose: nextPose,
            isBlinking: Math.random() > 0.7,
          };
        });
      }

      if (Math.random() > 0.4) {
        setPartnerPos((prev) => {
          const poses = ['idle', 'walk', 'sit', 'sleep'];
          const nextPose = poses[Math.floor(Math.random() * poses.length)];
          const deltaX = (Math.random() - 0.5) * 28;
          const newX = Math.max(52, Math.min(88, prev.x + deltaX));
          const newY = Math.max(230, Math.min(290, prev.y + (Math.random() - 0.5) * 16));
          return {
            x: newX,
            y: newY,
            flip: deltaX < 0,
            pose: nextPose,
            isBlinking: Math.random() > 0.7,
          };
        });
      }
    }, 3200);

    return () => clearInterval(moveInterval);
  }, []);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setMyPos((p) => ({ ...p, isBlinking: true }));
      setPartnerPos((p) => ({ ...p, isBlinking: true }));
      setTimeout(() => {
        setMyPos((p) => ({ ...p, isBlinking: false }));
        setPartnerPos((p) => ({ ...p, isBlinking: false }));
      }, 180);
    }, 4500);

    return () => clearInterval(blinkInterval);
  }, []);

  const todayStr = getLocalDateString();
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.isCompleted).length;
  const highestStreak = Math.max(...state.habits.map((h) => h.streakCount || 0), 0);
  const visibleHabits = filterVisibleItems(state.habits, currentUser.id, state.space.members);

  const dialogues = useMemo(
    () =>
      buildCatDialogues({
        currentUser,
        partnerUser,
        currentCat,
        partnerCat,
        habitsCount: state.habits.length,
        completedTasksCount: completedTasks,
        highestStreak,
      }),
    [currentUser, partnerUser, currentCat, partnerCat, state.habits.length, completedTasks, highestStreak]
  );

  const nextDialogue = () => {
    playSound('playPop');
    setDialogueIndex((prev) => (prev + 1) % dialogues.length);
  };

  const handleCatClick = (targetKey) => {
    playSound('playMeow');
    const reactions = ['*Purrrrrr* ♡', 'Meow! ✨', 'Headbonk! 🐾', 'Snuggle~ 💕', 'Habit check! 🌱'];
    const text = reactions[Math.floor(Math.random() * reactions.length)];
    setClickedFeedback({ cat: targetKey, text });

    setTimeout(() => {
      setClickedFeedback({ cat: null, text: '' });
    }, 1800);
  };

  const currentDialogue = dialogues[dialogueIndex % dialogues.length];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="cafe-scene-wrapper" style={{ marginBottom: 0 }}>
        {/* Dialogue Speech Bar */}
        <div className="cafe-dialogue-bar" onClick={nextDialogue} style={{ cursor: 'pointer' }}>
          <div className="cafe-speech-bubble">
            <span className="speech-speaker-badge">{currentDialogue.speaker}</span>
            <span>{currentDialogue.text}</span>
          </div>
          <button
            className="btn-pixel-secondary"
            style={{ fontSize: '10px', padding: '4px 10px', flexShrink: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              nextDialogue();
            }}
          >
            Next ♡
          </button>
        </div>

        {/* Main 2.5D Café Stage */}
        <div className="cafe-stage">
          <div className="cafe-back-wall" />

          <div className="cafe-window">
            <div className="window-sun" />
            <div className="window-frame-lines" />
          </div>

          <div className="fairy-lights-garland">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} className="fairy-light-bulb" />
            ))}
          </div>

          <div className="cafe-wood-floor" />

          <div className="decor-object-container" style={{ left: '4%', top: '150px' }}>
            <PixelDecorSprite id={state.roomLayout.counter || 'espresso_bar'} size={150} />
          </div>

          <div className="decor-object-container" style={{ right: '5%', top: '155px' }}>
            <PixelDecorSprite id={state.roomLayout.table || 'wooden_booth'} size={145} />
          </div>

          <div className="decor-object-container" style={{ left: '38%', top: '225px' }}>
            <PixelDecorSprite id={state.roomLayout.cushion || 'cat_cushion_pink'} size={90} />
          </div>

          <div className="decor-object-container" style={{ left: '26%', top: '160px' }}>
            <PixelDecorSprite id={state.roomLayout.plant || 'monstera_pot'} size={85} />
          </div>

          <div className="decor-object-container" style={{ left: '50%', transform: 'translateX(-50%)', top: '240px', zIndex: 1 }}>
            <PixelDecorSprite id={state.roomLayout.rug || 'woven_paw_rug'} size={160} />
          </div>

          <div className="decor-object-container" style={{ left: '72%', top: '10px' }}>
            <PixelDecorSprite id={state.roomLayout.lighting || 'fairy_lamps'} size={70} />
          </div>

          <div className="decor-object-container" style={{ left: '16%', top: '110px' }}>
            <PixelDecorSprite id={state.roomLayout.shelf || 'pastry_shelf'} size={75} />
          </div>

          {/* Current User's Cat */}
          {currentCat && (
            <div
              className="wandering-cat-wrapper"
              style={{ left: `${myPos.x}%`, top: `${myPos.y}px` }}
              onClick={() => handleCatClick('me')}
              title={`Click ${currentCat.name}!`}
            >
              <div className="cat-nametag">{currentUser.name}'s {currentCat.name}</div>
              {clickedFeedback.cat === 'me' && (
                <div className="cat-click-feedback">{clickedFeedback.text}</div>
              )}
              <PixelCatSprite
                furColor={currentCat.furColor}
                furPattern={currentCat.furPattern}
                eyeColor={currentCat.eyeColor}
                earStyle={currentCat.earStyle}
                tailStyle={currentCat.tailStyle}
                expression={currentCat.expression}
                equipped={currentCat.equipped}
                pose={myPos.pose}
                isBlinking={myPos.isBlinking}
                flip={myPos.flip}
                size={76}
              />
            </div>
          )}

          {/* Partner's Cat */}
          {partnerUser && partnerCat ? (
            <div
              className="wandering-cat-wrapper"
              style={{ left: `${partnerPos.x}%`, top: `${partnerPos.y}px` }}
              onClick={() => handleCatClick('partner')}
              title={`Click ${partnerCat.name}!`}
            >
              <div className="cat-nametag">{partnerUser.name}'s {partnerCat.name}</div>
              {clickedFeedback.cat === 'partner' && (
                <div className="cat-click-feedback">{clickedFeedback.text}</div>
              )}
              <PixelCatSprite
                furColor={partnerCat.furColor}
                furPattern={partnerCat.furPattern}
                eyeColor={partnerCat.eyeColor}
                earStyle={partnerCat.earStyle}
                tailStyle={partnerCat.tailStyle}
                expression={partnerCat.expression}
                equipped={partnerCat.equipped}
                pose={partnerPos.pose}
                isBlinking={partnerPos.isBlinking}
                flip={partnerPos.flip}
                size={76}
              />
            </div>
          ) : (
            <div
              style={{
                position: 'absolute',
                right: '14%',
                top: '275px',
                background: 'rgba(253, 248, 240, 0.92)',
                border: '2px dashed var(--border-pixel)',
                borderRadius: '12px',
                padding: '6px 12px',
                fontSize: '11px',
                fontWeight: '700',
                color: 'var(--text-muted)',
                zIndex: 4,
              }}
            >
              🐾 Seat 2 open for partner
            </div>
          )}
        </div>

        {/* Clean 3-Card Summary Strip */}
        <div className="cafe-summary-strip" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="summary-strip-card">
            <div className="summary-strip-icon" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
              <CheckCircle2 size={20} />
            </div>
            <div className="summary-strip-meta">
              <span className="summary-strip-label">Tasks</span>
              <span className="summary-strip-val">{completedTasks} / {totalTasks} Done</span>
            </div>
          </div>

          <div className="summary-strip-card">
            <div className="summary-strip-icon" style={{ background: '#FFF3E0', color: '#E65100' }}>
              <Flame size={20} />
            </div>
            <div className="summary-strip-meta">
              <span className="summary-strip-label">Best Streak</span>
              <span className="summary-strip-val">{highestStreak} Days</span>
            </div>
          </div>

          <div
            className="summary-strip-card"
            style={{ cursor: 'pointer' }}
            onClick={onOpenCatCreator}
            title="Customize your cat"
          >
            <div className="summary-strip-icon" style={{ background: '#F3E5F5', color: '#7B1FA2' }}>
              <Sparkles size={20} />
            </div>
            <div className="summary-strip-meta">
              <span className="summary-strip-label">{currentCat?.name || 'Companion'}</span>
              <span className="summary-strip-val">Lv. {currentCat?.level || 1} • Customize</span>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Today's Habit Check-In Strip */}
      <div className="pixel-card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '15px', color: 'var(--color-espresso-brown)' }}>
            ✨ Today’s Habit Check-In
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '5px 10px' }}
              onClick={onOpenQuickAdd}
            >
              <Plus size={13} /> Add
            </button>
            <button
              className="btn-pixel-primary"
              style={{ fontSize: '11px', padding: '5px 12px' }}
              onClick={() => {
                playSound('playPop');
                setActiveTab('trackers');
              }}
            >
              All Trackers <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {visibleHabits.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '6px 0' }}>
            No habits yet — click <strong>+ Add</strong> to create one and grow your cat.
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {visibleHabits.map((habit) => {
              const isDone = state.habitCompletions.some(
                (c) => c.habitId === habit.id && c.date === todayStr && c.userId === currentUser.id
              );
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleHabitForDate(habit.id, todayStr)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: '12px',
                    border: '2px solid var(--border-pixel)',
                    background: isDone ? '#E8F5E9' : 'var(--color-cream-light)',
                    color: isDone ? '#2E7D32' : 'var(--color-espresso-brown)',
                    boxShadow: 'var(--shadow-pixel-sm)',
                    fontSize: '12px',
                    fontWeight: '700',
                  }}
                >
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '5px',
                      border: '2px solid var(--border-pixel)',
                      background: isDone ? '#2E7D32' : '#FFF',
                      color: '#FFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isDone && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span>{habit.title}</span>
                  <span style={{ fontSize: '10px', opacity: 0.75 }}>🔥 {habit.streakCount || 0}d</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
