import React from 'react';

/**
 * PixelDecorSprite
 * Renders charming hand-crafted pixel art furniture and accessories for the café.
 */
export function PixelDecorSprite({ id, size = 64, className = '', onClick = null }) {
  const commonStyle = {
    imageRendering: 'pixelated',
    shapeRendering: 'crispEdges',
    cursor: onClick ? 'pointer' : 'default',
  };

  switch (id) {
    case 'espresso_bar':
      return (
        <svg viewBox="0 0 48 36" width={size} height={(size * 36) / 48} style={commonStyle} className={className} onClick={onClick}>
          {/* Wooden Counter */}
          <rect x="2" y="14" width="44" height="20" fill="#4A2810" rx="1" />
          <rect x="0" y="12" width="48" height="4" fill="#6B3A19" />
          <rect x="4" y="18" width="40" height="2" fill="#361B09" opacity="0.6" />
          {/* Espresso Machine */}
          <rect x="6" y="2" width="16" height="10" fill="#B08968" rx="1" />
          <rect x="8" y="0" width="12" height="3" fill="#DDB892" />
          <rect x="9" y="8" width="3" height="4" fill="#3D200A" />
          <circle cx="10.5" cy="4" r="1.5" fill="#E63946" />
          <circle cx="14" cy="4" r="1" fill="#52B788" />
          {/* Tiny cup with steam */}
          <rect x="26" y="8" width="5" height="4" fill="#FFFFFF" rx="1" />
          <path d="M 28 6 Q 29 4 28 2" stroke="#FFFFFF" strokeWidth="1" fill="none" opacity="0.7" />
          {/* Pastry plate */}
          <ellipse cx="38" cy="11" rx="5" ry="2" fill="#FDF8F0" />
          <circle cx="38" cy="10" r="2.5" fill="#E09F3E" />
        </svg>
      );

    case 'wooden_booth':
      return (
        <svg viewBox="0 0 44 36" width={size} height={(size * 36) / 44} style={commonStyle} className={className} onClick={onClick}>
          {/* Table top */}
          <rect x="6" y="16" width="32" height="4" fill="#C89666" rx="1" />
          <rect x="8" y="20" width="28" height="2" fill="#9B6A3E" />
          {/* Legs */}
          <rect x="12" y="20" width="3" height="14" fill="#6B3A19" />
          <rect x="29" y="20" width="3" height="14" fill="#6B3A19" />
          {/* Rose cushion seats on left & right */}
          <rect x="1" y="20" width="8" height="12" fill="#E0A899" rx="2" />
          <rect x="35" y="20" width="8" height="12" fill="#E0A899" rx="2" />
          {/* Cute coffee mug on table */}
          <rect x="20" y="11" width="4" height="5" fill="#FDF8F0" rx="1" />
          <rect x="24" y="12" width="2" height="3" fill="#E0A899" />
          {/* Heart steam */}
          <rect x="21" y="8" width="2" height="2" fill="#E68385" opacity="0.7" />
        </svg>
      );

    case 'cat_cushion_pink':
      return (
        <svg viewBox="0 0 36 28" width={size} height={(size * 28) / 36} style={commonStyle} className={className} onClick={onClick}>
          <ellipse cx="18" cy="16" rx="16" ry="10" fill="#FFB4A2" />
          <ellipse cx="18" cy="16" rx="12" ry="7" fill="#F7CAD0" />
          <ellipse cx="18" cy="16" rx="7" ry="4" fill="#F5ABB6" />
          {/* Tiny stitched heart */}
          <polygon points="18,17 16,14 20,14" fill="#E68385" />
          <circle cx="16.5" cy="14" r="1.2" fill="#E68385" />
          <circle cx="19.5" cy="14" r="1.2" fill="#E68385" />
        </svg>
      );

    case 'monstera_pot':
      return (
        <svg viewBox="0 0 32 36" width={size} height={(size * 36) / 32} style={commonStyle} className={className} onClick={onClick}>
          {/* Terracotta pot */}
          <polygon points="10,24 22,24 20,34 12,34" fill="#D4A373" />
          <rect x="9" y="22" width="14" height="3" fill="#BC6C25" rx="1" />
          {/* Soil */}
          <ellipse cx="16" cy="23" rx="5" ry="1" fill="#4A2810" />
          {/* Monstera leaves */}
          <g fill="#2D6A4F">
            <ellipse cx="10" cy="14" rx="7" ry="9" transform="rotate(-25 10 14)" />
            <ellipse cx="22" cy="14" rx="7" ry="9" transform="rotate(25 22 14)" />
            <ellipse cx="16" cy="10" rx="6" ry="8" />
          </g>
          {/* Leaf slits */}
          <g fill="#FDF8F0" opacity="0.3">
            <line x1="16" y1="6" x2="16" y2="20" stroke="#1B4332" strokeWidth="1" />
            <circle cx="8" cy="13" r="1" />
            <circle cx="24" cy="13" r="1" />
          </g>
        </svg>
      );

    case 'pastry_shelf':
      return (
        <svg viewBox="0 0 36 40" width={size} height={size} style={commonStyle} className={className} onClick={onClick}>
          {/* Glass Cloche Stand */}
          <rect x="4" y="28" width="28" height="4" fill="#6B3A19" rx="1" />
          <rect x="15" y="32" width="6" height="6" fill="#4A2810" />
          {/* Glass dome */}
          <path d="M 6 28 C 6 12, 30 12, 30 28 Z" fill="#E0FBFC" opacity="0.75" stroke="#98C1D9" strokeWidth="1" />
          <circle cx="18" cy="11" r="2.5" fill="#DDB892" />
          {/* Croissants & tarts inside */}
          <ellipse cx="14" cy="24" rx="4" ry="2" fill="#E29578" />
          <circle cx="22" cy="23" r="3" fill="#DDA15E" />
          <circle cx="22" cy="22" r="1" fill="#C1121F" />
        </svg>
      );

    case 'fairy_lamps':
      return (
        <svg viewBox="0 0 36 32" width={size} height={(size * 32) / 36} style={commonStyle} className={className} onClick={onClick}>
          {/* Cord */}
          <line x1="18" y1="0" x2="18" y2="12" stroke="#4A2810" strokeWidth="1.2" />
          {/* Woven shade */}
          <polygon points="12,12 24,12 28,22 8,22" fill="#DDB892" stroke="#B08968" strokeWidth="1" />
          {/* Glowing amber bulb */}
          <circle cx="18" cy="22" r="4" fill="#FFD166" />
          {/* Light aura */}
          <ellipse cx="18" cy="26" rx="14" ry="5" fill="#FFD166" opacity="0.25" />
        </svg>
      );

    case 'cat_tree_deluxe':
      return (
        <svg viewBox="0 0 36 44" width={size} height={(size * 44) / 36} style={commonStyle} className={className} onClick={onClick}>
          {/* Base */}
          <rect x="4" y="38" width="28" height="5" fill="#D4A373" rx="1" />
          {/* Main post wrapped with rope */}
          <rect x="15" y="10" width="6" height="28" fill="#E9D8A6" />
          <line x1="15" y1="14" x2="21" y2="14" stroke="#B08968" strokeWidth="1" />
          <line x1="15" y1="20" x2="21" y2="20" stroke="#B08968" strokeWidth="1" />
          <line x1="15" y1="26" x2="21" y2="26" stroke="#B08968" strokeWidth="1" />
          <line x1="15" y1="32" x2="21" y2="32" stroke="#B08968" strokeWidth="1" />
          {/* Top Platform & plush perch */}
          <rect x="8" y="7" width="20" height="4" fill="#D4A373" rx="1" />
          <rect x="10" y="4" width="16" height="4" fill="#F7CAD0" rx="2" />
          {/* Dangling mouse toy */}
          <line x1="26" y1="11" x2="26" y2="18" stroke="#3D200A" strokeWidth="0.8" />
          <circle cx="26" cy="19" r="2" fill="#9FA5B5" />
        </svg>
      );

    case 'grand_fireplace':
      return (
        <svg viewBox="0 0 44 42" width={size} height={(size * 42) / 44} style={commonStyle} className={className} onClick={onClick}>
          {/* Brick Mantle */}
          <rect x="2" y="4" width="40" height="6" fill="#8C5338" rx="1" />
          <rect x="4" y="10" width="36" height="30" fill="#5E3023" />
          {/* Hearth opening */}
          <path d="M 10 38 L 10 20 Q 22 14 34 20 L 34 38 Z" fill="#220901" />
          {/* Logs */}
          <rect x="14" y="32" width="16" height="4" rx="2" fill="#4A2810" />
          {/* Animated Glowing Embers */}
          <polygon points="18,34 22,22 26,34" fill="#FF5400" />
          <polygon points="19,34 22,25 25,34" fill="#FFD166" />
          <circle cx="22" cy="27" r="2" fill="#FFF3B0" />
        </svg>
      );

    case 'vintage_gramophone':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} style={commonStyle} className={className} onClick={onClick}>
          {/* Wooden box base */}
          <rect x="8" y="22" width="20" height="10" fill="#6B3A19" rx="1" />
          <circle cx="18" cy="21" r="7" fill="#1B1B1E" />
          <circle cx="18" cy="21" r="2.5" fill="#E68385" />
          {/* Brass trumpet horn */}
          <path d="M 12 21 C 12 14, 8 10, 6 6 C 14 6, 26 12, 24 16 Z" fill="#FFD166" stroke="#CA6702" strokeWidth="0.8" />
          {/* Music notes */}
          <text x="26" y="8" fontSize="8" fill="#B8A7D4">♪</text>
        </svg>
      );

    case 'woven_paw_rug':
      return (
        <svg viewBox="0 0 44 26" width={size} height={(size * 26) / 44} style={commonStyle} className={className} onClick={onClick}>
          {/* Oval Mat */}
          <ellipse cx="22" cy="14" rx="20" ry="10" fill="#E9D8A6" stroke="#D4A373" strokeWidth="1.5" />
          {/* Paw print center & pads */}
          <ellipse cx="22" cy="15" rx="6" ry="4" fill="#E0A899" />
          <circle cx="15" cy="10" r="2.5" fill="#E0A899" />
          <circle cx="20" cy="8" r="2.5" fill="#E0A899" />
          <circle cx="24" cy="8" r="2.5" fill="#E0A899" />
          <circle cx="29" cy="10" r="2.5" fill="#E0A899" />
        </svg>
      );

    default:
      return (
        <div style={{ width: size, height: size, background: '#F3E9DD', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          🐾
        </div>
      );
  }
}
