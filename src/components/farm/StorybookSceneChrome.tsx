import React from 'react';

interface HangingDriedHerbsBeamProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  variant?: 'workbench' | 'barn';
}

/**
 * Rustic overhead cedar beam with storybook hanging dried herb bundles
 * (lavender, rosemary, sage, chamomile) tied with twine.
 */
export const HangingDriedHerbsBeam: React.FC<HangingDriedHerbsBeamProps> = ({
  title,
  subtitle,
  rightSlot,
  variant = 'workbench',
}) => {
  return (
    <div className="relative overflow-hidden">
      {/* Overhead Cedar Timber Beam */}
      <div className="farm-wood-beam relative px-5 sm:px-6 pt-4 pb-4 border-b-2 border-[#47260d] shadow-xs">
        {/* Subtle sunlit highlight along top timber bevel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-amber-200/35" />
        {/* Warm sunlit barn-window glow washing across beam */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-200/20 via-transparent to-amber-100/10" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#fffaf0] font-storybook tracking-tight drop-shadow-xs">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-amber-100/90 mt-0.5 leading-snug max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      </div>

      {/* Hanging Dried Herb Bundles & Twine Garland draped right below the beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-9 sm:h-11 w-full overflow-hidden -mb-2 z-10"
      >
        <svg
          viewBox="0 0 960 54"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-full"
        >
          {/* Rustic Twine Swag */}
          <path
            d="M0 4 Q160 16 320 5 Q480 17 640 5 Q800 16 960 4"
            fill="none"
            stroke="#9a6b3d"
            strokeWidth="2"
            strokeDasharray="4 2"
          />

          {/* Bundle 1: Dried Lavender (Left) */}
          <g transform="translate(82, 4)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#784d27" strokeWidth="1.6" />
            <path d="M-2 10 L-8 38 M0 10 L0 41 M2 10 L8 37" stroke="#5e7d4b" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="-5" y="13" width="10" height="3.5" rx="1.5" fill="#c28e54" />
            <g fill="#7e6bb5">
              <circle cx="-7" cy="31" r="2.6" />
              <circle cx="-9" cy="37" r="2.4" />
              <circle cx="0" cy="33" r="2.8" />
              <circle cx="0" cy="40" r="2.6" />
              <circle cx="7" cy="31" r="2.6" />
              <circle cx="9" cy="37" r="2.4" />
            </g>
            <g fill="#a594d4">
              <circle cx="-5" cy="34" r="1.9" />
              <circle cx="4" cy="35" r="1.9" />
            </g>
          </g>

          {/* Bundle 2: Dried Sage Leaves */}
          <g transform="translate(238, 8)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#784d27" strokeWidth="1.6" />
            <rect x="-5" y="10" width="10" height="3.5" rx="1.5" fill="#c28e54" />
            <ellipse cx="-7" cy="24" rx="4.5" ry="10" transform="rotate(16 -7 24)" fill="#7d9d70" stroke="#4d6842" strokeWidth="1.1" />
            <ellipse cx="0" cy="27" rx="4.5" ry="11" fill="#8fae82" stroke="#4d6842" strokeWidth="1.1" />
            <ellipse cx="7" cy="24" rx="4.5" ry="10" transform="rotate(-16 7 24)" fill="#6f8f63" stroke="#4d6842" strokeWidth="1.1" />
          </g>

          {/* Bundle 3: Golden Chamomile & Rosemary (Center-Left) */}
          <g transform="translate(415, 7)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#784d27" strokeWidth="1.6" />
            <path d="M-2 10 L-10 35 M0 10 L0 39 M2 10 L10 35" stroke="#5b7a49" strokeWidth="1.7" strokeLinecap="round" />
            <rect x="-5" y="12" width="10" height="3.5" rx="1.5" fill="#b97f43" />
            <g>
              <circle cx="-10" cy="34" r="4" fill="#fffdf5" stroke="#d9a441" strokeWidth="1" />
              <circle cx="-10" cy="34" r="1.8" fill="#eab308" />
              <circle cx="0" cy="38" r="4.2" fill="#fffdf5" stroke="#d9a441" strokeWidth="1" />
              <circle cx="0" cy="38" r="1.9" fill="#eab308" />
              <circle cx="10" cy="34" r="4" fill="#fffdf5" stroke="#d9a441" strokeWidth="1" />
              <circle cx="10" cy="34" r="1.8" fill="#eab308" />
            </g>
          </g>

          {/* Bundle 4: Rosemary Sprig (Center-Right) */}
          <g transform="translate(592, 6)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#784d27" strokeWidth="1.6" />
            <rect x="-5" y="12" width="10" height="3.5" rx="1.5" fill="#c28e54" />
            <path
              d="M0 15 L0 41 M0 20 L-8 25 M0 20 L8 25 M0 27 L-9 32 M0 27 L9 32 M0 34 L-7 39 M0 34 L7 39"
              stroke="#4d7343"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* Bundle 5: Dried Lavender or Wheat Sheaf (Right) */}
          <g transform="translate(762, 8)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#784d27" strokeWidth="1.6" />
            <rect x="-5" y="11" width="10" height="3.5" rx="1.5" fill="#c28e54" />
            {variant === 'barn' ? (
              <g>
                <path d="M-2 14 L-9 39 M0 14 L0 41 M2 14 L9 39" stroke="#b98636" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="-8" cy="32" rx="2.6" ry="5" transform="rotate(15 -8 32)" fill="#eab308" />
                <ellipse cx="0" cy="34" rx="2.8" ry="5.5" fill="#f59e0b" />
                <ellipse cx="8" cy="32" rx="2.6" ry="5" transform="rotate(-15 8 32)" fill="#eab308" />
              </g>
            ) : (
              <g>
                <path d="M-2 14 L-8 38 M0 14 L0 40 M2 14 L8 38" stroke="#5e7d4b" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="-7" cy="32" r="2.6" fill="#7e6bb5" />
                <circle cx="0" cy="36" r="2.8" fill="#8b76c2" />
                <circle cx="7" cy="32" r="2.6" fill="#7e6bb5" />
              </g>
            )}
          </g>

          {/* Bundle 6: Sage & Thyme (Far Right) */}
          <g transform="translate(888, 5)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#784d27" strokeWidth="1.6" />
            <rect x="-4.5" y="10" width="9" height="3.5" rx="1.5" fill="#b97f43" />
            <ellipse cx="-6" cy="24" rx="4" ry="9" transform="rotate(15 -6 24)" fill="#7d9d70" stroke="#4d6842" strokeWidth="1" />
            <ellipse cx="0" cy="26" rx="4" ry="10" fill="#8fae82" stroke="#4d6842" strokeWidth="1" />
            <ellipse cx="6" cy="24" rx="4" ry="9" transform="rotate(-15 6 24)" fill="#6f8f63" stroke="#4d6842" strokeWidth="1" />
          </g>
        </svg>
      </div>
    </div>
  );
};

