import React, { useState } from 'react';
import { Sparkles, Check, Home, Undo } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PixelDecorSprite } from '../../lib/decorSprites';
import { CATALOG_ITEMS } from '../../lib/constants';

export function RoomCustomizer() {
  const { state, updateRoomSlot, currentInventory, playSound } = useApp();

  const [activeSlot, setActiveSlot] = useState('counter');

  const slots = [
    { id: 'counter', label: 'Bar & Counter', defaultItem: 'espresso_bar' },
    { id: 'table', label: 'Café Booth Table', defaultItem: 'wooden_booth' },
    { id: 'cushion', label: 'Cat Cushion Bed', defaultItem: 'cat_cushion_pink' },
    { id: 'plant', label: 'Monstera Plant', defaultItem: 'monstera_pot' },
    { id: 'shelf', label: 'Pastry Shelf', defaultItem: 'pastry_shelf' },
    { id: 'lighting', label: 'Fairy Lighting', defaultItem: 'fairy_lamps' },
    { id: 'rug', label: 'Paw Print Rug', defaultItem: 'woven_paw_rug' },
  ];

  // Decor items available in catalog for this category or general decor
  const decorCatalog = CATALOG_ITEMS.filter((i) => i.type === 'decor');

  const handleEquipSlot = (itemId) => {
    playSound('playPop');
    updateRoomSlot(activeSlot, itemId);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 360px', gap: '24px' }}>
      {/* Current Placed Room Overview */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🏡</span> Café Interior Design Studio
          </div>
          <span className="badge-tag shared">Shared with Sam &amp; Varnz</span>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Select a room slot to arrange furniture. Changes synchronize immediately with your friend's café!
        </p>

        {/* Slot Selection Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
          {slots.map((s) => {
            const currentItem = state.roomLayout[s.id] || s.defaultItem;
            const itemObj = CATALOG_ITEMS.find((i) => i.id === currentItem);
            const isSelected = activeSlot === s.id;

            return (
              <div
                key={s.id}
                onClick={() => setActiveSlot(s.id)}
                style={{
                  cursor: 'pointer',
                  border: isSelected ? '3px solid var(--border-pixel)' : '2px solid var(--border-soft)',
                  borderRadius: '12px',
                  padding: '12px',
                  background: isSelected ? 'var(--color-cream-light)' : '#FFF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '8px',
                  boxShadow: isSelected ? 'var(--shadow-pixel-sm)' : 'none',
                }}
              >
                <PixelDecorSprite id={currentItem} size={48} />
                <div style={{ fontWeight: '700', fontSize: '12px' }}>{s.label}</div>
                <div style={{ fontSize: '10px', color: 'var(--color-strawberry-pink)', fontWeight: '600' }}>
                  {itemObj?.name || currentItem}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Available Furniture Inventory Drawer */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>📦</span> Furniture Catalog
          </div>
          <span className="badge-tag" style={{ background: '#FEF3C7', color: '#B45309' }}>
            Slot: {slots.find((s) => s.id === activeSlot)?.label}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {decorCatalog.map((item) => {
            const isOwned = currentInventory.includes(item.id);
            const isPlaced = state.roomLayout[activeSlot] === item.id;

            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  border: isPlaced ? '2px solid var(--color-strawberry-pink)' : '2px solid var(--border-soft)',
                  borderRadius: '12px',
                  background: isPlaced ? '#FFF9F9' : '#FFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <PixelDecorSprite id={item.id} size={40} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '13px' }}>{item.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {item.costPaws === 0 ? 'Starter Item' : `${item.costPaws} 🐾`}
                    </div>
                  </div>
                </div>

                {isOwned ? (
                  <button
                    className={`btn-pixel-${isPlaced ? 'primary' : 'secondary'}`}
                    style={{ fontSize: '11px', padding: '4px 10px' }}
                    onClick={() => handleEquipSlot(item.id)}
                  >
                    {isPlaced ? 'Placed ✓' : 'Place Item'}
                  </button>
                ) : (
                  <span className="badge-tag" style={{ background: '#F5F5F5' }}>
                    Locked in Shop
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
