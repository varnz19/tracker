import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';

export function StudyTimer() {
  const { state, currentUser, logStudySession, playSound } = useApp();

  const [subject, setSubject] = useState('Deep Focus');
  const [customSubject, setCustomSubject] = useState('');
  const [mode, setMode] = useState('study'); // study (25m) | break (5m)
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const activeSubject = customSubject.trim() || subject;
  const mySessions = state.studySessions.filter((s) => s.userId === currentUser.id);
  const totalMinutes = mySessions.reduce((sum, s) => sum + (s.durationMinutes || 25), 0);

  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      playSound('playBell');
      if (mode === 'study') {
        logStudySession({ subject: activeSubject, durationMinutes: 25 });
        try {
          confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
        } catch (_) {}
        setMode('break');
        setTimeLeft(5 * 60);
      } else {
        setMode('study');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode, activeSubject, logStudySession, playSound]);

  const toggleStart = () => {
    playSound('playPop');
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    playSound('playPop');
    setIsRunning(false);
    setTimeLeft(mode === 'study' ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode) => {
    playSound('playPop');
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(newMode === 'study' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const savedSubjects = Array.from(
    new Set([
      'Deep Focus',
      'Reading & Notes',
      'Coding & Projects',
      'Language Practice',
      ...mySessions.map((s) => s.subject),
    ])
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 340px', gap: '24px' }}>
      {/* Pomodoro Timer Box */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>⏱️</span> Pixel Study Pomodoro
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`btn-pixel-${mode === 'study' ? 'primary' : 'secondary'}`}
              style={{ fontSize: '11px', padding: '4px 10px' }}
              onClick={() => switchMode('study')}
            >
              📖 Focus (25m)
            </button>
            <button
              className={`btn-pixel-${mode === 'break' ? 'primary' : 'secondary'}`}
              style={{ fontSize: '11px', padding: '4px 10px' }}
              onClick={() => switchMode('break')}
            >
              ☕ Break (5m)
            </button>
          </div>
        </div>

        <div className="pomodoro-box">
          <div style={{ marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <label className="form-label">Focus Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="form-select"
              style={{ maxWidth: '300px' }}
            >
              {savedSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              className="form-input"
              style={{ maxWidth: '300px', fontSize: '12px' }}
              placeholder="Or type custom subject..."
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
            />
          </div>

          <div style={{ fontSize: '42px', margin: '8px 0' }}>
            {mode === 'study' ? '📚' : '☕'}
          </div>

          <div className="timer-clock-display">
            {formatTime(timeLeft)}
          </div>

          <div className="timer-controls-row">
            <button className="btn-pixel-primary" onClick={toggleStart}>
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button className="btn-pixel-secondary" onClick={resetTimer}>
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>

          <div style={{ marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
            🐾 Completing a focus session logs to your Insights and earns <strong>+25 Paw Points</strong>!
          </div>
        </div>
      </div>

      {/* Focus Stats & History Log */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📜</span> Study Log
          </div>
          <span className="badge-tag shared">{totalMinutes} Mins</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {mySessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', fontSize: '12px', color: 'var(--text-muted)' }}>
              No study sessions logged yet. Finish a 25-minute focus block to record your first session! 📚
            </div>
          ) : (
            mySessions.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'var(--color-cream-light)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: '700', fontSize: '12px', color: 'var(--color-espresso-brown)' }}>
                    {item.subject}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {new Date(item.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Completed
                  </div>
                </div>
                <span className="badge-tag" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
                  +{item.durationMinutes}m
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
