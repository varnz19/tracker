import React, { useState } from 'react';
import { BookOpen, Star, Plus, Check, Heart, Film, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function PersonalLifeTracker() {
  const { playSound, awardPawPoints } = useApp();

  const [books, setBooks] = useState([
    { id: 1, title: 'Before the Coffee Gets Cold', author: 'Toshikazu Kawaguchi', rating: 5, finished: true },
    { id: 2, title: 'Days at the Morisaki Bookshop', author: 'Satoshi Yagisawa', rating: 4, finished: true },
    { id: 3, title: 'The Cat Who Saved Books', author: 'Sosuke Natsukawa', rating: 5, finished: false },
  ]);

  const [bucketList, setBucketList] = useState([
    { id: 1, text: 'Bake strawberry matcha macarons together in the café', done: true },
    { id: 2, text: 'Collect all 6 cute berets and hats for our pixel cats', done: false },
    { id: 3, text: 'Have an all-night cozy Ghibli movie marathon', done: true },
    { id: 4, text: 'Reach a 30-day mutual check-in friendship streak', done: false },
  ]);

  const [countdowns, setCountdowns] = useState([
    { id: 1, title: "Sam's Birthday Party 🎂", date: '2026-11-15', daysLeft: 36 },
    { id: 2, title: "Café Winter Snow Festival ❄️", date: '2026-12-01', daysLeft: 52 },
  ]);

  const toggleBucket = (id) => {
    playSound('playSuccess');
    setBucketList((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.done;
          if (next) awardPawPoints(20, `completed bucket list dream "${item.text}"`);
          return { ...item, done: next };
        }
        return item;
      })
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      {/* Event Countdowns */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🎉</span> Milestones &amp; Countdowns
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {countdowns.map((c) => (
            <div
              key={c.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                background: 'var(--color-cream-light)',
                borderRadius: '10px',
                border: '2px solid var(--border-soft)',
              }}
            >
              <div>
                <div style={{ fontWeight: '700', fontSize: '13px' }}>{c.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.date}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '13px', color: 'var(--color-strawberry-pink)' }}>
                {c.daysLeft} Days Left!
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cozy Book & Reading Tracker */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📚</span> Books Read This Year
          </div>
          <span className="badge-tag shared">{books.filter((b) => b.finished).length} Read</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {books.map((b) => (
            <div
              key={b.id}
              style={{
                padding: '10px 14px',
                background: '#FFF',
                border: '1px solid var(--border-soft)',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: '700', fontSize: '13px' }}>{b.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>by {b.author}</div>
              </div>
              <div style={{ display: 'flex', gap: '2px', color: '#F4A261' }}>
                {Array.from({ length: b.rating }).map((_, i) => (
                  <Star key={i} size={14} fill="#F4A261" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Friendship Bucket List */}
      <div className="pixel-card" style={{ gridColumn: '1 / -1' }}>
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>✨</span> Friendship Bucket List &amp; Memory Capsule
          </div>
          <span className="badge-tag shared">
            {bucketList.filter((b) => b.done).length} / {bucketList.length} Dreamed
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          {bucketList.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleBucket(item.id)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                background: item.done ? 'var(--color-cream-light)' : '#FFF',
                border: '2px solid var(--border-pixel)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-pixel-sm)',
                transition: 'all 0.15s ease',
              }}
            >
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '6px',
                  border: '2px solid var(--border-pixel)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: item.done ? 'var(--color-sage-green)' : '#FFF',
                  color: '#FFF',
                  flexShrink: 0,
                }}
              >
                {item.done && <Check size={14} strokeWidth={3} />}
              </div>
              <span style={{ fontSize: '13px', fontWeight: '600', textDecoration: item.done ? 'line-through' : 'none', color: item.done ? 'var(--text-muted)' : 'var(--text-main)' }}>
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