interface RusticPantryShelfHeaderProps {
  cowMilkCount: number;
  title?: string;
}

/**
 * Cozy rustic wall shelf vignette featuring an illustrated vintage glass milk bottle,
 * butter crock, ceramic pitcher, and golden honey pot.
 */
export const RusticPantryShelfHeader: React.FC<RusticPantryShelfHeaderProps> = ({
  cowMilkCount,
  title = "Storybook Play Pantry Shelf",
}) => {
  const cowFillHeight = Math.min(20, 6 + cowMilkCount * 3);

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
      <div>
        <h3 className="text-sm sm:text-base font-bold text-[#3c2310] font-storybook">
          {title}
        </h3>
        <p className="text-[11px] font-medium text-[#735133]">
          Ev&apos;s Meadowfarm milk, K. K.&apos;s Café clover honey, churned butter &amp; stone-milled wheat — just for hands-on play
        </p>
      </div>

      {/* Illustrated Glass Milk Bottle, Butter Crock & Honey Pot resting on a mini wood rail */}
      <div className="flex items-end shrink-0" aria-hidden="true">
        <svg viewBox="0 0 190 50" className="w-40 h-10 sm:w-48 sm:h-12">
          {/* Rustic mini shelf ledge */}
          <rect x="4" y="42" width="182" height="6" rx="2.5" fill="#b57435" stroke="#6c3f18" strokeWidth="1.5" />
          <line x1="12" y1="44.5" x2="178" y2="44.5" stroke="#e2b47c" strokeWidth="1" opacity="0.65" />

          {/* Glass Cow Milk Bottle */}
          <g transform="translate(18, 4)">
            <rect x="3" y="11" width="18" height="27" rx="5" fill="#ffffff" stroke="#7c5636" strokeWidth="1.6" />
            <rect
              x="5"
              y={36 - cowFillHeight}
              width="14"
              height={cowFillHeight}
              rx="3"
              fill="#fff9db"
            />
            <rect x="7" y="4" width="10" height="8" rx="2" fill="#f5f5f4" stroke="#7c5636" strokeWidth="1.5" />
            <rect x="6" y="2" width="12" height="3.5" rx="1.5" fill="#c75b3f" />
            <line x1="7" y1="15" x2="7" y2="33" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
          </g>

          {/* Cream Stoneware Butter Crock */}
          <g transform="translate(56, 12)">
            <rect x="2" y="8" width="28" height="22" rx="6" fill="#faf5eb" stroke="#7a5434" strokeWidth="1.7" />
            <rect x="2" y="19" width="28" height="11" rx="4" fill="#c98f55" stroke="#7a5434" strokeWidth="1.5" />
            <rect x="0" y="5" width="32" height="5" rx="2.5" fill="#e8dcc8" stroke="#7a5434" strokeWidth="1.5" />
            <circle cx="16" cy="4" r="3" fill="#c98f55" stroke="#7a5434" strokeWidth="1.4" />
          </g>

          {/* Glazed Sage Ceramic Pitcher */}
          <g transform="translate(120, 8)">
            <path d="M8 10 Q2 24 6 34 L24 34 Q28 24 22 10 Z" fill="#e6efe6" stroke="#4d6d55" strokeWidth="1.7" />
            <path d="M22 15 Q31 15 30 23 Q29 29 24 28" fill="none" stroke="#4d6d55" strokeWidth="2" strokeLinecap="round" />
            <path d="M7 10 Q15 6 23 10" fill="#d3e3d4" stroke="#4d6d55" strokeWidth="1.6" />
          </g>

          {/* Golden Honey Pot & Terracotta Herb Crock */}
          <g transform="translate(164, 14)">
            <ellipse cx="16" cy="18" rx="13" ry="11" fill="#f6c756" stroke="#8c5419" strokeWidth="1.6" />
            <path d="M7 12 Q16 16 25 12" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
            <rect x="8" y="6" width="16" height="4.5" rx="2" fill="#fffbeb" stroke="#8c5419" strokeWidth="1.4" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/**
 * Soft gingham cloth valance/runner edge used to bring cozy farmhouse warmth
 * without visual clutter.
 */
export const GinghamClothTrim: React.FC<{ tone?: 'sage' | 'rose'; className?: string }> = ({
  tone = 'sage',
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`h-3 w-full border-y border-amber-900/15 ${
      tone === 'sage' ? 'farm-gingham-sage' : 'farm-gingham-rose'
    } ${className}`}
  />
);
