import React from 'react';

interface BeekeepingIllustrationProps {
  isHarvestPulse?: boolean;
  honeyCount?: number;
}

/**
 * Reusable charming storybook honeybee with gently fluttering wings and rosy smile.
 */
const StorybookBee: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  animClass?: string;
}> = ({ x, y, scale = 1, flipX = false, animClass = 'anim-farm-bee-a' }) => (
  <g transform={`translate(${x}, ${y})`}>
    <g className={animClass}>
      <g transform={`scale(${flipX ? -scale : scale}, ${scale})`}>
        {/* Soft translucent wings */}
        <ellipse
          cx="-2"
          cy="-9"
          rx="6"
          ry="4.5"
          transform="rotate(-18 -2 -9)"
          fill="#ffffff"
          fillOpacity="0.86"
          stroke="#9ec2d8"
          strokeWidth="0.9"
          className="anim-farm-wing"
        />
        <ellipse
          cx="4"
          cy="-8.5"
          rx="5.2"
          ry="4"
          transform="rotate(14 4 -8.5)"
          fill="#eef8ff"
          fillOpacity="0.82"
          stroke="#9ec2d8"
          strokeWidth="0.9"
          className="anim-farm-wing"
        />
        {/* Tiny stinger nub */}
        <path d="M-11 0 L-14 1.5 L-11 3 Z" fill="#4e2e12" />
        {/* Plump golden fuzzy body */}
        <ellipse cx="0" cy="0" rx="11.5" ry="7.8" fill="#fbbf24" stroke="#5c3614" strokeWidth="1.4" />
        {/* Warm cocoa bee stripes */}
        <path d="M-4.5 -7.2 Q-2.5 0 -4.5 7.2" fill="none" stroke="#4e2e12" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M1.2 -7.6 Q3.2 0 1.2 7.6" fill="none" stroke="#4e2e12" strokeWidth="2.8" strokeLinecap="round" />
        {/* Cute smiling face & rosy cheek */}
        <circle cx="7.4" cy="-1.2" r="1.35" fill="#2c190a" />
        <circle cx="7.8" cy="-1.7" r="0.45" fill="#ffffff" />
        <ellipse cx="6.2" cy="1.8" rx="1.8" ry="1.1" fill="#f48b94" opacity="0.65" />
        {/* Tiny curled antennae */}
        <path d="M9.5 -5 Q13 -9 14.5 -7.5" fill="none" stroke="#5c3614" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M7.8 -6 Q10.5 -10.5 12.2 -9.5" fill="none" stroke="#5c3614" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </g>
  </g>
);

/**
 * Lush, hand-painted storybook illustration of K. K.'s Café Clover Beehives
 * nestled in a sunlit lavender & clover pollinator garden with gently hovering bees,
 * warm golden honey glow, and floating sparkles.
 */
