import React from 'react';
import { X, Database, CheckCircle2, AlertTriangle, ShieldCheck, FileCode } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SupabaseStatusModal({ isOpen, onClose }) {
  const { supabaseStatus } = useApp();

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <Database size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Supabase PostgreSQL &amp; RLS Architecture
          </div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="modal-body" style={{ fontSize: '13px', lineHeight: 1.6 }}>
          {/* Status Alert */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              border: '2px solid var(--border-pixel)',
              background: supabaseStatus.connected ? '#E8F5E9' : '#FFF3E0',
              color: supabaseStatus.connected ? '#2E7D32' : '#B45309',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {supabaseStatus.connected ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
            <div>
              <div>{supabaseStatus.connected ? 'Connected to Supabase PostgreSQL' : 'Local Standalone Mode Active'}</div>
              <div style={{ fontSize: '11px', fontWeight: '500', opacity: 0.9 }}>
                {supabaseStatus.message}
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '13px', color: 'var(--color-espresso-brown)', marginBottom: '6px' }}>
              🛡️ Database Deliverables &amp; RLS Policies Included
            </h4>
            <p style={{ color: 'var(--text-muted)' }}>
              This repository contains full production-grade database files:
            </p>
            <ul style={{ paddingLeft: '20px', marginTop: '6px', color: 'var(--text-main)' }}>
              <li>
                <code>supabase/migrations/01_initial_schema.sql</code>: 15 tables, foreign keys, indexes, and Row Level Security (RLS) policies.
              </li>
              <li>
                <code>supabase/seed.sql</code>: Initial catalog items for outfits, hats, and café decor.
              </li>
              <li>
                <strong>Security functions:</strong> <code>award_paw_points()</code> and <code>purchase_shop_item()</code> prevent client-side manipulation.
              </li>
              <li>
                <strong>Strict Privacy:</strong> Private trackers, wellness logs, and journals are strictly restricted to the owning user ID.
              </li>
            </ul>
          </div>

          <div style={{ background: 'var(--color-cream-light)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-soft)' }}>
            <h5 style={{ fontWeight: '700', color: 'var(--color-espresso-brown)', marginBottom: '4px' }}>
              How to connect your live Supabase project:
            </h5>
            <ol style={{ paddingLeft: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <li>Create a free Supabase project at <a href="https://supabase.com" target="_blank" rel="noreferrer" style={{ color: 'var(--color-strawberry-pink)' }}>supabase.com</a>.</li>
              <li>Run the SQL in <code>supabase/migrations/01_initial_schema.sql</code> and <code>seed.sql</code> in the SQL Editor.</li>
              <li>Create a <code>.env</code> file based on <code>.env.example</code> with your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</li>
              <li>Restart Vite (<code>npm run dev</code>). The app will automatically sync!</li>
            </ol>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-pixel-primary" onClick={onClose}>
            Got it, thanks! ♡
          </button>
        </div>
      </div>
    </div>
  );
}
