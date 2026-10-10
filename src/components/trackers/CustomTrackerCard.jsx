import React, { useState } from 'react';
import { Check, Plus, Star, Clock, DollarSign, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function CustomTrackerCard({ tracker }) {
  const { state, logTrackerEntry, playSound } = useApp();

  const [inputVal, setInputVal] = useState('');
  const [notes, setNotes] = useState('');

  // Find entries for this tracker
  const entries = state.trackerEntries.filter((e) => e.trackerId === tracker.id);
  const latestEntry = entries[0];

  const handleLog = (valOverride = null) => {
    let payload = {};
    if (tracker.trackingType === 'checkbox') {
      payload = { valueBoolean: valOverride !== null ? valOverride : true };
    } else if (tracker.trackingType === 'number' || tracker.trackingType === 'duration' || tracker.trackingType === 'amount') {
      payload = { valueNumber: parseFloat(inputVal) || 0 };
    } else if (tracker.trackingType === 'rating') {
      payload = { valueNumber: valOverride || 5 };
    } else {
      payload = { valueText: inputVal };
    }

    logTrackerEntry(tracker.id, { ...payload, notes });
    setInputVal('');
    setNotes('');
  };

  return (
    <div className="pixel-card">
      <div className="pixel-card-header">
        <div className="pixel-card-title">
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: tracker.color || 'var(--color-strawberry-pink)',
            }}
          />
          <span>{tracker.name}</span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className={`badge-tag ${tracker.visibility}`}>
            {tracker.visibility}
          </span>
          <span className="badge-tag" style={{ background: 'var(--color-oat-beige)' }}>
            {tracker.trackingType}
          </span>
        </div>
      </div>

      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Target: <strong>{tracker.targetValue} {tracker.unit}</strong> ({tracker.frequency})
      </div>

      {/* Input controls customized by trackingType */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '14px' }}>
        {tracker.trackingType === 'checkbox' && (
          <button
            className={`btn-pixel-${latestEntry?.valueBoolean ? 'primary' : 'secondary'}`}
            onClick={() => handleLog(!latestEntry?.valueBoolean)}
          >
            <Check size={14} /> {latestEntry?.valueBoolean ? 'Completed for Today! ✓' : 'Mark Completed'}
          </button>
        )}

        {(tracker.trackingType === 'number' || tracker.trackingType === 'duration' || tracker.trackingType === 'amount') && (
          <>
            <input
              type="number"
              className="form-input"
              style={{ width: '120px' }}
              placeholder={tracker.targetValue?.toString()}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <span style={{ fontSize: '13px', fontWeight: '700' }}>{tracker.unit}</span>
            <button className="btn-pixel-primary" onClick={() => handleLog()}>
              Log Entry
            </button>
          </>
        )}

        {tracker.trackingType === 'rating' && (
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => handleLog(star)}
                style={{ fontSize: '18px', color: '#F4A261' }}
                title={`Rate ${star} Stars`}
              >
                ★
              </button>
            ))}
          </div>
        )}

        {tracker.trackingType === 'text' && (
          <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Record notes..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <button className="btn-pixel-primary" onClick={() => handleLog()}>
              Record
            </button>
          </div>
        )}
      </div>

      {/* History snippet */}
      {entries.length > 0 && (
        <div style={{ borderTop: '1px dashed var(--border-soft)', paddingTop: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Latest Log ({entries[0].date}):
          </div>
          <div style={{ fontSize: '12px' }}>
            {entries[0].valueNumber !== undefined && `${entries[0].valueNumber} ${tracker.unit}`}
            {entries[0].valueBoolean !== undefined && (entries[0].valueBoolean ? '✓ Done' : 'Incomplete')}
            {entries[0].valueText && `"${entries[0].valueText}"`}
            {entries[0].notes && ` — ${entries[0].notes}`}
          </div>
        </div>
      )}
    </div>
  );
}
