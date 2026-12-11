import React, { useState } from 'react';
import { 
  Trophy, 
  Crown, 
  X, 
  ArrowLeft,
  Sparkles, 
  Gamepad2, 
  RotateCcw, 
  Trash2, 
  Star, 
  Medal,
  Flame,
  Award
} from 'lucide-react';
import { 
  ScoreboardEntry, 
  loadScoreboard, 
  resetScoreboardToDefaults 
} from '../../utils/scoreboard';
import { fetchSharedScoreboard } from '../../utils/syncApi';

interface ScoreboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayGame?: () => void;
  activeBakerName?: string;
}

export const ScoreboardModal: React.FC<ScoreboardModalProps> = ({
  isOpen,
  onClose,
  onPlayGame,
  activeBakerName,
}) => {
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>(() => loadScoreboard());

  // Whenever modal opens, fetch the latest shared global scoreboard across all devices
  React.useEffect(() => {
    if (isOpen) {
      fetchSharedScoreboard().then((entries) => {
        if (entries && entries.length > 0) {
          setScoreboard(entries);
        }
      });
    }

    const handleUpdate = (e: any) => {
      if (Array.isArray(e.detail) && e.detail.length > 0) {
        setScoreboard(e.detail);
      } else {
        setScoreboard(loadScoreboard());
      }
    };
    window.addEventListener('kk-scoreboard-updated', handleUpdate);
    return () => window.removeEventListener('kk-scoreboard-updated', handleUpdate);
  }, [isOpen]);

  if (!isOpen) return null;

  const highestEntry = scoreboard[0];

  const handleReset = () => {
    if (window.confirm('Reset all scoreboard records back to default bakery scores?')) {
      const defaults = resetScoreboardToDefaults();
      setScoreboard(defaults);
      fetch('/api/scoreboard/reset', { method: 'POST' }).catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-stone-200 space-y-4 max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200 relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scoreboard-title"
      >
        
        {/* Header with Back & Close Buttons */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-200 shadow-2xs"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-stone-700 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0 flex-1 px-1">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl shadow-2xs shrink-0 ring-2 ring-amber-200">
              🏆
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 id="scoreboard-title" className="text-base sm:text-lg font-extrabold text-stone-900 font-display truncate">
                  K. K. Café Hall of Fame
                </h3>
                <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 font-bold rounded-full uppercase shrink-0">
                  Scores
                </span>
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                Top Crafters &amp; Mini-Game High Scores
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close scoreboard"
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
            title="Close"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* All-Time Bakery Record Showcase Banner */}
        {highestEntry && (
          <div className="p-3.5 bg-gradient-to-r from-amber-100/90 via-pink-100/80 to-amber-100/90 rounded-2xl border-2 border-amber-300 shadow-xs flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-900 flex items-center justify-center text-xl shadow-xs ring-2 ring-amber-300 shrink-0">
                👑
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-full">
                    All-Time Record
                  </span>
                  <span className="text-[11px] text-stone-600 font-medium">
                    {highestEntry.date}
                  </span>
                </div>
                <div className="text-stone-900 font-extrabold text-sm sm:text-base font-display mt-0.5 truncate">
                  {highestEntry.bakerName} {highestEntry.avatar} &mdash; {highestEntry.score.toLocaleString()} pts
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-pink-700 bg-white/80 px-2.5 py-1 rounded-lg border border-pink-200 block shadow-2xs">
                {highestEntry.treatsAssembled} 🧁 Assembled
              </span>
            </div>
          </div>
        )}

        {/* Scoring Quick Legend */}
        <div className="grid grid-cols-3 gap-2 text-center text-[10px] py-1 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 font-medium">
          <div className="flex items-center justify-center gap-1">
            <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>Combos: Up to 4x pts</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
            <span>Golden Stars: +250</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <Award className="w-3 h-3 text-rose-500" />
            <span>Dodge: Hazards</span>
          </div>
        </div>

        {/* Leaderboard Scrollable Rankings List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[340px]">
          {scoreboard.map((entry, index) => {
            const rank = index + 1;
            const isFirst = rank === 1;
            const isSecond = rank === 2;
            const isThird = rank === 3;

            return (
              <div
                key={entry.id}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  entry.isRecent
                    ? 'bg-pink-50 border-pink-400 ring-2 ring-pink-300 shadow-xs'
                    : isFirst
                    ? 'bg-amber-50/80 border-amber-300 shadow-2xs'
                    : 'bg-white hover:bg-stone-50 border-stone-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank Badge */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                    isFirst
                      ? 'bg-amber-400 text-stone-900 shadow-xs ring-2 ring-amber-300 text-sm'
                      : isSecond
                      ? 'bg-stone-200 text-stone-800 font-bold'
                      : isThird
                      ? 'bg-amber-700/20 text-amber-900 font-bold'
                      : 'bg-stone-100 text-stone-600 font-bold'
                  }`}>
                    {isFirst ? '🥇' : isSecond ? '🥈' : isThird ? '🥉' : `#${rank}`}
                  </div>

                  {/* Baker Details */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm shrink-0">{entry.avatar}</span>
                      <span className="text-xs font-bold text-stone-900 font-display truncate">
                        {entry.bakerName}
                      </span>
                      {entry.isRecent && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-pink-600 text-white rounded-full font-extrabold uppercase animate-pulse">
                          Just Baked!
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500 mt-0.5">
                      <span className="font-semibold text-stone-700">{entry.badge || 'Baker'}</span>
                      <span>·</span>
                      <span>{entry.date}</span>
                    </div>
                  </div>
                </div>

                {/* Score & Assembled */}
                <div className="text-right shrink-0">
                  <span className="text-sm sm:text-base font-extrabold text-pink-700 font-display tabular-nums block">
                    {entry.score.toLocaleString()} <span className="text-[10px] text-stone-500 font-normal">pts</span>
                  </span>
                  <div className="flex items-center justify-end gap-1.5 text-[10px] text-stone-500 mt-0.5">
                    <span>{entry.treatsAssembled} 🧁</span>
                    <span className="text-amber-500">{'★'.repeat(entry.stars || 1)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 border-t border-stone-100">
          <button
            type="button"
            onClick={handleReset}
            className="text-[11px] font-semibold text-stone-400 hover:text-rose-600 transition-colors cursor-pointer flex items-center gap-1 self-start sm:self-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Board Defaults</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {onPlayGame && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPlayGame();
                }}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-extrabold text-stone-900 bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300 hover:from-amber-400 hover:to-amber-500 rounded-xl shadow-xs transition-all hover:scale-103 cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4 text-stone-900" />
                <span>Play Mini-Game Now</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer text-center"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
