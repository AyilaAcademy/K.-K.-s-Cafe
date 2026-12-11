import React from 'react';
import {
  CustomerCharacter,
  IngredientId,
  ORDER_UP_INGREDIENTS,
} from './orderUpData';

export type CustomerMood = 'waiting' | 'hurry' | 'served';

export const CustomerAvatarSprite: React.FC<{
  customerId: CustomerCharacter['id'];
  shirtColor: string;
  mood?: CustomerMood;
  className?: string;
}> = ({ customerId, shirtColor, mood = 'waiting', className = 'w-14 h-14' }) => {
  const isServed = mood === 'served';
  const isHurry = mood === 'hurry';

  const facePalette: Record<
    CustomerCharacter['id'],
    { fur: string; earInner: string; muzzle: string }
  > = {
    bear: { fur: '#b4693a', earInner: '#f3c69f', muzzle: '#f9dfc2' },
    bunny: { fur: '#fff6f8', earInner: '#f9a8d4', muzzle: '#ffffff' },
    cat: { fur: '#f59e0b', earInner: '#fde68a', muzzle: '#fffbeb' },
    panda: { fur: '#ffffff', earInner: '#1e293b', muzzle: '#f8fafc' },
    fox: { fur: '#ea580c', earInner: '#fed7aa', muzzle: '#fff7ed' },
    bee: { fur: '#fbbf24', earInner: '#78350f', muzzle: '#fef3c7' },
  };

  const p = facePalette[customerId];

  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
    >
      {/* Shoulders / Café Shirt */}
      <path
        d="M18 78 C18 62, 62 62, 62 78 Z"
        fill={shirtColor}
        stroke="#29170b"
        strokeWidth="2.5"
      />
      {/* Cute Apron Collar */}
      <path
        d="M31 64 L40 73 L49 64"
        fill="#ffffff"
        stroke="#29170b"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Species Ears */}
      {customerId === 'bunny' && (
        <>
          <ellipse cx="29" cy="18" rx="6.5" ry="15" transform="rotate(-10 29 18)" fill={p.fur} stroke="#29170b" strokeWidth="2.5" />
          <ellipse cx="29" cy="18" rx="3.2" ry="10" transform="rotate(-10 29 18)" fill={p.earInner} />
          <ellipse cx="51" cy="18" rx="6.5" ry="15" transform="rotate(10 51 18)" fill={p.fur} stroke="#29170b" strokeWidth="2.5" />
          <ellipse cx="51" cy="18" rx="3.2" ry="10" transform="rotate(10 51 18)" fill={p.earInner} />
        </>
      )}
      {(customerId === 'bear' || customerId === 'panda') && (
        <>
          <circle cx="22" cy="23" r="8.5" fill={customerId === 'panda' ? '#1e293b' : p.fur} stroke="#29170b" strokeWidth="2.5" />
          <circle cx="22" cy="23" r="4" fill={p.earInner} />
          <circle cx="58" cy="23" r="8.5" fill={customerId === 'panda' ? '#1e293b' : p.fur} stroke="#29170b" strokeWidth="2.5" />
          <circle cx="58" cy="23" r="4" fill={p.earInner} />
        </>
      )}
      {(customerId === 'cat' || customerId === 'fox') && (
        <>
          <polygon points="18,33 22,13 35,26" fill={p.fur} stroke="#29170b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="22,30 24,18 32,26" fill={p.earInner} />
          <polygon points="62,33 58,13 45,26" fill={p.fur} stroke="#29170b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="58,30 56,18 48,26" fill={p.earInner} />
        </>
      )}
      {customerId === 'bee' && (
        <>
          <path d="M32 21 Q25 9 20 12" fill="none" stroke="#29170b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="20" cy="12" r="3" fill="#78350f" />
          <path d="M48 21 Q55 9 60 12" fill="none" stroke="#29170b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="12" r="3" fill="#78350f" />
        </>
      )}

      {/* Main Head */}
      <ellipse
        cx="40"
        cy="42"
        rx="22"
        ry="20"
        fill={p.fur}
        stroke="#29170b"
        strokeWidth="2.6"
      />

      {/* Fox White Cheeks */}
      {customerId === 'fox' && (
        <path
          d="M19 45 Q28 39 40 48 Q52 39 61 45 Q57 61 40 61 Q23 61 19 45 Z"
          fill="#fff7ed"
        />
      )}

      {/* Panda Eye Patches */}
      {customerId === 'panda' && (
        <>
          <ellipse cx="30" cy="40" rx="6" ry="7" transform="rotate(-14 30 40)" fill="#1e293b" />
          <ellipse cx="50" cy="40" rx="6" ry="7" transform="rotate(14 50 40)" fill="#1e293b" />
        </>
      )}

      {/* Bee Stripes */}
      {customerId === 'bee' && (
        <path
          d="M27 25 Q40 28 53 25"
          fill="none"
          stroke="#78350f"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Muzzle */}
      <ellipse cx="40" cy="49" rx="9.5" ry="7" fill={p.muzzle} />

      {/* Eyes */}
      {isServed ? (
        <>
          <path
            d="M26 40 Q30 35 34 40"
            fill="none"
            stroke={customerId === 'panda' ? '#ffffff' : '#29170b'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M46 40 Q50 35 54 40"
            fill="none"
            stroke={customerId === 'panda' ? '#ffffff' : '#29170b'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="30" cy="40" r="3.4" fill={customerId === 'panda' ? '#ffffff' : '#1e293b'} />
          <circle cx="31" cy="39" r="1.2" fill={customerId === 'panda' ? '#1e293b' : '#ffffff'} />
          <circle cx="50" cy="40" r="3.4" fill={customerId === 'panda' ? '#ffffff' : '#1e293b'} />
          <circle cx="51" cy="39" r="1.2" fill={customerId === 'panda' ? '#1e293b' : '#ffffff'} />
          {isHurry && (
            <>
              <line x1="25" y1="34" x2="33" y2="36" stroke="#29170b" strokeWidth="2" strokeLinecap="round" />
              <line x1="55" y1="34" x2="47" y2="36" stroke="#29170b" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
        </>
      )}

      {/* Nose & Mouth */}
      <ellipse cx="40" cy="46.5" rx="3.2" ry="2.2" fill="#29170b" />
      {isServed ? (
        <path
          d="M34 50.5 Q40 57 46 50.5 Z"
          fill="#fb7185"
          stroke="#29170b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ) : isHurry ? (
        <ellipse cx="40" cy="52" rx="3" ry="2.2" fill="#fb7185" stroke="#29170b" strokeWidth="1.8" />
      ) : (
        <path
          d="M35 50.5 Q40 54.5 45 50.5"
          fill="none"
          stroke="#29170b"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}

      {/* Rosy Cheeks */}
      <circle cx="24" cy="47" r="3.4" fill="#fda4af" opacity={isServed ? 0.95 : 0.6} />
      <circle cx="56" cy="47" r="3.4" fill="#fda4af" opacity={isServed ? 0.95 : 0.6} />

      {/* Happy Heart Pop when Served */}
      {isServed && (
        <path
          d="M65 18 C65 14, 71 14, 71 18 C71 22, 65 25, 65 25 C65 25, 59 22, 59 18 C59 14, 65 14, 65 18 Z"
          fill="#f43f5e"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
};

export const PrepMixingBowlSprite: React.FC<{
  ingredients: IngredientId[];
  isReadyToCook: boolean;
  isHoldingBowl?: boolean;
  accentHex?: string;
}> = ({ ingredients, isReadyToCook, isHoldingBowl = false, accentHex = '#f59e0b' }) => {
  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg viewBox="0 0 140 100" className="w-32 h-24 sm:w-36 sm:h-26 drop-shadow-sm" aria-hidden="true">
        {/* Soft Shadow */}
        <ellipse cx="70" cy="88" rx="46" ry="7" fill="rgba(68, 38, 12, 0.14)" />

        {/* Swirling Mixed Batter when Ready */}
        {isReadyToCook && (
          <g>
            <ellipse cx="70" cy="38" rx="48" ry="12" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
            <path
              d="M36 38 Q56 31 70 38 T104 38"
              fill="none"
              stroke={accentHex}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        )}

        {/* Bowl Inner Rim */}
        <ellipse cx="70" cy="41" rx="52" ry="13" fill="#fffbeb" stroke="#78350f" strokeWidth="2.5" />

        {/* Visible Ingredient Scoops Inside Bowl */}
        {ingredients.length > 0 && !isReadyToCook && (
          <g>
            {ingredients.map((ingId, idx) => {
              const cx = idx === 0 ? 48 : idx === 1 ? 70 : 92;
              const color = ORDER_UP_INGREDIENTS[ingId]?.pillColor || '#f59e0b';
              return (
                <circle
                  key={`${ingId}-${idx}`}
                  cx={cx}
                  cy="38"
                  r="11"
                  fill={color}
                  fillOpacity="0.24"
                  stroke={color}
                  strokeWidth="2"
                />
              );
            })}
          </g>
        )}

        {/* Bowl Outer Ceramic Body */}
        <path
          d="M18 41 C18 76, 42 86, 70 86 C98 86, 122 76, 122 41 C104 51, 36 51, 18 41 Z"
          fill={isHoldingBowl ? '#fef08a' : isReadyToCook ? '#fde047' : '#38bdf8'}
          stroke="#78350f"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Decorative Polka Band */}
        <circle cx="44" cy="64" r="3.5" fill="#ffffff" opacity="0.85" />
        <circle cx="70" cy="68" r="3.5" fill="#ffffff" opacity="0.85" />
        <circle cx="96" cy="64" r="3.5" fill="#ffffff" opacity="0.85" />

        {/* Whisk peeking out when ready */}
        {isReadyToCook && (
          <g transform="rotate(24 98 30)">
            <rect x="97" y="4" width="5" height="24" rx="2.5" fill="#b45309" stroke="#451a03" strokeWidth="1.5" />
            <ellipse cx="99.5" cy="34" rx="6" ry="9" fill="none" stroke="#64748b" strokeWidth="2" />
          </g>
        )}
      </svg>

      {/* Crisp Emoji Ingredients Floating Inside Rim */}
      {ingredients.length > 0 && (
        <div className="absolute top-1.5 flex items-center gap-1 pointer-events-none">
          {ingredients.map((id, i) => (
            <span
              key={`${id}-emoji-${i}`}
              className="text-xl sm:text-2xl drop-shadow-xs animate-bounce"
              style={{ animationDuration: '1.6s', animationDelay: `${i * 0.15}s` }}
            >
              {ORDER_UP_INGREDIENTS[id].emoji}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const SimmerPotSprite: React.FC<{
  status: 'idle' | 'cooking' | 'ready';
  brothColor?: string;
  stirCount?: number;
}> = ({ status, brothColor = '#ef4444', stirCount = 0 }) => {
  const isActive = status !== 'idle';
  return (
    <svg viewBox="0 0 140 112" className="w-32 h-26 sm:w-36 sm:h-28 drop-shadow-sm" aria-hidden="true">
      {/* Burner Base */}
      <rect x="24" y="92" width="92" height="10" rx="5" fill="#334155" />
      {isActive && (
        <g opacity="0.95">
          <path d="M40 92 Q45 80 50 92 Q55 80 60 92 Q70 78 80 92 Q85 80 90 92 Q95 80 100 92 Z" fill="#f97316" />
          <path d="M48 92 Q54 84 60 92 Q70 83 80 92 Q86 84 92 92 Z" fill="#fde047" />
        </g>
      )}

      {/* Steam Plumes */}
      {isActive && (
        <g className="anim-farm-bob" opacity="0.85">
          <path d="M48 26 Q42 16 49 8" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70 22 Q76 12 69 4" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          <path d="M92 26 Q98 16 91 8" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* Pot Handles */}
      <path d="M24 46 C12 46, 12 60, 24 60" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M116 46 C128 46, 128 60, 116 60" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />

      {/* Copper Pot Body */}
      <path
        d="M24 42 L28 84 C29 90, 111 90, 112 84 L116 42 Z"
        fill="url(#copperGrad)"
        stroke="#451a03"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="copperGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="42%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      {/* Broth Rim */}
      <ellipse cx="70" cy="42" rx="46" ry="11" fill="#fff7ed" stroke="#451a03" strokeWidth="2.6" />
      <ellipse
        cx="70"
        cy="43"
        rx="41"
        ry="8.5"
        fill={status === 'idle' ? '#e2e8f0' : brothColor}
        opacity={status === 'idle' ? 0.5 : 0.92}
      />

      {/* Bubbling Soup & Ladle */}
      {isActive && (
        <g>
          <circle cx="52" cy="42" r="3" fill="#fffbeb" opacity="0.85" />
          <circle cx="72" cy="45" r="4" fill="#fffbeb" opacity="0.85" />
          <circle cx="88" cy="41" r="2.8" fill="#fffbeb" opacity="0.85" />
          <g transform={`rotate(${stirCount % 2 === 0 ? -18 : 14} 76 40)`}>
            <rect x="75" y="14" width="5.5" height="30" rx="2.5" fill="#d97706" stroke="#451a03" strokeWidth="1.6" />
          </g>
        </g>
      )}

      {/* Shine */}
      <path d="M36 52 L38 78" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
};

export const StoveSkilletSprite: React.FC<{
  status: 'idle' | 'cooking' | 'ready';
  flipped?: boolean;
  dishColor?: string;
}> = ({ status, flipped = false, dishColor = '#f59e0b' }) => {
  const isActive = status !== 'idle';
  return (
    <svg viewBox="0 0 150 112" className="w-34 h-26 sm:w-38 sm:h-28 drop-shadow-sm" aria-hidden="true">
      {/* Gas Stove Grate & Flame */}
      <rect x="14" y="88" width="96" height="12" rx="4" fill="#1e293b" />
      {isActive && (
        <g>
          <path d="M28 88 Q35 74 42 88 Q52 72 62 88 Q72 72 82 88 Q90 74 96 88 Z" fill="#38bdf8" opacity="0.9" />
          <path d="M36 88 Q44 79 52 88 Q62 77 72 88 Q80 79 88 88 Z" fill="#f97316" opacity="0.9" />
        </g>
      )}

      {/* Long Skillet Handle */}
      <path
        d="M106 60 L142 48 C146 47, 147 54, 143 56 L105 68 Z"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="137" cy="52.5" r="2.2" fill="#e2e8f0" />

      {/* Cast Iron Pan */}
      <path
        d="M16 56 L22 77 C24 83, 100 83, 102 77 L108 56 Z"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <ellipse cx="62" cy="56" rx="46" ry="12" fill="#475569" stroke="#0f172a" strokeWidth="2.6" />
      <ellipse cx="62" cy="56" rx="40" ry="9" fill="#1e293b" />

      {/* Sizzling Treat Inside Skillet */}
      {isActive && (
        <g transform={flipped ? 'translate(0, -6) scale(1.04)' : ''}>
          <ellipse cx="62" cy="55" rx="28" ry="8" fill={dishColor} stroke="#78350f" strokeWidth="2" />
          <ellipse cx="62" cy="51" rx="22" ry="6.5" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
          {/* Pat of Butter */}
          <rect x="57" y="46" width="10" height="6" rx="1.5" fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" />
        </g>
      )}

      {/* Sizzle Sparks */}
      {status === 'cooking' && (
        <g>
          <circle cx="34" cy="40" r="2.5" fill="#fbbf24" className="anim-farm-sparkle" />
          <circle cx="88" cy="38" r="2.5" fill="#f97316" className="anim-farm-sparkle-delay-1" />
        </g>
      )}
    </svg>
  );
};

export const BrickOvenSprite: React.FC<{
  status: 'idle' | 'cooking' | 'ready';
  dishEmoji?: string;
}> = ({ status, dishEmoji = '🧁' }) => {
  const isActive = status !== 'idle';
  return (
    <div className="relative flex items-center justify-center select-none">
      <svg viewBox="0 0 140 112" className="w-32 h-26 sm:w-36 sm:h-28 drop-shadow-sm" aria-hidden="true">
        {/* Hearth Base */}
        <rect x="14" y="92" width="112" height="12" rx="4" fill="#9a3412" stroke="#451a03" strokeWidth="2.4" />

        {/* Brick Dome */}
        <path
          d="M20 92 L20 46 C20 14, 120 14, 120 46 L120 92 Z"
          fill="#c2410c"
          stroke="#451a03"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Brick Texture Lines */}
        <path d="M24 46 L116 46 M26 32 L114 32 M44 21 L44 32 M88 21 L88 32" stroke="#7c2d12" strokeWidth="2" opacity="0.65" />

        {/* Oven Arch Door Frame */}
        <path
          d="M36 92 L36 58 C36 36, 104 36, 104 58 L104 92 Z"
          fill={isActive ? '#451a03' : '#1e293b'}
          stroke="#fde68a"
          strokeWidth="2.5"
        />

        {/* Warm Oven Fire Glow */}
        {isActive && (
          <path
            d="M40 90 L40 60 C40 42, 100 42, 100 60 L100 90 Z"
            fill={status === 'ready' ? '#facc15' : '#f97316'}
            opacity={status === 'ready' ? 0.55 : 0.42}
          />
        )}

        {/* Baking Tray Inside Oven */}
        <rect x="44" y="79" width="52" height="6" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
      </svg>

      {isActive && (
        <span
          className={`absolute bottom-5 text-2xl sm:text-3xl pointer-events-none ${
            status === 'ready' ? 'animate-bounce' : 'scale-95'
          }`}
        >
          {dishEmoji}
        </span>
      )}
    </div>
  );
};

export const WalkableChefSprite: React.FC<{
  facing: 'left' | 'right';
  isMoving: boolean;
  carriedEmoji?: string | null;
  bakerAvatar?: string;
}> = ({ facing, isMoving, carriedEmoji, bakerAvatar = '👩‍🍳' }) => {
  return (
    <div
      className={`relative flex flex-col items-center select-none pointer-events-none ${
        isMoving ? 'anim-chef-run-body' : ''
      }`}
    >
      {/* Floating Held Item Bubble Above / In Hands */}
      {carriedEmoji && (
        <div className="mb-0.5 px-2 py-0.5 rounded-full bg-amber-300 border-2 border-white shadow-md flex items-center gap-1 animate-bounce">
          <span className="text-lg sm:text-xl leading-none">{carriedEmoji}</span>
        </div>
      )}

      {/* Expressive Walkable Kitchen Chef Character */}
      <div
        style={{
          transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        <svg viewBox="0 0 84 96" className="w-16 h-18 sm:w-20 sm:h-22 drop-shadow-md" aria-hidden="true">
          {/* Floor Shadow */}
          <ellipse cx="42" cy="89" rx={isMoving ? 19 : 22} ry="5" fill="rgba(59, 32, 20, 0.25)" />

          {/* Walking Boots / Feet */}
          <g className={isMoving ? 'anim-chef-foot-l' : ''}>
            <ellipse cx="32" cy="83" rx="8" ry="5" fill="#78350f" stroke="#29170b" strokeWidth="2.2" />
          </g>
          <g className={isMoving ? 'anim-chef-foot-r' : ''}>
            <ellipse cx="52" cy="83" rx="8" ry="5" fill="#78350f" stroke="#29170b" strokeWidth="2.2" />
          </g>

          {/* Chef Coat & Pink/Amber Apron Body */}
          <path
            d="M23 54 C23 44, 61 44, 61 54 L63 77 C63 80, 21 80, 21 77 Z"
            fill="#ffffff"
            stroke="#29170b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M28 53 L56 53 L58 78 L26 78 Z"
            fill="#f43f5e"
            stroke="#29170b"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Apron Pocket */}
          <rect x="35" y="63" width="14" height="9" rx="3" fill="#ffe4e6" stroke="#29170b" strokeWidth="1.6" />

          {/* Outstretched Carrying Arms */}
          <path
            d={carriedEmoji ? 'M55 55 Q69 50 71 42' : 'M57 54 Q67 60 64 68'}
            fill="none"
            stroke="#fde68a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={carriedEmoji ? 'M55 55 Q69 50 71 42' : 'M57 54 Q67 60 64 68'}
            fill="none"
            stroke="#29170b"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx={carriedEmoji ? 71 : 64} cy={carriedEmoji ? 42 : 68} r="4.5" fill="#fed7aa" stroke="#29170b" strokeWidth="2" />

          {/* Left Arm */}
          <path
            d={carriedEmoji ? 'M27 55 Q19 52 17 44' : 'M26 54 Q17 60 20 68'}
            fill="none"
            stroke="#fde68a"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx={carriedEmoji ? 17 : 20} cy={carriedEmoji ? 44 : 68} r="4.2" fill="#fed7aa" stroke="#29170b" strokeWidth="2" />

          {/* Head */}
          <circle cx="42" cy="36" r="16" fill="#fed7aa" stroke="#29170b" strokeWidth="2.5" />

          {/* Hair Bangs */}
          <path
            d="M27 32 C28 22, 56 22, 57 32 C50 27, 34 27, 27 32 Z"
            fill="#5c2c18"
          />

          {/* Eyes & Rosy Smile */}
          <circle cx="37" cy="36" r="2.6" fill="#1e293b" />
          <circle cx="49" cy="36" r="2.6" fill="#1e293b" />
          <circle cx="32" cy="40" r="2.8" fill="#fda4af" opacity="0.75" />
          <circle cx="53" cy="40" r="2.8" fill="#fda4af" opacity="0.75" />
          <path d="M38 42 Q43 46 48 42" fill="none" stroke="#29170b" strokeWidth="2.1" strokeLinecap="round" />

          {/* Fluffy Tall Chef Hat */}
          <path
            d="M27 24 C20 18, 25 6, 35 9 C38 3, 47 3, 50 9 C60 6, 64 18, 57 24 Z"
            fill="#ffffff"
            stroke="#29170b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="28" y="21" width="28" height="6" rx="2" fill="#fef3c7" stroke="#29170b" strokeWidth="2" />
        </svg>
      </div>

      {/* Tiny Baker Badge */}
      <span className=" -mt-1.5 px-1.5 py-0.2 rounded-full bg-white/95 border border-amber-400 text-[10px] font-black text-[#3b2014] shadow-2xs">
        {bakerAvatar} You
      </span>
    </div>
  );
};

