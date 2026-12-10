import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, AlertCircle, Server, Lock, Sparkles, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelCatSprite } from '../../lib/catSprites';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function LoginGate({ onOpenSupabaseModal }) {
  const {
    authError,
    backendStatus,
    signInWithGoogleToken,
    signInDemoSeat,
    playSound,
  } = useApp();

  const [signingInSeat, setSigningInSeat] = useState(null);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtnRef.current) return undefined;

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (response?.credential) {
            await signInWithGoogleToken(response.credential);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return undefined;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    document.head.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [signInWithGoogleToken]);

  const handleDemoLogin = async (seat) => {
    playSound('playPop');
    setSigningInSeat(seat);
    await signInDemoSeat(seat);
    setSigningInSeat(null);
  };

  const seat1 = backendStatus.seats?.[0] || { seat: 1, open: true };
  const seat2 = backendStatus.seats?.[1] || { seat: 2, open: true };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'radial-gradient(circle at 20% 20%, #FFFDF9 0%, var(--color-cream-base) 90%)',
      }}
    >
      <div className="pixel-card" style={{ maxWidth: '540px', width: '100%', padding: '28px' }}>
        {/* Header & Pixel Cat Welcome */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '10px' }}>
            <PixelCatSprite
              furColor="#B5C99A"
              furPattern="tabby"
              eyeColor="#8DA885"
              earStyle="folded"
              tailStyle="fluffy"
              expression="happy"
              equipped={{ clothing: 'cafe_apron', headwear: 'strawberry_beret', accessory: 'bell_collar' }}
              size={72}
            />
            <PixelCatSprite
              furColor="#CDB4DB"
              furPattern="spots"
              eyeColor="#9D4EDD"
              earStyle="round"
              tailStyle="star"
              expression="playful"
              equipped={{ clothing: 'cozy_knit_sweater', headwear: 'frog_beanie', accessory: 'heart_glasses' }}
              flip={true}
              size={72}
            />
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-pixel-heading)',
              fontSize: '24px',
              color: 'var(--color-espresso-brown)',
              fontWeight: '800',
            }}
          >
            Pixel Café Sanctuary ♡
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Private 2-login life tracker &amp; habit-powered pixel cat café
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '10px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'var(--color-cream-light)',
              border: '2px solid var(--border-pixel)',
              fontSize: '11px',
              fontWeight: '700',
              color: 'var(--color-espresso-brown)',
            }}
          >
            <Lock size={12} />
            <span>Strictly 2 Accounts • {backendStatus.registeredUsersCount || 0} / 2 Seats Active</span>
          </div>
        </div>

        {/* Auth Error Alert */}
        {authError && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              border: '2px solid #D90429',
              background: '#FCE7E7',
              color: '#9B1C1C',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>{authError}</div>
          </div>
        )}

        {/* Render Backend Status */}
        <div
          style={{
            background: backendStatus.connected ? '#E8F5E9' : '#FFF3E0',
            border: '2px solid var(--border-pixel)',
            borderRadius: '12px',
            padding: '10px 14px',
            fontSize: '12px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', color: backendStatus.connected ? '#2E7D32' : '#B45309' }}>
            <Server size={15} />
            <span>{backendStatus.connected ? 'Render Express Backend Online' : 'Backend Starting / Unreachable'}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSupabaseModal}
            style={{ fontSize: '11px', fontWeight: '700', textDecoration: 'underline', color: 'var(--color-espresso-brown)' }}
          >
            Render &amp; Google Setup
          </button>
        </div>

        {/* Google Verification Section */}
        <div
          style={{
            background: 'var(--color-cream-light)',
            border: '2px solid var(--border-soft)',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontWeight: '800', fontSize: '13px', color: 'var(--color-espresso-brown)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <ShieldCheck size={16} color="#2E7D32" />
            <span>Google Account Verification (2-User Allowlist)</span>
          </div>

          {GOOGLE_CLIENT_ID ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
              <div ref={googleBtnRef} />
            </div>
          ) : (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Google OAuth verification is wired on <code>/api/auth/google</code>. Set <code>VITE_GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_ID</code>, and <code>ALLOWED_GOOGLE_EMAILS</code> on Render to switch from demo mode to live Google Sign-In.
            </div>
          )}
        </div>

        {/* 2-Seat Demo Access (Enabled locally / when ALLOW_DEMO_MODE !== 'false') */}
        {backendStatus.demoMode && (
          <div
            style={{
              background: '#FFF',
              border: '2px solid var(--border-pixel)',
              borderRadius: '14px',
              padding: '16px',
              boxShadow: 'var(--shadow-pixel-sm)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '14px', color: 'var(--color-espresso-brown)', fontWeight: '800' }}>
                <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: '5px', color: 'var(--color-strawberry-pink)' }} />
                2-Seat Live Demo Access
              </span>
              <span className="badge-tag shared" style={{ fontSize: '10px' }}>Max 2 Logins</span>
            </div>

            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Starts with zero hardcoded data — each seat sets its own initial goal, starter habit, and habit-matched cat, persisted in the backend SQLite database.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className="btn-pixel-primary"
                disabled={!backendStatus.connected || signingInSeat !== null}
                onClick={() => handleDemoLogin(1)}
                style={{ justifyContent: 'center', padding: '10px 12px', flexDirection: 'column', gap: '2px' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                  <UserCheck size={14} /> {signingInSeat === 1 ? 'Entering...' : 'Demo Seat 1'}
                </span>
                <span style={{ fontSize: '10px', opacity: 0.9, fontWeight: '600' }}>
                  {seat1.open ? 'Fresh Seat (Onboarding)' : `Resume: ${seat1.name}`}
                </span>
              </button>

              <button
                type="button"
                className="btn-pixel-secondary"
                disabled={!backendStatus.connected || signingInSeat !== null}
                onClick={() => handleDemoLogin(2)}
                style={{ justifyContent: 'center', padding: '10px 12px', flexDirection: 'column', gap: '2px' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                  <UserCheck size={14} /> {signingInSeat === 2 ? 'Entering...' : 'Demo Seat 2'}
                </span>
                <span style={{ fontSize: '10px', opacity: 0.85, fontWeight: '600' }}>
                  {seat2.open ? 'Fresh Seat (Onboarding)' : `Resume: ${seat2.name}`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
