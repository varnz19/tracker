import React, { useState } from 'react';
import { Users, Copy, Check, Heart, Sparkles, Send, Flame, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

export function SharedSpaceView() {
  const {
    state,
    currentUser,
    peerUser,
    advanceChallenge,
    playSound,
    awardPawPoints,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [cheerSent, setCheerSent] = useState(false);

  const copyCode = () => {
    playSound('playPop');
    navigator.clipboard?.writeText(state.space.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendCheer = () => {
    playSound('playSuccess');
    setCheerSent(true);
    awardPawPoints(10, `sent a warm coffee cheer to ${peerUser.name}! ☕♡`);
    try {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
    } catch (_) {}
    setTimeout(() => setCheerSent(false), 2500);
  };

  const samCat = state.cats['sam-user-id'];
  const varnzCat = state.cats['varnz-user-id'];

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
            Private co-living sanctuary for Sam and Varnz.
          </p>
        </div>

        {/* Invite Code Pill */}
        <div className="invite-code-pill">
          <div>
            <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text-muted)' }}>
              SHAREABLE INVITE CODE
            </div>
            <div className="invite-code-text">{state.space.inviteCode}</div>
          </div>
          <button className="btn-pixel-secondary" onClick={copyCode} style={{ padding: '6px 12px' }}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* The Two Friends & Their Cats Card */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>👭</span> Café Residents &amp; Companions
          </div>
          <button
            className="btn-pixel-primary"
            onClick={sendCheer}
            disabled={cheerSent}
          >
            <Heart size={14} /> {cheerSent ? 'Cheer Sent! ♡' : `Send Cheer to ${peerUser.name} ☕`}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {/* Sam's Resident Card */}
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
              furColor={samCat?.furColor}
              furPattern={samCat?.furPattern}
              eyeColor={samCat?.eyeColor}
              earStyle={samCat?.earStyle}
              tailStyle={samCat?.tailStyle}
              expression={samCat?.expression}
              equipped={samCat?.equipped}
              size={64}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '800', fontSize: '15px' }}>Sam</span>
                <span className="badge-tag" style={{ background: '#E0A899', color: '#FFF' }}>Owner</span>
              </div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-espresso-brown)' }}>
                Cat: {samCat?.name} (Lv. {samCat?.level})
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                "{samCat?.personality}"
              </div>
            </div>
          </div>

          {/* Varnz's Resident Card */}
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
              furColor={varnzCat?.furColor}
              furPattern={varnzCat?.furPattern}
              eyeColor={varnzCat?.eyeColor}
              earStyle={varnzCat?.earStyle}
              tailStyle={varnzCat?.tailStyle}
              expression={varnzCat?.expression}
              equipped={varnzCat?.equipped}
              size={64}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '800', fontSize: '15px' }}>Varnz</span>
                <span className="badge-tag" style={{ background: '#8DA885', color: '#FFF' }}>Bestie</span>
              </div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-espresso-brown)' }}>
                Cat: {varnzCat?.name} (Lv. {varnzCat?.level})
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                "{varnzCat?.personality}"
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collaborative Challenges & Goals */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🎯</span> Collaborative Challenges &amp; Goals
          </div>
          <span className="badge-tag shared">Earn up to 100 🐾 together</span>
        </div>

        <div>
          {state.sharedChallenges.map((chal) => {
            const pct = Math.min(100, Math.round((chal.currentCount / chal.targetCount) * 100));

            return (
              <div key={chal.id} className="challenge-item-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--color-espresso-brown)' }}>
                      {chal.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {chal.description}
                    </div>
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
          })}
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
          {state.activityFeed.map((act) => (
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
          ))}
        </div>
      </div>
    </div>
  );
}
