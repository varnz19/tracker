import React from 'react';
import { Coffee, CheckSquare, Users, Shirt, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function MobileNav() {
  const { activeTab, setActiveTab, playSound } = useApp();

  const tabs = [
    { id: 'cafe', label: 'Café', icon: Coffee },
    { id: 'trackers', label: 'Trackers', icon: CheckSquare },
    { id: 'shared', label: 'Shared', icon: Users },
    { id: 'wardrobe', label: 'Wardrobe', icon: Shirt },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
  ];

  const handleTabClick = (id) => {
    setActiveTab(id);
    playSound('playPop');
  };

  return (
    <nav className="mobile-nav-bar">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
            onClick={() => handleTabClick(tab.id)}
          >
            <Icon size={20} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
