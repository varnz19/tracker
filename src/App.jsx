import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { MobileNav } from './components/layout/MobileNav';
import { QuickAddModal } from './components/layout/QuickAddModal';
import { SupabaseStatusModal } from './components/auth/SupabaseStatusModal';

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
  const { activeTab } = useApp();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  return (
    <div className="app-layout">
      {/* Desktop Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <TopHeader
          onOpenQuickAdd={() => setIsQuickAddOpen(true)}
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        />

        <main className="content-container">
          {activeTab === 'cafe' && (
            <div>
              <CafeScene />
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

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Global Modals */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
      />

      <SupabaseStatusModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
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
