import React from 'react';

/**
 * PixelSpriteRenderer
 * A 100% hand-crafted layered vector pixel-art engine for cats and café items.
 * Uses crispEdges on a 36x36 pixel grid.
 */
export function PixelCatSprite({
  furColor = '#F9E2AF',
  furPattern = 'tabby',
  eyeColor = '#8DA885',
  earStyle = 'pointed',
  tailStyle = 'fluffy',
  expression = 'happy',
  equipped = {},
  pose = 'idle', // 'idle' | 'walk' | 'sit' | 'sleep'
  isBlinking = false,
  size = 64,
  flip = false,
  className = '',
  onClick = null,
}) {
  const isSleeping = pose === 'sleep' || expression === 'sleepy';
  const isSitting = pose === 'sit';
  const isWalking = pose === 'walk';

  // Clothing & accessories
  const clothing = equipped?.clothing || 'none';
  const headwear = equipped?.headwear || 'none';
  const accessory = equipped?.accessory || 'none';

  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      className={`pixel-cat-svg ${className}`}
      style={{
        imageRendering: 'pixelated',
        shapeRendering: 'crispEdges',
        transform: flip ? 'scaleX(-1)' : 'none',
        cursor: onClick ? 'pointer' : 'default',
        overflow: 'visible',
      }}
      onClick={onClick}
    >
      {/* 0. AURA / WINGS / EFFECT LAYER (Behind) */}
      {accessory === 'angel_wings' && (
        <g fill="#FFFFFF" opacity="0.9">
          <rect x="2" y="14" width="4" height="6" />
          <rect x="0" y="16" width="3" height="4" />
          <rect x="30" y="14" width="4" height="6" />
          <rect x="33" y="16" width="3" height="4" />
        </g>
      )}

      {accessory === 'sparkle_aura' && (
        <g fill="#FDE047" opacity="0.85">
          <rect x="2" y="4" width="2" height="2" />
          <rect x="32" y="6" width="2" height="2" />
          <rect x="5" y="28" width="2" height="2" />
          <rect x="30" y="24" width="2" height="2" />
          <rect x="18" y="1" width="1" height="1" fill="#FF85A1" />
          <rect x="2" y="18" width="1" height="1" fill="#FF85A1" />
        </g>
      )}

      {/* 1. TAIL LAYER */}
      <g className={isSleeping ? '' : 'pixel-tail-wag'}>
        {tailStyle === 'bobtail' ? (
          <rect x="29" y="26" width="4" height="4" fill={furColor} />
        ) : tailStyle === 'star' ? (
          <g fill="#E0AAFF">
            <rect x="28" y="24" width="3" height="6" />
            <rect x="31" y="21" width="4" height="4" fill="#FFD166" />
          </g>
        ) : (
          // Fluffy / Sleek tail
          <g fill={furColor}>
            <rect x="28" y="24" width="3" height="6" />
            <rect x="29" y="20" width="4" height="5" />
            <rect x="31" y="17" width="3" height="4" />
            {tailStyle === 'fluffy' && (
              <rect x="32" y="15" width="3" height="3" fill="#FFF275" opacity="0.4" />
            )}
          </g>
        )}
      </g>

      {/* 2. BODY LAYER */}
      {isSleeping ? (
        // Sleeping curled ball pose
        <g>
          <rect x="6" y="22" width="24" height="10" rx="3" fill={furColor} />
          <rect x="8" y="24" width="20" height="7" fill={furColor} />
          {/* Tucked paws */}
          <rect x="10" y="29" width="4" height="3" fill="#FFFFFF" opacity="0.7" />
          <rect x="22" y="29" width="4" height="3" fill="#FFFFFF" opacity="0.7" />
        </g>
      ) : isSitting ? (
        // Sitting compact pose
        <g>
          <rect x="10" y="20" width="16" height="12" fill={furColor} />
          <rect x="9" y="23" width="18" height="9" fill={furColor} />
          {/* Front paws */}
          <rect x="12" y="30" width="3" height="3" fill="#FFFFFF" opacity="0.7" />
          <rect x="21" y="30" width="3" height="3" fill="#FFFFFF" opacity="0.7" />
        </g>
      ) : (
        // Standing / Walking pose
        <g>
          <rect x="9" y="18" width="18" height="11" fill={furColor} />
          {/* Back paws */}
          <rect x="23" y={isWalking ? '27' : '29'} width="3" height="4" fill={furColor} />
          <rect x="23" y={isWalking ? '30' : '32'} width="3" height="1" fill="#FFFFFF" opacity="0.7" />
          <rect x="19" y={isWalking ? '29' : '27'} width="3" height="4" fill={furColor} />
          <rect x="19" y={isWalking ? '32' : '30'} width="3" height="1" fill="#FFFFFF" opacity="0.7" />
          {/* Front paws */}
          <rect x="13" y={isWalking ? '28' : '27'} width="3" height="5" fill={furColor} />
          <rect x="13" y={isWalking ? '32' : '31'} width="3" height="1" fill="#FFFFFF" opacity="0.7" />
          <rect x="9" y={isWalking ? '26' : '29'} width="3" height="4" fill={furColor} />
          <rect x="9" y={isWalking ? '29' : '32'} width="3" height="1" fill="#FFFFFF" opacity="0.7" />
        </g>
      )}

      {/* 3. FUR PATTERNS & MARKINGS */}
      {furPattern === 'tabby' && (
        <g fill="#8C5338" opacity="0.45">
          <rect x="14" y="19" width="2" height="4" />
          <rect x="18" y="19" width="2" height="4" />
          <rect x="22" y="19" width="2" height="4" />
        </g>
      )}
      {furPattern === 'stripes' && (
        <g fill="#A64B2A" opacity="0.5">
          <rect x="13" y="18" width="2" height="6" />
          <rect x="17" y="18" width="2" height="7" />
          <rect x="21" y="18" width="2" height="6" />
        </g>
      )}
      {furPattern === 'tuxedo' && (
        <g fill="#FFFFFF">
          <rect x="14" y="21" width="7" height="8" rx="2" />
        </g>
      )}
      {furPattern === 'calico' && (
        <g>
          <rect x="10" y="20" width="5" height="5" fill="#E29578" />
          <rect x="20" y="22" width="6" height="5" fill="#4A2E18" />
          <rect x="14" y="24" width="5" height="6" fill="#FFFFFF" />
        </g>
      )}
      {furPattern === 'spots' && (
        <g fill="#9D4EDD" opacity="0.4">
          <rect x="12" y="20" width="3" height="3" />
          <rect x="19" y="22" width="3" height="3" />
          <rect x="15" y="25" width="2" height="2" />
        </g>
      )}

      {/* 4. CLOTHING (Body Layer) */}
      {clothing === 'cafe_apron' && (
        <g>
          {/* Brown Barista Apron with straps & pocket */}
          <rect x="12" y="20" width="12" height="9" fill="#583115" rx="1" />
          <rect x="14" y="18" width="2" height="3" fill="#3D200A" />
          <rect x="20" y="18" width="2" height="3" fill="#3D200A" />
          {/* Paw pocket */}
          <rect x="15" y="24" width="6" height="4" fill="#75431E" />
          <rect x="17" y="25" width="2" height="2" fill="#FDF8F0" opacity="0.8" />
        </g>
      )}

      {clothing === 'strawberry_hoodie' && (
        <g>
          {/* Pink hoodie */}
          <rect x="11" y="18" width="14" height="11" fill="#F28482" rx="2" />
          <rect x="12" y="16" width="12" height="4" fill="#E66866" />
          {/* Embroidered strawberry */}
          <rect x="16" y="22" width="4" height="4" fill="#C1121F" />
          <rect x="17" y="21" width="2" height="1" fill="#588157" />
        </g>
      )}

      {clothing === 'cozy_knit_sweater' && (
        <g>
          {/* Chunky oat knit */}
          <rect x="11" y="19" width="14" height="10" fill="#E9D8A6" rx="1" />
          <rect x="13" y="20" width="1" height="8" fill="#CA6702" opacity="0.4" />
          <rect x="16" y="20" width="1" height="8" fill="#CA6702" opacity="0.4" />
          <rect x="19" y="20" width="1" height="8" fill="#CA6702" opacity="0.4" />
          <rect x="22" y="20" width="1" height="8" fill="#CA6702" opacity="0.4" />
        </g>
      )}

      {clothing === 'matcha_overalls' && (
        <g>
          {/* Matcha green dungarees */}
          <rect x="12" y="21" width="12" height="9" fill="#84A98C" rx="1" />
          <rect x="14" y="18" width="2" height="4" fill="#52796F" />
          <rect x="20" y="18" width="2" height="4" fill="#52796F" />
          <rect x="14" y="21" width="2" height="1" fill="#F4A261" />
          <rect x="20" y="21" width="2" height="1" fill="#F4A261" />
        </g>
      )}

      {clothing === 'starlight_robe' && (
        <g>
          {/* Starlight cape */}
          <rect x="10" y="18" width="16" height="12" fill="#240046" rx="2" />
          <rect x="13" y="21" width="2" height="2" fill="#FFD166" />
          <rect x="21" y="23" width="2" height="2" fill="#FFD166" />
          <rect x="16" y="26" width="2" height="2" fill="#FFD166" />
        </g>
      )}

      {clothing === 'striped_sailor' && (
        <g>
          {/* Striped tee */}
          <rect x="11" y="19" width="14" height="10" fill="#FFFFFF" />
          <rect x="11" y="21" width="14" height="2" fill="#1D3557" />
          <rect x="11" y="25" width="14" height="2" fill="#1D3557" />
          {/* Tiny red tie */}
          <rect x="17" y="19" width="2" height="3" fill="#E63946" />
        </g>
      )}

      {/* 5. HEAD & EARS LAYER */}
      {/* Ears */}
      {earStyle === 'pointed' && (
        <g>
          {/* Left ear */}
          <polygon points="7,12 12,5 15,12" fill={furColor} />
          <polygon points="9,11 12,7 14,11" fill="#F4A5AE" />
          {/* Right ear */}
          <polygon points="21,12 24,5 29,12" fill={furColor} />
          <polygon points="22,11 24,7 27,11" fill="#F4A5AE" />
        </g>
      )}

      {earStyle === 'folded' && (
        <g>
          <polygon points="7,12 11,8 14,12" fill={furColor} />
          <polygon points="9,12 11,9 13,12" fill="#F4A5AE" />
          <polygon points="22,12 25,8 29,12" fill={furColor} />
          <polygon points="23,12 25,9 27,12" fill="#F4A5AE" />
        </g>
      )}

      {earStyle === 'round' && (
        <g>
          <circle cx="10" cy="9" r="4" fill={furColor} />
          <circle cx="10" cy="9" r="2.5" fill="#F4A5AE" />
          <circle cx="26" cy="9" r="4" fill={furColor} />
          <circle cx="26" cy="9" r="2.5" fill="#F4A5AE" />
        </g>
      )}

      {/* Head base */}
      <rect x="7" y="10" width="22" height="12" rx="4" fill={furColor} />
      <rect x="9" y="12" width="18" height="9" fill={furColor} />

      {/* Forehead markings */}
      {furPattern === 'tabby' && (
        <g fill="#8C5338" opacity="0.4">
          <rect x="17" y="10" width="2" height="3" />
          <rect x="14" y="11" width="2" height="2" />
          <rect x="20" y="11" width="2" height="2" />
        </g>
      )}

      {/* 6. FACE, EYES & EXPRESSIONS */}
      {/* Eyes */}
      {isSleeping || isBlinking ? (
        // Closed / sleepy / blinking eyes: cute arcs
        <g stroke="#3D200A" strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M 11 16 Q 13 18 15 16" />
          <path d="M 21 16 Q 23 18 25 16" />
        </g>
      ) : expression === 'playful' ? (
        // Playful squint `> <`
        <g stroke="#3D200A" strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M 11 15 L 14 17 L 11 19" />
          <path d="M 25 15 L 22 17 L 25 19" />
        </g>
      ) : expression === 'content' ? (
        // Happy relaxed curves `^ ^`
        <g stroke="#3D200A" strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M 11 17 Q 13 14 15 17" />
          <path d="M 21 17 Q 23 14 25 17" />
        </g>
      ) : (
        // Big sparkly anime pixel eyes
        <g>
          {/* Left Eye */}
          <rect x="11" y="14" width="4" height="4" fill="#2C1A0D" rx="1" />
          <rect x="12" y="14" width="2" height="3" fill={eyeColor} />
          <rect x="11" y="14" width="2" height="2" fill="#FFFFFF" />
          {/* Right Eye */}
          <rect x="21" y="14" width="4" height="4" fill="#2C1A0D" rx="1" />
          <rect x="22" y="14" width="2" height="3" fill={eyeColor} />
          <rect x="21" y="14" width="2" height="2" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose */}
      <rect x="17" y="18" width="2" height="1" fill="#E68385" />

      {/* Mouth */}
      {expression === 'happy' ? (
        // Cute cat `:3` mouth
        <g stroke="#3D200A" strokeWidth="1" strokeLinecap="round" fill="none">
          <path d="M 15 20 Q 17 21 18 19 Q 19 21 21 20" />
        </g>
      ) : expression === 'playful' ? (
        // Open happy mouth `:D`
        <path d="M 16 19 Q 18 22 20 19 Z" fill="#E68385" stroke="#3D200A" strokeWidth="0.8" />
      ) : (
        // Gentle `:3` line
        <g stroke="#3D200A" strokeWidth="0.9" fill="none">
          <path d="M 16 19.5 L 18 20.5 L 20 19.5" />
        </g>
      )}

      {/* Blush cheeks */}
      <rect x="9" y="18" width="3" height="2" fill="#FFB4A2" opacity="0.85" rx="1" />
      <rect x="24" y="18" width="3" height="2" fill="#FFB4A2" opacity="0.85" rx="1" />

      {/* Whiskers */}
      <g stroke="#3D200A" strokeWidth="0.8" opacity="0.6">
        <line x1="6" y1="17" x2="9" y2="17.5" />
        <line x1="6" y1="19" x2="9" y2="19" />
        <line x1="27" y1="17.5" x2="30" y2="17" />
        <line x1="27" y1="19" x2="30" y2="19" />
      </g>

      {/* 7. ACCESSORIES (Face / Neck Layer) */}
      {accessory === 'bell_collar' && (
        <g>
          <rect x="11" y="20" width="14" height="2" fill="#C1121F" rx="1" />
          <circle cx="18" cy="22" r="1.5" fill="#FFD166" />
          <circle cx="18" cy="22" r="0.5" fill="#3D200A" />
        </g>
      )}

      {accessory === 'heart_glasses' && (
        <g fill="#E68385" stroke="#9E2A2B" strokeWidth="0.8" opacity="0.9">
          <polygon points="11,14 13,13 15,14 13,17" />
          <polygon points="21,14 23,13 25,14 23,17" />
          <line x1="15" y1="15" x2="21" y2="15" stroke="#9E2A2B" strokeWidth="0.8" />
        </g>
      )}

      {accessory === 'plaid_scarf' && (
        <g>
          <rect x="10" y="19" width="16" height="3" fill="#BC4749" rx="1" />
          <rect x="20" y="21" width="4" height="6" fill="#BC4749" />
          <line x1="12" y1="19" x2="12" y2="22" stroke="#FDF0D5" strokeWidth="0.8" />
          <line x1="18" y1="19" x2="18" y2="22" stroke="#FDF0D5" strokeWidth="0.8" />
        </g>
      )}

      {/* 8. HEADWEAR & BOWS */}
      {headwear === 'strawberry_beret' && (
        <g>
          <ellipse cx="18" cy="9" rx="9" ry="4" fill="#E63946" />
          <rect x="17.5" y="4" width="1.5" height="2.5" fill="#2D6A4F" />
          {/* Tiny strawberry seeds */}
          <circle cx="15" cy="9" r="0.6" fill="#FFF3B0" />
          <circle cx="20" cy="9" r="0.6" fill="#FFF3B0" />
        </g>
      )}

      {headwear === 'baker_chef_hat' && (
        <g fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="0.5">
          <rect x="11" y="7" width="14" height="4" rx="1" />
          <circle cx="13" cy="5" r="3" />
          <circle cx="18" cy="4" r="3.5" />
          <circle cx="23" cy="5" r="3" />
        </g>
      )}

      {headwear === 'frog_beanie' && (
        <g fill="#52B788">
          <ellipse cx="18" cy="9" rx="8" ry="4" />
          {/* Frog eyes */}
          <circle cx="13" cy="5" r="2.5" fill="#52B788" />
          <circle cx="13" cy="5" r="1.5" fill="#FFFFFF" />
          <circle cx="13" cy="5" r="0.8" fill="#1B4332" />
          <circle cx="23" cy="5" r="2.5" fill="#52B788" />
          <circle cx="23" cy="5" r="1.5" fill="#FFFFFF" />
          <circle cx="23" cy="5" r="0.8" fill="#1B4332" />
        </g>
      )}

      {headwear === 'flower_crown' && (
        <g>
          {/* Garland line */}
          <path d="M 10 9 Q 18 11 26 9" stroke="#52796F" strokeWidth="1.2" fill="none" />
          {/* Flowers */}
          <circle cx="12" cy="8" r="1.5" fill="#FFB703" />
          <circle cx="16" cy="10" r="1.8" fill="#F72585" />
          <circle cx="20" cy="10" r="1.8" fill="#B5179E" />
          <circle cx="24" cy="8" r="1.5" fill="#4CC9F0" />
        </g>
      )}

      {headwear === 'royal_golden_crown' && (
        <g fill="#FFD166" stroke="#CA6702" strokeWidth="0.6">
          <polygon points="12,10 12,5 14,8 18,3 22,8 24,5 24,10" />
          <circle cx="18" cy="4" r="0.8" fill="#E63946" />
        </g>
      )}

      {headwear === 'witch_hat_mini' && (
        <g>
          <ellipse cx="18" cy="9" rx="8" ry="2" fill="#3C096C" />
          <polygon points="14,9 18,1 22,9" fill="#240046" />
          <rect x="15" y="7" width="6" height="1.5" fill="#FF9E00" />
        </g>
      )}

      {/* 9. SLEEPING 'Z' BUBBLES */}
      {isSleeping && (
        <g className="pixel-sleep-z" fill="#9D4EDD" fontWeight="bold" fontSize="6">
          <text x="26" y="8" fontFamily="'Silkscreen', monospace">z</text>
          <text x="29" y="4" fontFamily="'Silkscreen', monospace" fontSize="8">Z</text>
        </g>
      )}
    </svg>
  );
}
