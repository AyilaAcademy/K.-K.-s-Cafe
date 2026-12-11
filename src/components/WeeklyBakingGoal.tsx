import React from 'react';
import { 
  Trophy, 
  Sparkles, 
  Flame, 
  CheckCircle2, 
  Plus, 
  Minus, 
  Award,
  Calendar,
  ChefHat,
  ChevronRight
} from 'lucide-react';
import { Treat } from '../types/treat';
import { BakerAccount } from '../utils/storage';

interface WeeklyBakingGoalProps {
  treats: Treat[];
  targetGoal: number;
  activeAccount?: BakerAccount;
  onUpdateTargetGoal: (newGoal: number) => void;
  onStartBake?: (treat: Treat) => void;
  onOpenTreatDetail?: (treat: Treat) => void;
}

/**
 * Helper to compute the ISO date strings for current week (Sunday - Saturday)
 */
function getCurrentWeekRange() {
  const now = new Date();
  const day = now.getDay(); // 0 is Sunday
  
  const start = new Date(now);
  start.setDate(now.getDate() - day);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const startIso = start.toISOString().split('T')[0];
  const endIso = end.toISOString().split('T')[0];

  const startMonth = start.toLocaleDateString(undefined, { month: 'short' });
  const endMonth = end.toLocaleDateString(undefined, { month: 'short' });
  const label = startMonth === endMonth
    ? `${startMonth} ${start.getDate()} – ${end.getDate()}`
    : `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`;

  return { startIso, endIso, label };
}

