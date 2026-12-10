import React, { useState } from 'react';
import { Copy, Check, Heart, Plus } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

export function SharedSpaceView() {
  const {
    state,
    currentUser,
    partnerUser,
    currentCat,
    partnerCat,
    addSharedChallenge,
    advanceChallenge,
    playSound,
    awardPawPoints,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [cheerSent, setCheerSent] = useState(false);
  const [showNewChallenge, setShowNewChallenge] = useState(false);

  const [chalTitle, setChalTitle] = useState('');
  const [chalDesc, setChalDesc] = useState('');
  const [chalTarget, setChalTarget] = useState(5);
  const [chalReward, setChalReward] = useState(50);

  const copyCode = () => {
    playSound('playPop');
    navigator.clipboard?.writeText(state.space.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendCheer = async () => {
    if (!partnerUser) return;
    playSound('playSuccess');
    setCheerSent(true);
    await awardPawPoints(10, `sent a warm coffee cheer to ${partnerUser.name}! ☕♡`, 'cheer');
    try {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
    } catch (_) {}
    setTimeout(() => setCheerSent(false), 2500);
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    if (!chalTitle.trim()) return;
    await addSharedChallenge({
      title: chalTitle.trim(),
      description: chalDesc.trim(),
      targetCount: chalTarget,
      rewardPoints: chalReward,
    });
    setChalTitle('');
    setChalDesc('');
    setShowNewChallenge(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Shared Space Banner */}
      <div className="shared-hero-card">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>🏡</span>
            <h2 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '20px', color: 'var(--color-espresso-brown)' }}>
              {state.space.name}
            </h2>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Private 2-person sanctuary ({state.members.length} / 2 verified Google members joined).
          </p>
        </div>

        {/* Invite Code Pill */}
        <div className="invite-code-pill">
          <div>
            <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text-muted)' }}>
              SPACE INVITE CODE
            </div>
            <div className="invite-code-text">{state.space.inviteCode || '—'}</div>
          </div>
          <button className="btn-pixel-secondary" onClick={copyCode} style={{ padding: '6px 12px' }}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* The Two Residents & Their Cats */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>👭</span> Café Residents &amp; Companions (2 Seats)
          </div>
          {partnerUser && (
            <button
              className="btn-pixel-primary"
              onClick={sendCheer}
              disabled={cheerSent}
            >
              <Heart size={14} /> {cheerSent ? 'Cheer Sent! ♡' : `Send Cheer to ${partnerUser.name} ☕`}
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {/* Current User Card */}
          <div
            style={{
              background: '#FFF9F5',
              border: '2px solid var(--border-pixel)',
              borderRadius: '14px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              boxShadow: 'var(--shadow-pixel-sm)',
            }}
          >
            <PixelCatSprite
              furColor={currentCat?.furColor}
              furPattern={currentCat?.furPattern}
              eyeColor={currentCat?.eyeColor}
              earStyle={currentCat?.earStyle}
              tailStyle={currentCat?.tailStyle}
              expression={currentCat?.expression}
              equipped={currentCat?.equipped}
              size={64}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '800', fontSize: '15px' }}>{currentUser.name}</span>
                <span className="badge-tag" style={{ background: '#E0A899', color: '#FFF' }}>You</span>
              </div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-espresso-brown)' }}>
                Cat: {currentCat?.name || '—'} (Lv. {currentCat?.level || 1})
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {currentCat?.personality || 'Habit companion'}
              </div>
            </div>
          </div>

          {/* Partner User Card */}
          {partnerUser ? (
            <div
              style={{
                background: '#F5FAF5',
                border: '2px solid var(--border-pixel)',
                borderRadius: '14px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                boxShadow: 'var(--shadow-pixel-sm)',
              }}
            >
              <PixelCatSprite
                furColor={partnerCat?.furColor}
                furPattern={partnerCat?.furPattern}
                eyeColor={partnerCat?.eyeColor}
                earStyle={partnerCat?.earStyle}
                tailStyle={partnerCat?.tailStyle}
                expression={partnerCat?.expression}
                equipped={partnerCat?.equipped}
                size={64}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: '800', fontSize: '15px' }}>{partnerUser.name}</span>
                  <span className="badge-tag" style={{ background: '#8DA885', color: '#FFF' }}>Partner</span>
                </div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-espresso-brown)' }}>
                  Cat: {partnerCat?.name || '—'} (Lv. {partnerCat?.level || 1})
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {partnerCat?.personality || 'Habit companion'}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'var(--color-cream-light)',
                border: '2px dashed var(--border-pixel)',
                borderRadius: '14px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <div style={{ fontWeight: '800', fontSize: '14px', color: 'var(--color-espresso-brown)' }}>
                Seat 2: Waiting for Partner
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Share invite code <strong>{state.space.inviteCode}</strong> with your second verified Google account to join!
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collaborative Challenges & Goals */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🎯</span> Collaborative Challenges &amp; Goals
          </div>
          <button
            className="btn-pixel-primary"
            style={{ fontSize: '11px', padding: '6px 12px' }}
            onClick={() => setShowNewChallenge(!showNewChallenge)}
          >
            <Plus size={13} /> New Challenge
          </button>
        </div>

        {showNewChallenge && (
          <form
            onSubmit={handleCreateChallenge}
            style={{
              background: 'var(--color-cream-light)',
              border: '2px solid var(--border-soft)',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '10px',
              alignItems: 'end',
            }}
          >
            <div className="form-group">
              <label className="form-label">Challenge Title</label>
              <input type="text" className="form-input" value={chalTitle} onChange={(e) => setChalTitle(e.target.value)} placeholder="e.g. 7-Day Reading Streak" required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input type="text" className="form-input" value={chalDesc} onChange={(e) => setChalDesc(e.target.value)} placeholder="Shared goal details" />
            </div>
            <div className="form-group">
              <label className="form-label">Target Steps</label>
              <input type="number" min="1" className="form-input" value={chalTarget} onChange={(e) => setChalTarget(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Reward (🐾)</label>
              <input type="number" min="10" className="form-input" value={chalReward} onChange={(e) => setChalReward(Number(e.target.value))} />
            </div>
            <button type="submit" className="btn-pixel-primary" style={{ height: '42px', justifyContent: 'center' }}>
              Create
            </button>
          </form>
        )}

        <div>
          {state.sharedChallenges.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
              No shared challenges yet. Click <strong>New Challenge</strong> to create your first mutual goal! 🎯
            </div>
          ) : (
            state.sharedChallenges.map((chal) => {
              const pct = Math.min(100, Math.round((chal.currentCount / chal.targetCount) * 100));

              return (
                <div key={chal.id} className="challenge-item-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--color-espresso-brown)' }}>
                        {chal.title}
                      </div>
                      {chal.description && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {chal.description}
                        </div>
                      )}
                    </div>
                    <span className="badge-tag" style={{ background: '#FEF3C7', color: '#B45309' }}>
                      +{chal.rewardPoints} 🐾
                    </span>
                  </div>

                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                      Progress: {chal.currentCount} / {chal.targetCount} ({pct}%)
                    </span>
                    {!chal.isCompleted ? (
                      <button
                        className="btn-pixel-secondary"
                        style={{ fontSize: '11px', padding: '4px 10px' }}
                        onClick={() => advanceChallenge(chal.id)}
                      >
                        + Log Mutual Step
                      </button>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#2E7D32', fontWeight: '800' }}>
                        Goal Completed! 🎉
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Shared Activity Feed */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📢</span> Shared Café Activity Feed
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Real-time feed (Private notes filtered out)
          </span>
        </div>

        <div className="activity-feed-list">
          {state.activityFeed.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '12px 0' }}>
              No shared activity yet. Complete a task or habit to kick things off! 🐾
            </div>
          ) : (
            state.activityFeed.map((act) => (
              <div key={act.id} className="activity-feed-item">
                <span style={{ fontSize: '16px' }}>🐾</span>
                <div style={{ fontSize: '13px' }}>
                  <strong>{act.userName}</strong> {act.text}
                </div>
                <span className="badge-tag" style={{ background: '#FFF3E0', color: '#E65100', marginLeft: '6px' }}>
                  {act.badge}
                </span>
                <span className="activity-time">{act.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
