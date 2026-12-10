import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Heart, Flame, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { PixelDecorSprite } from '../../lib/decorSprites';
import { buildCatDialogues } from '../../lib/constants';

export function CafeScene({ onOpenCatCreator }) {
  const {
    state,
    currentUser,
    partnerUser,
    currentCat,
    partnerCat,
    playSound,
  } = useApp();

  const [dialogueIndex, setDialogueIndex] = useState(0);

  // Current User's Cat Position & State
  const [myPos, setMyPos] = useState({ x: 25, y: 245, flip: false, pose: 'idle', isBlinking: false });
  // Partner's Cat Position & State
  const [partnerPos, setPartnerPos] = useState({ x: 65, y: 260, flip: true, pose: 'idle', isBlinking: false });

  // Floating heart burst feedback on click
  const [clickedFeedback, setClickedFeedback] = useState({ cat: null, text: '' });

  // Autonomous wandering loop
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

  // Blinking cycle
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

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.isCompleted).length;
  const highestStreak = Math.max(...state.habits.map((h) => h.streakCount || 0), 0);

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
    <div className="cafe-scene-wrapper">
      {/* Dialogue Speech Bar */}
      <div className="cafe-dialogue-bar" onClick={nextDialogue} style={{ cursor: 'pointer' }}>
        <div className="cafe-speech-bubble">
          <span className="speech-speaker-badge">{currentDialogue.speaker}</span>
          <span>{currentDialogue.text}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn-pixel-secondary"
            style={{ fontSize: '10px', padding: '4px 10px' }}
            onClick={(e) => {
              e.stopPropagation();
              onOpenCatCreator();
            }}
          >
            🐾 Customize Cat
          </button>
          <button
            className="btn-pixel-secondary"
            style={{ fontSize: '10px', padding: '4px 10px' }}
            onClick={(e) => {
              e.stopPropagation();
              nextDialogue();
            }}
          >
            Next ♡
          </button>
        </div>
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

        {/* Placed Decor & Furniture Objects */}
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

        {/* CURRENT USER'S WANDERING CAT */}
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

        {/* PARTNER'S WANDERING CAT (only shown when 2nd Google user has joined) */}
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

      {/* Quick Summary Strip below the Stage */}
      <div className="cafe-summary-strip">
        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
            <CheckCircle2 size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Tasks Completed</span>
            <span className="summary-strip-val">{completedTasks} / {totalTasks} Done</span>
          </div>
        </div>

        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#FFF3E0', color: '#E65100' }}>
            <Flame size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Best Habit Streak</span>
            <span className="summary-strip-val">{highestStreak} Days 🔥</span>
          </div>
        </div>

        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#FCE4EC', color: '#C2185B' }}>
            <Heart size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Shared Sanctuary</span>
            <span className="summary-strip-val">{state.space.name}</span>
          </div>
        </div>

        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#F3E5F5', color: '#7B1FA2' }}>
            <Sparkles size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Companion Level</span>
            <span className="summary-strip-val">Lv. {currentCat?.level || 1}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