export const WeeklyBakingGoal: React.FC<WeeklyBakingGoalProps> = ({
  treats,
  targetGoal,
  activeAccount,
  onUpdateTargetGoal,
  onStartBake,
  onOpenTreatDetail,
}) => {
  const { startIso, endIso, label } = getCurrentWeekRange();

  // Find all treats baked during the current week for the ACTIVE baker
  const bakesThisWeek: { treat: Treat; date: string }[] = [];

  if (activeAccount && !activeAccount.isOwner) {
    // Visitor / family account: use activeAccount.bakeHistory
    (activeAccount.bakeHistory || []).forEach((record) => {
      if (record.bakedAt && record.bakedAt >= startIso && record.bakedAt <= endIso) {
        const found = treats.find((t) => t.id === record.treatId);
        if (found) {
          bakesThisWeek.push({ treat: found, date: record.bakedAt });
        } else {
          // Construct minimal treat object if custom/deleted
          bakesThisWeek.push({
            treat: {
              id: record.treatId,
              title: record.treatTitle,
              description: 'Homemade baked treat',
              image: record.treatImage,
              status: 'baked',
              category: 'Cookies & Bars',
              difficulty: 'Super Easy',
              prepTimeMin: 15,
              bakeTimeMin: 20,
              servings: 12,
              baseServings: 12,
              currentMultiplier: 1,
              equipment: [],
              tags: ['Homemade'],
              ingredients: [],
              steps: [],
              reviews: [],
              chefTip: 'Enjoy every bite!',
              bakeCount: 1,
            },
            date: record.bakedAt,
          });
        }
      }
    });
  } else {
    // Chef K. K. (Owner) bakes: check both treats records and K.K.'s bake history
    const accountedTreatIds = new Set<string>();

    (activeAccount?.bakeHistory || []).forEach((record) => {
      if (record.bakedAt && record.bakedAt >= startIso && record.bakedAt <= endIso) {
        const found = treats.find((t) => t.id === record.treatId);
        if (found) {
          bakesThisWeek.push({ treat: found, date: record.bakedAt });
          accountedTreatIds.add(found.id);
        }
      }
    });

    treats.forEach((treat) => {
      if (accountedTreatIds.has(treat.id)) return;

      let bakedThisWeek = false;
      let mostRecentDate = '';

      if (treat.lastBakedDate && treat.lastBakedDate >= startIso && treat.lastBakedDate <= endIso) {
        bakedThisWeek = true;
        mostRecentDate = treat.lastBakedDate;
      }

      if (treat.reviews && treat.reviews.length > 0) {
        treat.reviews.forEach((rev) => {
          if (rev.date && rev.date >= startIso && rev.date <= endIso) {
            bakedThisWeek = true;
            if (!mostRecentDate || rev.date > mostRecentDate) {
              mostRecentDate = rev.date;
            }
          }
        });
      }

      if (!bakedThisWeek && treat.status === 'baked' && (treat.bakeCount || 0) > 0 && !treat.lastBakedDate) {
        bakedThisWeek = true;
        mostRecentDate = 'This Week';
      }

      if (bakedThisWeek) {
        bakesThisWeek.push({ treat, date: mostRecentDate || startIso });
      }
    });
  }

  const completedCount = bakesThisWeek.length;
  const target = Math.max(1, targetGoal || activeAccount?.weeklyBakeGoal || 2);
  const percent = Math.min(100, Math.round((completedCount / target) * 100));
  const isGoalAchieved = completedCount >= target;
  const remaining = Math.max(0, target - completedCount);

  const handleDecreaseGoal = () => {
    if (target > 1) {
      onUpdateTargetGoal(target - 1);
    }
  };

  const handleIncreaseGoal = () => {
    if (target < 14) {
      onUpdateTargetGoal(target + 1);
    }
  };

  return (
    <div className="bg-gradient-to-r from-amber-50/90 via-rose-50/60 to-pink-50/90 rounded-2xl border-2 border-pink-200/90 p-5 shadow-xs space-y-4">
      
      {/* 1. Header with Title, Week Range & Target Stepper */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs transition-colors ${
            isGoalAchieved 
              ? 'bg-amber-500 text-white animate-bounce-once' 
              : 'bg-pink-600 text-white'
          }`}>
            {isGoalAchieved ? <Trophy className="w-5 h-5 text-amber-100" /> : <Flame className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-stone-900 font-display flex items-center gap-1.5">
                <span>{activeAccount?.avatar || '👑'}</span>
                <span>{activeAccount?.bakerName || 'Chef K. K.'}&apos;s Weekly Baking Goal</span>
              </h2>
              {isGoalAchieved && (
                <span className="text-[11px] font-bold px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>Goal Reached!</span>
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>Current Week ({label})</span>
            </p>
          </div>
        </div>

        {/* Target Adjuster */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-end bg-white/80 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-pink-200/80 shadow-2xs">
          <span className="text-xs font-medium text-stone-600">Weekly Target:</span>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDecreaseGoal}
              disabled={target <= 1}
              className="w-6 h-6 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Decrease weekly target"
            >
              <Minus className="w-3 h-3" />
            </button>

            <span className="text-xs font-bold text-stone-900 font-display tabular-nums px-1.5 min-w-[20px] text-center">
              {target} {target === 1 ? 'bake' : 'bakes'}
            </span>

            <button
              onClick={handleIncreaseGoal}
              disabled={target >= 14}
              className="w-6 h-6 rounded-lg bg-pink-100 hover:bg-pink-200 disabled:opacity-40 text-pink-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Increase weekly target"
            >
              <Plus className="w-3 h-3 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Visual Progress Bar & Score */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-900 font-display">Progress:</span>
            <span className="font-bold text-pink-700 tabular-nums">
              {completedCount} of {target} successful {target === 1 ? 'bake' : 'bakes'}
            </span>
          </div>

          <span className="font-bold text-xs text-stone-700 tabular-nums">
            {percent}% completed
          </span>
        </div>

        {/* Visual Progress Bar Track */}
        <div className="w-full h-3 bg-white/90 rounded-full overflow-hidden border border-pink-200/70 p-0.5 shadow-2xs">
          <div
            className={`h-full rounded-full transition-all duration-500 shadow-xs ${
              isGoalAchieved
                ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500'
                : 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Status message */}
        <div className="flex items-center justify-between text-[11px] pt-0.5">
          {isGoalAchieved ? (
            <p className="text-amber-900 font-bold flex items-center gap-1.5">
              <span>🎉 Congratulations, Chef K. K.! You hit your weekly baking goal!</span>
            </p>
          ) : completedCount > 0 ? (
            <p className="text-stone-600">
              🔥 Great rhythm! Just <strong>{remaining} more {remaining === 1 ? 'bake' : 'bakes'}</strong> to reach this week&apos;s goal.
            </p>
          ) : (
            <p className="text-stone-500">
              👩‍🍳 Ready to bake! Select any treat from the board to start your first session of the week.
            </p>
          )}

          {isGoalAchieved && (
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md">
              ★ Star Baker Badge Unlocked
            </span>
          )}
        </div>
      </div>

      {/* 3. Successful Bakes Logged This Week */}
      {bakesThisWeek.length > 0 && (
        <div className="pt-2 border-t border-pink-200/60">
          <span className="text-[11px] font-bold text-stone-700 block mb-2">
            Baked this week ({bakesThisWeek.length}):
          </span>

          <div className="flex flex-wrap gap-2">
            {bakesThisWeek.map(({ treat, date }) => (
              <button
                key={treat.id}
                onClick={() => onOpenTreatDetail?.(treat)}
                className="px-2.5 py-1.5 bg-white/90 hover:bg-white border border-pink-200/80 rounded-xl text-xs flex items-center gap-2 text-stone-800 transition-all shadow-2xs hover:shadow-xs cursor-pointer group"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100 shrink-0" />
                <span className="font-semibold text-stone-900 group-hover:text-pink-700 truncate max-w-[180px]">
                  {treat.title}
                </span>
                <span className="text-[10px] text-stone-400 font-normal">
                  {date}
                </span>
                <ChevronRight className="w-3 h-3 text-stone-300 group-hover:text-stone-600" />
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
