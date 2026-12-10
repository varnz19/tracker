import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BottomDock } from './components/layout/BottomDock';
import { TopHeader } from './components/layout/TopHeader';
import { QuickAddModal } from './components/layout/QuickAddModal';
import { SupabaseStatusModal } from './components/auth/SupabaseStatusModal';
import { LoginGate } from './components/auth/LoginGate';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { CatCreatorModal } from './components/wardrobe/CatCreatorModal';

// Views
import { CafeScene } from './components/cafe/CafeScene';
import { MyTrackersView } from './components/trackers/MyTrackersView';
import { SharedSpaceView } from './components/shared/SharedSpaceView';
import { CatWardrobe } from './components/wardrobe/CatWardrobe';
import { RoomCustomizer } from './components/cafe/RoomCustomizer';
import { RewardsShop } from './components/shop/RewardsShop';
import { CalendarView } from './components/calendar/CalendarView';
import { InsightsDashboard } from './components/insights/InsightsDashboard';
import { SettingsView } from './components/settings/SettingsView';
import { ProductivityTracker } from './components/trackers/ProductivityTracker';

// Styles
import './styles/index.css';
import './styles/cafe.css';
import './styles/trackers.css';
import './styles/wardrobe.css';
import './styles/shop.css';
import './styles/shared.css';
import './styles/calendar.css';
import './styles/modals.css';

function MainApp() {
  const {
    activeTab,
    authLoading,
    dataLoading,
    isAuthorized,
    needsOnboarding,
  } = useApp();

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isCatCreatorOpen, setIsCatCreatorOpen] = useState(false);

  if (authLoading || dataLoading) {
    return (
      <div
        className="app-layout"
        style={{ alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      >
        <div className="pixel-card" style={{ padding: '28px 36px', textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>☕🐾</div>
          <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '16px', color: 'var(--color-espresso-brown)' }}>
            Brewing your Pixel Café...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <>
        <LoginGate onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)} />
        <SupabaseStatusModal
          isOpen={isSupabaseModalOpen}
          onClose={() => setIsSupabaseModalOpen(false)}
        />
      </>
    );
  }

  if (needsOnboarding) {
    return <OnboardingModal />;
  }

  return (
    <div className="app-layout">
      {/* Top Header Bar with Permanent Animated Cats */}
      <TopHeader
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenCatCreator={() => setIsCatCreatorOpen(true)}
      />

      {/* Main Full-Width Content Canvas */}
      <div className="main-wrapper">
        <main className="content-container">
          {activeTab === 'cafe' && (
            <div>
              <CafeScene onOpenCatCreator={() => setIsCatCreatorOpen(true)} />
              <div style={{ marginTop: '24px' }}>
                <ProductivityTracker onOpenQuickAdd={() => setIsQuickAddOpen(true)} />
              </div>
            </div>
          )}

          {activeTab === 'trackers' && (
            <MyTrackersView onOpenQuickAdd={() => setIsQuickAddOpen(true)} />
          )}

          {activeTab === 'shared' && <SharedSpaceView />}

          {activeTab === 'wardrobe' && <CatWardrobe />}

          {activeTab === 'decor' && <RoomCustomizer />}

          {activeTab === 'shop' && <RewardsShop />}

          {activeTab === 'calendar' && <CalendarView />}

          {activeTab === 'insights' && <InsightsDashboard />}

          {activeTab === 'settings' && (
            <SettingsView onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)} />
          )}
        </main>
      </div>

      {/* Sleek Bottom Navigation Dock with Expandable Options */}
      <BottomDock onOpenCatCreator={() => setIsCatCreatorOpen(true)} />

      {/* Global Modals */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
      />

      <SupabaseStatusModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      <CatCreatorModal
        isOpen={isCatCreatorOpen}
        onClose={() => setIsCatCreatorOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