export const CloverBeehiveIllustration: React.FC<BeekeepingIllustrationProps> = ({
  isHarvestPulse = false,
  honeyCount = 0,
}) => {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full select-none"
      role="img"
      aria-label="K. K.'s painted wooden beehives in a sunlit clover and lavender garden with gently flying honeybees"
    >
      <defs>
        <linearGradient id="bh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff3c9" />
          <stop offset="52%" stopColor="#fef8e4" />
          <stop offset="100%" stopColor="#e7f3dc" />
        </linearGradient>
        <radialGradient id="bh-sun-glow" cx="76%" cy="22%" r="48%">
          <stop offset="0%" stopColor="#ffe58c" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#fde68a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bh-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a7ce8d" />
          <stop offset="60%" stopColor="#82b169" />
          <stop offset="100%" stopColor="#65924f" />
        </linearGradient>
        <linearGradient id="bh-box-cream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="55%" stopColor="#f8ebd0" />
          <stop offset="100%" stopColor="#e8cfa0" />
        </linearGradient>
        <linearGradient id="bh-box-sage" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e3f1e2" />
          <stop offset="60%" stopColor="#c4dec3" />
          <stop offset="100%" stopColor="#a2c4a3" />
        </linearGradient>
        <linearGradient id="bh-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c97a3e" />
          <stop offset="100%" stopColor="#8c4c1f" />
        </linearGradient>
        <linearGradient id="bh-honey" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="bh-honey-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
          <stop offset="65%" stopColor="#fbbf24" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <filter id="bh-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#5c3a16" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Sunlit Garden Sky & Golden Rays */}
      <rect width="320" height="240" fill="url(#bh-sky)" />
      <rect width="320" height="240" fill="url(#bh-sun-glow)" />
      <polygon points="180,0 285,0 175,205 90,205" fill="#fff7d1" opacity="0.34" />
      <polygon points="245,0 320,0 265,205 205,205" fill="#fff3be" opacity="0.24" />

      {/* Cozy White Picket Garden Fence in the background */}
      <g opacity="0.72" fill="#fffbf0" stroke="#c8ab82" strokeWidth="1.2">
        <rect x="0" y="136" width="320" height="6" />
        <rect x="0" y="156" width="320" height="6" />
        {[12, 42, 72, 102, 132, 162, 192, 222, 252, 282, 308].map((fx) => (
          <path key={fx} d={`M${fx} 170 L${fx} 122 L${fx + 8} 114 L${fx + 16} 122 L${fx + 16} 170 Z`} />
        ))}
      </g>

      {/* Rolling Clover & Herb Garden Meadow */}
      <path d="M0 164 Q100 146 205 162 Q272 172 320 156 L320 240 L0 240 Z" fill="url(#bh-meadow)" />
      <path d="M0 184 Q120 170 240 186 Q286 192 320 182 L320 240 L0 240 Z" fill="#709e58" opacity="0.55" />

      {/* Soft Golden Honey Glow behind the main hive */}
      <ellipse cx="152" cy="138" rx="92" ry="70" fill="url(#bh-honey-aura)" className="anim-farm-glow" />

      {/* Ground shadow beneath both hives */}
      <ellipse cx="154" cy="206" rx="108" ry="15" fill="#3f5d2c" opacity="0.28" />

      {/* Secondary Mini Lavender Hive (Back Left) */}
      <g transform="translate(36, 108)" filter="url(#bh-soft-shadow)">
        {/* Wooden stand legs */}
        <rect x="10" y="72" width="7" height="17" rx="2" fill="#7c4a1d" />
        <rect x="55" y="72" width="7" height="17" rx="2" fill="#7c4a1d" />
        <rect x="5" y="68" width="62" height="7" rx="2.5" fill="#9c6129" stroke="#5c3614" strokeWidth="1.2" />
        {/* Painted sage wooden hive boxes */}
        <rect x="10" y="42" width="52" height="27" rx="3" fill="url(#bh-box-sage)" stroke="#4f6d52" strokeWidth="1.4" />
        <rect x="10" y="18" width="52" height="24" rx="3" fill="url(#bh-box-cream)" stroke="#7c542c" strokeWidth="1.4" />
        {/* Recessed wooden handle */}
        <rect x="27" y="26" width="18" height="4" rx="2" fill="#c79b5c" />
        {/* Landing slot */}
        <rect x="24" y="63" width="24" height="4.5" rx="2" fill="#3d220d" />
        {/* Sloped cedar roof */}
        <path d="M2 20 L36 4 L70 20 Z" fill="url(#bh-roof)" stroke="#5c3012" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Little painted daisy emblem */}
        <circle cx="36" cy="54" r="4.5" fill="#fffdf6" stroke="#d8a245" strokeWidth="1" />
        <circle cx="36" cy="54" r="2" fill="#f59e0b" />
      </g>

      {/* Main K. K.'s Café Storybook Beehive (Center) */}
      <g
        transform={`translate(112, 62) scale(${isHarvestPulse ? 1.04 : 1})`}
        style={{ transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)', transformOrigin: '60px 110px' }}
        filter="url(#bh-soft-shadow)"
      >
        {/* Sturdy honey-oak stand */}
        <rect x="14" y="122" width="10" height="24" rx="2.5" fill="#7b481b" stroke="#4a290d" strokeWidth="1.3" />
        <rect x="96" y="122" width="10" height="24" rx="2.5" fill="#7b481b" stroke="#4a290d" strokeWidth="1.3" />
        <rect x="6" y="116" width="108" height="9" rx="3" fill="#a86a2f" stroke="#542f10" strokeWidth="1.4" />

        {/* Bottom Brood Box (Cream wood) */}
        <rect x="14" y="80" width="92" height="37" rx="4" fill="url(#bh-box-cream)" stroke="#7b5026" strokeWidth="1.7" />
        {/* Painted scalloped rose-gold trim */}
        <path d="M18 88 Q32 94 46 88 Q60 94 74 88 Q88 94 102 88" fill="none" stroke="#d69c46" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        {/* Hive entrance & landing board */}
        <rect x="38" y="109" width="44" height="6.5" rx="2.5" fill="#3a200b" />
        <rect x="32" y="114" width="56" height="4.5" rx="2" fill="#c88d48" stroke="#6c4119" strokeWidth="1.1" />

        {/* Middle Honey Super (Soft Sage wood) */}
        <rect x="14" y="45" width="92" height="35" rx="4" fill="url(#bh-box-sage)" stroke="#4c6b50" strokeWidth="1.7" />
        {/* Wooden recessed finger grip */}
        <rect x="46" y="57" width="28" height="5.5" rx="2.5" fill="#89aa8a" stroke="#4c6b50" strokeWidth="1" />
        {/* Cute miniature K. K. honey crown badge */}
        <path d="M51 74 L53 67 L57 70.5 L60 65.5 L63 70.5 L67 67 L69 74 Z" fill="#f6c749" stroke="#8a5416" strokeWidth="1" strokeLinejoin="round" />

        {/* Top Golden Honey Super peeking with glistening comb drip */}
        <rect x="16" y="18" width="88" height="27" rx="4" fill="url(#bh-box-cream)" stroke="#7b5026" strokeWidth="1.7" />
        {/* Warm golden honey bead dripping slightly over rim */}
        <path
          d="M28 45 Q31 55 34 45 M76 45 Q80 58 84 45"
          fill="url(#bh-honey)"
          stroke="#9a520c"
          strokeWidth="0.9"
          className="anim-farm-honey-drip"
        />

        {/* Pitched Storybook Gable Roof */}
        <path
          d="M2 22 L60 1 L118 22 L112 28 L60 10 L8 28 Z"
          fill="url(#bh-roof)"
          stroke="#542b0f"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M12 22 L60 5 L108 22 Z" fill="#b4672f" stroke="#542b0f" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Roof crest flower medallion */}
        <circle cx="60" cy="14" r="5" fill="#fff9db" stroke="#a6691e" strokeWidth="1.1" />
        <circle cx="60" cy="14" r="2.2" fill="#f59e0b" />
      </g>

      {/* Cozy Basket of Golden Honey Jars resting beside the hive (Right) */}
      <g transform="translate(240, 148)" filter="url(#bh-soft-shadow)">
        {/* Glass Honey Jar */}
        <rect x="8" y="16" width="38" height="42" rx="11" fill="#fffdf5" stroke="#854d17" strokeWidth="1.8" />
        <rect
          x="11"
          y={54 - Math.min(32, 16 + honeyCount * 3)}
          width="32"
          height={Math.min(32, 16 + honeyCount * 3)}
          rx="8"
          fill="url(#bh-honey)"
        />
        {/* Glass reflection highlight */}
        <line x1="16" y1="22" x2="16" y2="50" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        {/* Gingham cloth jar bonnet & twine ribbon */}
        <path d="M5 18 Q27 6 49 18 L46 25 Q27 19 8 25 Z" fill="#f7c9d4" stroke="#9e4d62" strokeWidth="1.3" />
        <path d="M11 22 Q27 25 43 22" fill="none" stroke="#b97b32" strokeWidth="2.2" strokeLinecap="round" />
        {/* Tiny parchment label */}
        <rect x="16" y="32" width="22" height="12" rx="3" fill="#fff8e3" stroke="#c8913a" strokeWidth="1" />
        <circle cx="27" cy="38" r="2.5" fill="#f59e0b" />
      </g>

      {/* Foreground Blooming Lavender, Clover & Golden Buttercups */}
      <g className="anim-farm-sway">
        {/* Left Lavender Sprigs */}
        <path d="M22 232 Q26 205 20 184" fill="none" stroke="#487043" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M36 234 Q38 210 42 188" fill="none" stroke="#487043" strokeWidth="2.2" strokeLinecap="round" />
        <g fill="#8b76c9">
          <circle cx="19" cy="186" r="3.4" />
          <circle cx="22" cy="193" r="3.2" />
          <circle cx="18" cy="199" r="3" />
          <circle cx="42" cy="189" r="3.4" />
          <circle cx="40" cy="196" r="3.1" />
          <circle cx="43" cy="203" r="2.9" />
        </g>
        {/* Pink Clover Blossoms */}
        <circle cx="72" cy="212" r="7" fill="#f497b6" stroke="#b95679" strokeWidth="1" />
        <circle cx="72" cy="212" r="3" fill="#fce7f3" />
        <circle cx="96" cy="220" r="6" fill="#f7b2c8" stroke="#b95679" strokeWidth="1" />
      </g>

      {/* Right Wildflower Daisies */}
      <g>
        <path d="M278 232 Q284 214 292 204" fill="none" stroke="#487043" strokeWidth="2" strokeLinecap="round" />
        <circle cx="292" cy="203" r="6.5" fill="#fffdf6" stroke="#d8a245" strokeWidth="1" />
        <circle cx="292" cy="203" r="2.8" fill="#f59e0b" />
        <circle cx="232" cy="222" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
      </g>

      {/* Gently Hovering Storybook Honeybees */}
      <StorybookBee x={74} y={66} scale={0.95} animClass="anim-farm-bee-a" />
      <StorybookBee x={246} y={76} scale={1.05} flipX animClass="anim-farm-bee-b" />
      <StorybookBee x={212} y={134} scale={0.78} flipX animClass="anim-farm-bee-a" />

      {/* Floating Golden Sparkles */}
      <g fill="#fff8d6">
        <path
          d="M102 44 L104 49 L109 51 L104 53 L102 58 L100 53 L95 51 L100 49 Z"
          className="anim-farm-sparkle"
        />
        <path
          d="M236 42 L238 46 L242 48 L238 50 L236 54 L234 50 L230 48 L234 46 Z"
          className="anim-farm-sparkle-delay-1"
        />
        <path
          d="M286 124 L287.5 128 L291.5 129.5 L287.5 131 L286 135 L284.5 131 L280.5 129.5 L284.5 128 Z"
          className="anim-farm-sparkle-delay-2"
        />
      </g>
    </svg>
  );
};

