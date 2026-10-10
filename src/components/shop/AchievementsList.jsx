import React from 'react';
import {
  Coffee,
  Flame,
  Sparkles,
  GraduationCap,
  Droplet,
  Home,
  HeartHandshake,
  PiggyBank,
  Check,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ACHIEVEMENTS } from '../../lib/constants';

export function AchievementsList() {
  const { state } = useApp();

  const iconMap = {
    Coffee,
    Flame,
    Sparkles,
    GraduationCap,
    Droplet,
    Home,
    HeartHandshake,
    PiggyBank,
  };

  return (
    <div className="achievements-grid">
      {ACHIEVEMENTS.map((ach) => {
        const isUnlocked = state.achievements.includes(ach.key);
        const IconComponent = iconMap[ach.icon] || Sparkles;

        return (
          <div
            key={ach.key}
            className={`achievement-card ${isUnlocked ? '' : 'locked'}`}
          >
            <div className="achievement-icon-box">
              <IconComponent size={22} />
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '700', fontSize: '13px', color: 'var(--color-espresso-brown)' }}>
                  {ach.title}
                </span>
                {isUnlocked ? (
                  <span className="badge-tag" style={{ background: '#E8F5E9', color: '#2E7D32', fontSize: '9px' }}>
                    <Check size={10} /> Unlocked
                  </span>
                ) : (
                  <span className="badge-tag" style={{ background: '#F5F5F5', color: '#757575', fontSize: '9px' }}>
                    <Lock size={10} /> Locked
                  </span>
                )}
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {ach.description}
              </div>

              <div style={{ fontSize: '10px', color: 'var(--color-amber-gold)', fontWeight: '700', marginTop: '4px' }}>
                Reward: +{ach.rewardPaws} 🐾
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
