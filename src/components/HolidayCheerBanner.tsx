import React from 'react';
import { Sparkles, Snowflake, Gift, Gamepad2, Heart, Check, X } from 'lucide-react';

interface HolidayCheerBannerProps {
  holidayThemeActive: boolean;
  onToggleHolidayTheme: () => void;
  snowfallEnabled: boolean;
  onToggleSnowfall: () => void;
  onExploreHolidaySpecials: () => void;
  onPlayHolidayGame: () => void;
}

export const HolidayCheerBanner: React.FC<HolidayCheerBannerProps> = ({
  holidayThemeActive,
  onToggleHolidayTheme,
  snowfallEnabled,
  onToggleSnowfall,
  onExploreHolidaySpecials,
  onPlayHolidayGame,
}) => {
  if (!holidayThemeActive) {
    return (
      <aside aria-label="Seasonal announcement" className="bg-gradient-to-r from-emerald-900 via-stone-900 to-rose-950 text-stone-200 text-xs px-4 py-1.5 flex items-center justify-between gap-2 border-b border-white/10 no-print">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm">🎄</span>
            <span className="font-medium text-stone-300">
              Christmas season is here at K. K.&apos;s Café!
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleHolidayTheme}
            className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-emerald-600 to-rose-600 hover:from-emerald-500 hover:to-rose-500 text-white rounded-lg text-xs font-bold shadow-2xs transition-all cursor-pointer hover:scale-103"
          >
            <span>🎄 Turn On Holiday Christmas Theme</span>
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label="Seasonal announcement" className="bg-gradient-to-r from-emerald-950 via-rose-900 to-emerald-950 text-white border-b-2 border-amber-400/80 shadow-md relative overflow-hidden no-print">
      {/* Decorative twinkle lights backdrop */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fef08a_1.5px,transparent_1.5px)] [background-size:24px_24px]" 
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-col md:flex-row items-center justify-between gap-2.5 text-xs relative z-10">
        
        {/* Left: Festive Greeting */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-rose-700/80 border border-amber-300/80 flex items-center justify-center text-sm shadow-xs shrink-0 animate-pulse">
            🎄
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-amber-200 text-sm tracking-wide font-display">
                Merry Christmas &amp; Happy Holidays from K. K.&apos;s Café!
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-600/90 text-amber-100 px-2 py-0.2 rounded-full border border-rose-400">
                Holiday Edition
              </span>
            </div>
            <p className="text-[11px] text-emerald-100/90 truncate hidden sm:block">
              Spiced gingerbread stars, peppermint candy cane bark, and cozy winter baking with Chef K. K.
            </p>
          </div>
        </div>

        {/* Right: Quick Festive Actions & Toggles */}
        <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
          <button
            type="button"
            onClick={onExploreHolidaySpecials}
            className="flex items-center gap-1.5 px-3 py-1 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl font-extrabold text-xs shadow-xs transition-all hover:scale-103 cursor-pointer"
            title="View Christmas Holiday Specials"
          >
            <Gift className="w-3.5 h-3.5 text-rose-800" />
            <span>Holiday Specials</span>
          </button>

          <button
            type="button"
            onClick={onPlayHolidayGame}
            className="flex items-center gap-1.5 px-3 py-1 bg-rose-700 hover:bg-rose-600 text-white rounded-xl font-bold text-xs shadow-xs transition-all hover:scale-103 cursor-pointer border border-rose-500"
            title="Play Mini-Game with Christmas treats"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Holiday Mini-Game</span>
          </button>

          {/* Snowfall Toggle */}
          <button
            type="button"
            onClick={onToggleSnowfall}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              snowfallEnabled
                ? 'bg-white/20 text-white border-white/40 hover:bg-white/30'
                : 'bg-black/30 text-white/70 border-white/10 hover:text-white'
            }`}
            title={snowfallEnabled ? 'Turn off snowfall effect' : 'Turn on snowfall effect'}
          >
            <Snowflake className={`w-3.5 h-3.5 ${snowfallEnabled ? 'text-cyan-200 animate-spin-slow' : 'text-white/50'}`} />
            <span className="hidden sm:inline">Snow:</span>
            <span>{snowfallEnabled ? 'On' : 'Off'}</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={onToggleHolidayTheme}
            className="flex items-center gap-1 px-2 py-1 text-[11px] text-emerald-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            title="Toggle Holiday Christmas theme"
          >
            <span>Christmas Theme</span>
            <span className="text-[10px] text-amber-300 font-bold">✓</span>
          </button>
        </div>

      </div>
    </aside>
  );
};