/**
 * Lush, hand-painted storybook illustration of K. K.'s Golden Honey Spinner & Honeycomb Frame
 * dripping warm clover honey into glass jars with chamomile blossoms & a smiling bee helper.
 */
export const HoneySpinnerIllustration: React.FC<BeekeepingIllustrationProps> = ({
  isHarvestPulse = false,
  honeyCount = 0,
}) => {
  const jarFill = Math.min(44, 18 + honeyCount * 3);

  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full select-none"
      role="img"
      aria-label="K. K.'s golden honeycomb frame and wooden honey dipper filling glass clover honey jars on a sunlit table"
    >
      <defs>
        <linearGradient id="hs-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff4cf" />
          <stop offset="55%" stopColor="#fef9e7" />
          <stop offset="100%" stopColor="#f5e3be" />
        </linearGradient>
        <radialGradient id="hs-glow" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.68" />
          <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hs-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf9453" />
          <stop offset="100%" stopColor="#945922" />
        </linearGradient>
        <linearGradient id="hs-comb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="hs-amber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="48%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <filter id="hs-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#693b12" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Sunlit Honey House Wall & Golden Window Beam */}
      <rect width="320" height="240" fill="url(#hs-bg)" />
      <polygon points="35,0 165,0 240,210 95,210" fill="#fffbe6" opacity="0.52" />
      <ellipse cx="160" cy="116" rx="110" ry="78" fill="url(#hs-glow)" className="anim-farm-glow" />

      {/* Warm Honey-Oak Apiary Table */}
      <rect x="0" y="176" width="320" height="64" fill="url(#hs-wood)" />
      <line x1="0" y1="176" x2="320" y2="176" stroke="#6c3d15" strokeWidth="2.5" />
      <line x1="0" y1="181" x2="320" y2="181" stroke="#f0c78d" strokeWidth="1.2" opacity="0.55" />

      {/* Soft Cream & Buttercup Gingham Table Napkin */}
      <path d="M52 178 L268 178 L292 222 L28 222 Z" fill="#fff9e8" stroke="#d8ad62" strokeWidth="1.4" />
      <path d="M62 194 L258 194 M50 208 L270 208" stroke="#f5cf86" strokeWidth="1.6" opacity="0.65" />

      {/* Lifted Wooden Honeycomb Frame (Left-Center) */}
      <g
        transform={`translate(34, 42) rotate(${isHarvestPulse ? -5 : -2} 66 56)`}
        style={{ transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        filter="url(#hs-shadow)"
      >
        {/* Top bar ear handles */}
        <rect x="-8" y="4" width="148" height="10" rx="3.5" fill="#b77735" stroke="#633812" strokeWidth="1.5" />
        {/* Wooden frame outer box */}
        <rect x="4" y="14" width="124" height="92" rx="4" fill="#c98b47" stroke="#633812" strokeWidth="1.7" />
        {/* Golden Honeycomb Sheet inside */}
        <rect x="12" y="21" width="108" height="78" rx="2.5" fill="url(#hs-comb)" stroke="#92400e" strokeWidth="1.2" />

        {/* Hexagonal honeycomb cell pattern */}
        <g fill="none" stroke="#fff7d6" strokeWidth="1.3" opacity="0.72">
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const cx = 24 + col * 20 + (row % 2 === 1 ? 10 : 0);
              const cy = 32 + row * 17;
              if (cx > 112) return null;
              return (
                <polygon
                  key={`${row}-${col}`}
                  points={`${cx},${cy - 7} ${cx + 6},${cy - 3.5} ${cx + 6},${cy + 3.5} ${cx},${cy + 7} ${cx - 6},${cy + 3.5} ${cx - 6},${cy - 3.5}`}
                />
              );
            })
          )}
        </g>

        {/* Glistening Golden Honey Drips hanging off bottom of comb */}
        <g className="anim-farm-honey-drip">
          <path d="M40 105 Q43 122 47 105 Z" fill="url(#hs-amber)" stroke="#92400e" strokeWidth="0.9" />
          <path d="M84 105 Q89 128 94 105 Z" fill="url(#hs-amber)" stroke="#92400e" strokeWidth="0.9" />
          <circle cx="89" cy="133" r="3.2" fill="#f59e0b" />
        </g>
      </g>

      {/* Main Gleaming Glass Honey Jar & Wooden Honey Dipper (Right-Center) */}
      <g
        transform={`translate(182, 86) scale(${isHarvestPulse ? 1.05 : 1})`}
        style={{ transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)', transformOrigin: '46px 76px' }}
        filter="url(#hs-shadow)"
      >
        {/* Wooden Honey Dipper hovering over open jar */}
        <g transform="rotate(24 54 14)" className="anim-farm-bob">
          <rect x="52" y="-32" width="6" height="58" rx="3" fill="#c28340" stroke="#6c3e14" strokeWidth="1.3" />
          <ellipse cx="55" cy="28" rx="13" ry="15" fill="#d4954c" stroke="#6c3e14" strokeWidth="1.4" />
          <line x1="43" y1="22" x2="67" y2="22" stroke="#6c3e14" strokeWidth="1.6" />
          <line x1="42" y1="28" x2="68" y2="28" stroke="#6c3e14" strokeWidth="1.6" />
          <line x1="44" y1="34" x2="66" y2="34" stroke="#6c3e14" strokeWidth="1.6" />
          {/* Flowing golden honey ribbon from dipper into jar */}
          <path
            d="M52 42 Q55 58 51 74"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="4.5"
            strokeLinecap="round"
            className="anim-farm-honey-drip"
          />
        </g>

        {/* Glass Honey Jar Body */}
        <rect x="12" y="42" width="68" height="72" rx="18" fill="#fffdf7" stroke="#7c4a1d" strokeWidth="2.1" />
        {/* Golden Honey Fill */}
        <rect
          x="16"
          y={109 - jarFill}
          width="60"
          height={jarFill}
          rx="13"
          fill="url(#hs-amber)"
        />
        {/* Honey top sheen */}
        <ellipse cx="46" cy={111 - jarFill} rx="27" ry="4.5" fill="#fde68a" opacity="0.72" />
        {/* Glass rim collar */}
        <rect x="20" y="34" width="52" height="11" rx="4" fill="#faf5eb" stroke="#7c4a1d" strokeWidth="1.8" />
        {/* Twine & Parchment K. K. Honey Label */}
        <rect x="23" y="66" width="46" height="26" rx="6" fill="#fff9e6" stroke="#c8923a" strokeWidth="1.3" />
        <text
          x="46"
          y="78"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="800"
          fill="#633812"
        >
          K. K.&apos;s
        </text>
        <text
          x="46"
          y="87"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="700"
          fill="#a16207"
        >
          HONEY
        </text>
        {/* Crisp glass specular gleam */}
        <line x1="22" y1="52" x2="22" y2="98" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
      </g>

      {/* Decorative Chamomile Blossoms on Table */}
      <g>
        <circle cx="54" cy="196" r="8" fill="#fffdf7" stroke="#d8a245" strokeWidth="1.1" />
        <circle cx="54" cy="196" r="3.4" fill="#f59e0b" />
        <circle cx="76" cy="206" r="6" fill="#fffdf7" stroke="#d8a245" strokeWidth="1" />
        <circle cx="76" cy="206" r="2.6" fill="#f59e0b" />
        <circle cx="272" cy="198" r="7" fill="#fffdf7" stroke="#d8a245" strokeWidth="1" />
        <circle cx="272" cy="198" r="3" fill="#f59e0b" />
      </g>

      {/* Friendly Helper Honeybees */}
      <StorybookBee x={182} y={54} scale={0.95} animClass="anim-farm-bee-b" />
      <StorybookBee x={118} y={176} scale={0.82} flipX animClass="anim-farm-bee-a" />

      {/* Floating Golden Sparkles */}
      <g fill="#fff8d6">
        <path
          d="M156 26 L158 31 L163 33 L158 35 L156 40 L154 35 L149 33 L154 31 Z"
          className="anim-farm-sparkle"
        />
        <path
          d="M274 72 L276 76 L280 78 L276 80 L274 84 L272 80 L268 78 L272 76 Z"
          className="anim-farm-sparkle-delay-1"
        />
        <path
          d="M32 136 L33.5 140 L37.5 141.5 L33.5 143 L32 147 L30.5 143 L26.5 141.5 L30.5 140 Z"
          className="anim-farm-sparkle-delay-2"
        />
      </g>
    </svg>
  );
};
