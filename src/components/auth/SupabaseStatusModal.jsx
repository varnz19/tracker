import React from 'react';
import { X, Server, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SupabaseStatusModal({ isOpen, onClose }) {
  const { backendStatus } = useApp();

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: '620px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <Server size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Render Backend &amp; Google Verification
          </div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="modal-body" style={{ fontSize: '13px', lineHeight: 1.6 }}>
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              border: '2px solid var(--border-pixel)',
              background: backendStatus.connected ? '#E8F5E9' : '#FFF3E0',
              color: backendStatus.connected ? '#2E7D32' : '#B45309',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {backendStatus.connected ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
            <div>
              <div>{backendStatus.connected ? 'Connected to Render Node/Express Backend' : 'Backend Not Connected'}</div>
              <div style={{ fontSize: '11px', fontWeight: '500', opacity: 0.9 }}>
                {backendStatus.message} • Seats used: {backendStatus.registeredUsersCount || 0} / {backendStatus.maxUsers || 2}
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '13px', color: 'var(--color-espresso-brown)', marginBottom: '6px' }}>
              🛡️ Backend &amp; Google Verification Files
            </h4>
            <ul style={{ paddingLeft: '20px', marginTop: '6px', color: 'var(--text-main)' }}>
              <li>
                <code>server/index.js</code>: Express API serving all trackers, habit-synced cats, Paw Points, and built frontend assets.
              </li>
              <li>
                <code>server/auth.js</code>: Verifies Google ID tokens via Google’s <code>tokeninfo</code> endpoint and strictly enforces the 2-account limit.
              </li>
              <li>
                <code>server/db.js</code>: Persistent SQLite storage (configurable via <code>DB_PATH</code> for a Render Persistent Disk).
              </li>
              <li>
                <code>render.yaml</code>: Ready-to-deploy Render Web Service Blueprint.
              </li>
            </ul>
          </div>

          <div style={{ background: 'var(--color-cream-light)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-soft)' }}>
            <h5 style={{ fontWeight: '700', color: 'var(--color-espresso-brown)', marginBottom: '4px' }}>
              Deploying on Render:
            </h5>
            <ol style={{ paddingLeft: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <li>Push this repo to GitHub and create a new <strong>Blueprint</strong> or <strong>Web Service</strong> on <a href="https://render.com" target="_blank" rel="noreferrer" style={{ color: 'var(--color-strawberry-pink)' }}>render.com</a> (uses <code>npm install &amp;&amp; npm run build</code> and <code>npm start</code>).</li>
              <li>Create a Google OAuth Web Client ID in Google Cloud Console and add your Render URL to Authorized JavaScript Origins.</li>
              <li>In Render Environment Variables, set <code>GOOGLE_CLIENT_ID</code>, <code>VITE_GOOGLE_CLIENT_ID</code>, <code>ALLOWED_GOOGLE_EMAILS</code> (your 2 Gmail addresses), and <code>ALLOW_DEMO_MODE=false</code>.</li>
            </ol>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-pixel-primary" onClick={onClose}>
            Got it! ♡
          </button>
        </div>
      </div>
    </div>
  );
}
