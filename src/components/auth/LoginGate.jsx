import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, Lock, Sparkles, UserCheck } from 'lucide-react';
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
        width: 340,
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
      <div className="pixel-card" style={{ maxWidth: '420px', width: '100%', padding: '32px 28px' }}>
        {/* Clean Hero */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '12px' }}>
            <PixelCatSprite
              furColor="#B5C99A"
              furPattern="tabby"
              eyeColor="#8DA885"
              earStyle="folded"
              tailStyle="fluffy"
              expression="happy"
              equipped={{ clothing: 'cafe_apron', headwear: 'strawberry_beret', accessory: 'bell_collar' }}
              size={64}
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
              size={64}
            />
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-pixel-heading)',
              fontSize: '26px',
              color: 'var(--color-espresso-brown)',
              fontWeight: '800',
              letterSpacing: '-0.02em',
            }}
          >
            Pixel Café ♡
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            A cozy two-person habit sanctuary.
          </p>
        </div>

        {/* Auth Error Alert */}
        {authError && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              border: '2px solid #D90429',
              background: '#FCE7E7',
              color: '#9B1C1C',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{authError}</span>
          </div>
        )}

        {/* Primary Sign-In Action */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {GOOGLE_CLIENT_ID && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div ref={googleBtnRef} />
            </div>
          )}

          {backendStatus.demoMode && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-pixel-primary"
                  disabled={!backendStatus.connected || signingInSeat !== null}
                  onClick={() => handleDemoLogin(1)}
                  style={{ justifyContent: 'center', padding: '12px 10px', flexDirection: 'column', gap: '2px' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                    <UserCheck size={14} /> {signingInSeat === 1 ? 'Entering...' : 'Seat 1'}
                  </span>
                  <span style={{ fontSize: '10px', opacity: 0.9, fontWeight: '500' }}>
                    {seat1.open ? 'Get Started' : seat1.name}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn-pixel-secondary"
                  disabled={!backendStatus.connected || signingInSeat !== null}
                  onClick={() => handleDemoLogin(2)}
                  style={{ justifyContent: 'center', padding: '12px 10px', flexDirection: 'column', gap: '2px' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                    <UserCheck size={14} /> {signingInSeat === 2 ? 'Entering...' : 'Seat 2'}
                  </span>
                  <span style={{ fontSize: '10px', opacity: 0.85, fontWeight: '500' }}>
                    {seat2.open ? 'Get Started' : seat2.name}
                  </span>
                </button>
              </div>
              <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
                <Sparkles size={11} style={{ verticalAlign: 'middle', marginRight: '4px', color: 'var(--color-strawberry-pink)' }} />
                2-seat demo mode • Starts fresh with your own habits
              </p>
            </>
          )}
        </div>

        {/* Quiet Footer */}
        <div
          style={{
            marginTop: '22px',
            paddingTop: '14px',
            borderTop: '1px dashed var(--border-soft)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: backendStatus.connected ? '#2E7D32' : '#D97706',
              }}
            />
            <Lock size={11} />
            {backendStatus.registeredUsersCount || 0}/2 Seats
          </span>

          <button
            type="button"
            onClick={onOpenSupabaseModal}
            style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textDecoration: 'underline' }}
          >
            Backend &amp; Google Setup
          </button>
        </div>
      </div>
    </div>
  );
}
