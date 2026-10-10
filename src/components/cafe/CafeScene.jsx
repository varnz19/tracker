import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Flame, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';
import { PixelDecorSprite } from '../../lib/decorSprites';
import { CUTE_CAT_DIALOGUES } from '../../lib/constants';

export function CafeScene({ onOpenCatCreator }) {
  const { state, playSound, awardPawPoints } = useApp();

  const samCat = state.cats['sam-user-id'];
  const varnzCat = state.cats['varnz-user-id'];

  // Speech Dialogue
  const [dialogueIndex, setDialogueIndex] = useState(0);

  // Sam's Cat Position & State
  const [samPos, setSamPos] = useState({ x: 25, y: 245, flip: false, pose: 'idle', isBlinking: false });
  // Varnz's Cat Position & State
  const [varnzPos, setVarnzPos] = useState({ x: 65, y: 260, flip: true, pose: 'idle', isBlinking: false });

  // Floating heart burst feedback on click
  const [clickedFeedback, setClickedFeedback] = useState({ cat: null, text: '' });

  // Autonomous wandering loop
  useEffect(() => {
    const moveInterval = setInterval(() => {
      // Move Sam's Cat
      if (Math.random() > 0.4) {
        setSamPos((prev) => {
          const poses = ['idle', 'walk', 'sit', 'sleep'];
          const nextPose = poses[Math.floor(Math.random() * poses.length)];
          const deltaX = (Math.random() - 0.5) * 28;
          let newX = Math.max(10, Math.min(48, prev.x + deltaX));
          let newY = Math.max(230, Math.min(290, prev.y + (Math.random() - 0.5) * 16));
          return {
            x: newX,
            y: newY,
            flip: deltaX < 0,
            pose: nextPose,
            isBlinking: Math.random() > 0.7,
          };
        });
      }

      // Move Varnz's Cat
      if (Math.random() > 0.4) {
        setVarnzPos((prev) => {
          const poses = ['idle', 'walk', 'sit', 'sleep'];
          const nextPose = poses[Math.floor(Math.random() * poses.length)];
          const deltaX = (Math.random() - 0.5) * 28;
          let newX = Math.max(52, Math.min(88, prev.x + deltaX));
          let newY = Math.max(230, Math.min(290, prev.y + (Math.random() - 0.5) * 16));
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
      setSamPos((p) => ({ ...p, isBlinking: true }));
      setVarnzPos((p) => ({ ...p, isBlinking: true }));
      setTimeout(() => {
        setSamPos((p) => ({ ...p, isBlinking: false }));
        setVarnzPos((p) => ({ ...p, isBlinking: false }));
      }, 180);
    }, 4500);

    return () => clearInterval(blinkInterval);
  }, []);

  // Cycle Dialogue Quotes
  const nextDialogue = () => {
    playSound('playPop');
    setDialogueIndex((prev) => (prev + 1) % CUTE_CAT_DIALOGUES.length);
  };

  const handleCatClick = (catName, isSam) => {
    playSound('playMeow');
    const reactions = ['*Purrrrrr* ♡', 'Meow! ✨', 'Headbonk! 🐾', 'Snuggle~ 💕', 'Mew! (Water check!)'];
    const text = reactions[Math.floor(Math.random() * reactions.length)];
    setClickedFeedback({ cat: isSam ? 'sam' : 'varnz', text });

    setTimeout(() => {
      setClickedFeedback({ cat: null, text: '' });
    }, 1800);
  };

  const currentDialogue = CUTE_CAT_DIALOGUES[dialogueIndex];

  // Quick stats calculations
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.isCompleted).length;
  const highestStreak = Math.max(...state.habits.map((h) => h.streakCount), 0);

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
            onClick={nextDialogue}
          >
            Next ♡
          </button>
        </div>
      </div>

      {/* Main 2.5D Café Stage */}
      <div className="cafe-stage">
        {/* Back Wall */}
        <div className="cafe-back-wall" />

        {/* Café Window with Day Sky */}
        <div className="cafe-window">
          <div className="window-sun" />
          <div className="window-frame-lines" />
        </div>

        {/* Fairy Lights Hanging across Ceiling */}
        <div className="fairy-lights-garland">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="fairy-light-bulb" />
          ))}
        </div>

        {/* Parquet Wood Floor */}
        <div className="cafe-wood-floor" />

        {/* Placed Decor & Furniture Objects */}
        {/* Counter & Espresso Machine */}
        <div className="decor-object-container" style={{ left: '4%', top: '150px' }}>
          <PixelDecorSprite id={state.roomLayout.counter || 'espresso_bar'} size={150} />
        </div>

        {/* Corner Booth Table */}
        <div className="decor-object-container" style={{ right: '5%', top: '155px' }}>
          <PixelDecorSprite id={state.roomLayout.table || 'wooden_booth'} size={145} />
        </div>

        {/* Cat Cushion on Floor */}
        <div className="decor-object-container" style={{ left: '38%', top: '225px' }}>
          <PixelDecorSprite id={state.roomLayout.cushion || 'cat_cushion_pink'} size={90} />
        </div>

        {/* Potted Monstera Plant */}
        <div className="decor-object-container" style={{ left: '26%', top: '160px' }}>
          <PixelDecorSprite id={state.roomLayout.plant || 'monstera_pot'} size={85} />
        </div>

        {/* Woven Rug Center */}
        <div className="decor-object-container" style={{ left: '50%', transform: 'translateX(-50%)', top: '240px', zIndex: 1 }}>
          <PixelDecorSprite id={state.roomLayout.rug || 'woven_paw_rug'} size={160} />
        </div>

        {/* Placed Hanging Fairy Lamps */}
        <div className="decor-object-container" style={{ left: '72%', top: '10px' }}>
          <PixelDecorSprite id={state.roomLayout.lighting || 'fairy_lamps'} size={70} />
        </div>

        {/* Pastry shelf */}
        <div className="decor-object-container" style={{ left: '16%', top: '110px' }}>
          <PixelDecorSprite id={state.roomLayout.shelf || 'pastry_shelf'} size={75} />
        </div>

        {/* SAM'S WANDERING CAT */}
        <div
          className="wandering-cat-wrapper"
          style={{
            left: `${samPos.x}%`,
            top: `${samPos.y}px`,
          }}
          onClick={() => handleCatClick('Sam', true)}
          title="Click Sam's Cat!"
        >
          <div className="cat-nametag">Sam's {samCat?.name || 'Mochi'}</div>
          {clickedFeedback.cat === 'sam' && (
            <div className="cat-click-feedback">{clickedFeedback.text}</div>
          )}
          <PixelCatSprite
            furColor={samCat?.furColor}
            furPattern={samCat?.furPattern}
            eyeColor={samCat?.eyeColor}
            earStyle={samCat?.earStyle}
            tailStyle={samCat?.tailStyle}
            expression={samCat?.expression}
            equipped={samCat?.equipped}
            pose={samPos.pose}
            isBlinking={samPos.isBlinking}
            flip={samPos.flip}
            size={76}
          />
        </div>

        {/* VARNZ'S WANDERING CAT */}
        <div
          className="wandering-cat-wrapper"
          style={{
            left: `${varnzPos.x}%`,
            top: `${varnzPos.y}px`,
          }}
          onClick={() => handleCatClick('Varnz', false)}
          title="Click Varnz's Cat!"
        >
          <div className="cat-nametag">Varnz's {varnzCat?.name || 'Boba'}</div>
          {clickedFeedback.cat === 'varnz' && (
            <div className="cat-click-feedback">{clickedFeedback.text}</div>
          )}
          <PixelCatSprite
            furColor={varnzCat?.furColor}
            furPattern={varnzCat?.furPattern}
            eyeColor={varnzCat?.eyeColor}
            earStyle={varnzCat?.earStyle}
            tailStyle={varnzCat?.tailStyle}
            expression={varnzCat?.expression}
            equipped={varnzCat?.equipped}
            pose={varnzPos.pose}
            isBlinking={varnzPos.isBlinking}
            flip={varnzPos.flip}
            size={76}
          />
        </div>
      </div>

      {/* Quick Summary Strip below the Stage */}
      <div className="cafe-summary-strip">
        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
            <CheckCircle2 size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Today's Tasks</span>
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
            <span className="summary-strip-label">Friendship Space</span>
            <span className="summary-strip-val">Sam &amp; Varnz ♡</span>
          </div>
        </div>

        <div className="summary-strip-card">
          <div className="summary-strip-icon" style={{ background: '#F3E5F5', color: '#7B1FA2' }}>
            <Sparkles size={20} />
          </div>
          <div className="summary-strip-meta">
            <span className="summary-strip-label">Café Level</span>
            <span className="summary-strip-val">Lv. {samCat?.level || 1} Artisan</span>
          </div>
        </div>
      </div>
    </div>
  );
}
