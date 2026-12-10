import React, { useState } from 'react';
import {
  CheckSquare,
  BookOpen,
  Heart,
  DollarSign,
  Sparkles,
  Plus,
  Compass,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductivityTracker } from './ProductivityTracker';
import { StudyTimer } from './StudyTimer';
import { HealthTracker } from './HealthTracker';
import { CalorieCounter } from './CalorieCounter';
import { FinanceTracker } from './FinanceTracker';
import { PersonalLifeTracker } from './PersonalLifeTracker';
import { CustomTrackerCard } from './CustomTrackerCard';
import { CustomTrackerBuilder } from './CustomTrackerBuilder';

export function MyTrackersView({ onOpenQuickAdd }) {
  const { state, playSound } = useApp();
  const [subTab, setSubTab] = useState('productivity');
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  const subTabs = [
    { id: 'productivity', label: 'Productivity & Habits', icon: CheckSquare },
    { id: 'study', label: 'Study & Pomodoro', icon: BookOpen },
    { id: 'health', label: 'Health & Wellness', icon: Heart },
    { id: 'calories', label: 'Calorie Counter', icon: Utensils },
    { id: 'finance', label: 'Money & Treats', icon: DollarSign },
    { id: 'personal', label: 'Personal Life', icon: Compass },
    { id: 'custom', label: 'Custom Trackers', icon: Sparkles },
  ];

  const handleSubTabChange = (id) => {
    playSound('playPop');
    setSubTab(id);
  };

  return (
    <div>
      {/* Category Subnavigation */}
      <div className="trackers-subnav">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const isActive = subTab === t.id;
          return (
            <button
              key={t.id}
              className={`subnav-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleSubTabChange(t.id)}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subtab Views */}
      {subTab === 'productivity' && <ProductivityTracker onOpenQuickAdd={onOpenQuickAdd} />}
      {subTab === 'study' && <StudyTimer />}
      {subTab === 'health' && <HealthTracker />}
      {subTab === 'calories' && <CalorieCounter />}
      {subTab === 'finance' && <FinanceTracker />}
      {subTab === 'personal' && <PersonalLifeTracker />}
      {subTab === 'custom' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '15px' }}>Custom Trackers</h3>
            <button className="btn-pixel-primary" onClick={() => setIsBuilderOpen(true)}>
              <Plus size={14} /> New Custom Tracker
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {state.customTrackers.map((tr) => (
              <CustomTrackerCard key={tr.id} tracker={tr} />
            ))}
          </div>

          <CustomTrackerBuilder
            isOpen={isBuilderOpen}
            onClose={() => setIsBuilderOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
