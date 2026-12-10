import React, { useState } from 'react';
import { Star, Plus, Check, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function PersonalLifeTracker() {
  const {
    state,
    addBook,
    toggleBookFinished,
    deleteBook,
    addBucketItem,
    toggleBucketItem,
    deleteBucketItem,
    addCountdown,
    deleteCountdown,
  } = useApp();

  const [cdTitle, setCdTitle] = useState('');
  const [cdDate, setCdDate] = useState('');

  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookRating, setBookRating] = useState(5);

  const [bucketText, setBucketText] = useState('');

  const computeDaysLeft = (targetDateStr) => {
    if (!targetDateStr) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${targetDateStr}T00:00:00`);
    const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleAddCountdown = async (e) => {
    e.preventDefault();
    if (!cdTitle.trim() || !cdDate) return;
    await addCountdown({ title: cdTitle.trim(), date: cdDate });
    setCdTitle('');
    setCdDate('');
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    await addBook({
      title: bookTitle.trim(),
      author: bookAuthor.trim() || 'Unknown',
      rating: Number(bookRating) || 5,
      finished: false,
    });
    setBookTitle('');
    setBookAuthor('');
  };

  const handleAddBucket = async (e) => {
    e.preventDefault();
    if (!bucketText.trim()) return;
    await addBucketItem(bucketText.trim());
    setBucketText('');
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

        <form onSubmit={handleAddCountdown} style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 150px' }}
            placeholder="Event name..."
            value={cdTitle}
            onChange={(e) => setCdTitle(e.target.value)}
            required
          />
          <input
            type="date"
            className="form-input"
            style={{ width: '140px' }}
            value={cdDate}
            onChange={(e) => setCdDate(e.target.value)}
            required
          />
          <button type="submit" className="btn-pixel-primary" style={{ padding: '8px 12px' }}>
            <Plus size={14} />
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {state.countdowns.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '16px' }}>
              No countdowns added yet. Add a birthday, trip, or milestone above! 🎉
            </div>
          ) : (
            state.countdowns.map((c) => {
              const daysLeft = computeDaysLeft(c.date);
              return (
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '13px', color: 'var(--color-strawberry-pink)' }}>
                      {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? 'Today!' : `${Math.abs(daysLeft)}d ago`}
                    </span>
                    <button onClick={() => deleteCountdown(c.id)} style={{ color: '#D90429', opacity: 0.6 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Cozy Book & Reading Tracker */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📚</span> Reading List
          </div>
          <span className="badge-tag shared">{state.books.filter((b) => b.finished).length} Read</span>
        </div>

        <form onSubmit={handleAddBook} style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 130px' }}
            placeholder="Book title..."
            value={bookTitle}
            onChange={(e) => setBookTitle(e.target.value)}
            required
          />
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 100px' }}
            placeholder="Author"
            value={bookAuthor}
            onChange={(e) => setBookAuthor(e.target.value)}
          />
          <select
            className="form-select"
            style={{ width: '74px' }}
            value={bookRating}
            onChange={(e) => setBookRating(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>{r}★</option>
            ))}
          </select>
          <button type="submit" className="btn-pixel-primary" style={{ padding: '8px 12px' }}>
            <Plus size={14} />
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {state.books.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '16px' }}>
              No books tracked yet. Add what you’re reading! 📚
            </div>
          ) : (
            state.books.map((b) => (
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
                <div onClick={() => toggleBookFinished(b.id)} style={{ cursor: 'pointer', flex: 1 }}>
                  <div style={{ fontWeight: '700', fontSize: '13px', textDecoration: b.finished ? 'line-through' : 'none', color: b.finished ? 'var(--text-muted)' : 'var(--text-main)' }}>
                    {b.finished ? '✓ ' : ''}{b.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>by {b.author}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '2px', color: '#F4A261' }}>
                    {Array.from({ length: b.rating }).map((_, i) => (
                      <Star key={i} size={13} fill="#F4A261" />
                    ))}
                  </div>
                  <button onClick={() => deleteBook(b.id)} style={{ color: '#D90429', opacity: 0.6 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Shared Bucket List */}
      <div className="pixel-card" style={{ gridColumn: '1 / -1' }}>
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>✨</span> Shared Bucket List &amp; Memory Capsule
          </div>
          <span className="badge-tag shared">
            {state.bucketList.filter((b) => b.done).length} / {state.bucketList.length} Dreamed
          </span>
        </div>

        <form onSubmit={handleAddBucket} style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Add a shared goal or dream (+20 🐾 when completed)..."
            value={bucketText}
            onChange={(e) => setBucketText(e.target.value)}
            required
          />
          <button type="submit" className="btn-pixel-primary">
            <Plus size={14} /> Add Dream
          </button>
        </form>

        {state.bucketList.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '16px' }}>
            No bucket list dreams yet. Add your first shared dream above! ✨
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {state.bucketList.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '12px 14px',
                  background: item.done ? 'var(--color-cream-light)' : '#FFF',
                  border: '2px solid var(--border-pixel)',
                  borderRadius: '12px',
                  boxShadow: 'var(--shadow-pixel-sm)',
                }}
              >
                <div
                  onClick={() => toggleBucketItem(item.id)}
                  style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}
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
                <button onClick={() => deleteBucketItem(item.id)} style={{ color: '#D90429', opacity: 0.6 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
