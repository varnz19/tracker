import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee, BookOpen, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';

export function StudyTimer() {
  const { playSound, awardPawPoints } = useApp();

  const [subject, setSubject] = useState('Algorithms & Computer Science');
  const [mode, setMode] = useState('study'); // study (25m) | break (5m)
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(2);
  const [history, setHistory] = useState([
    { id: 1, subject: 'Algorithms & Computer Science', duration: '25m', time: '11:30 AM' },
    { id: 2, subject: 'UI/UX Design Systems', duration: '25m', time: '01:15 PM' },
  ]);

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
        awardPawPoints(25, `completed 25m Pomodoro study session on ${subject}`);
        setSessionsCompleted((s) => s + 1);
        setHistory((h) => [
          {
            id: Date.now(),
            subject,
            duration: '25m',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...h,
        ]);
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
  }, [isRunning, timeLeft, mode, subject]);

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

  const subjectsList = [
    'Algorithms & Computer Science',
    'UI/UX Design Systems',
    'Literature & Creative Writing',
    'Language & Vocab Practice',
    'General Work & Focus',
  ];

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
          <div style={{ marginBottom: '12px' }}>
            <label className="form-label" style={{ marginBottom: '6px', display: 'block' }}>
              Current Focus Subject:
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="form-select"
              style={{ maxWidth: '300px' }}
            >
              {subjectsList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Steaming Coffee / Study Icon */}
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
            🐾 Completing a focus session earns you <strong>+25 Paw Points</strong>!
          </div>
        </div>
      </div>

      {/* Focus Stats & History Log */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📜</span> Study Log
          </div>
          <span className="badge-tag shared">{sessionsCompleted * 25} Mins</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {history.map((item) => (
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
                  {item.time} • Completed
                </div>
              </div>
              <span className="badge-tag" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
                +{item.duration}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
