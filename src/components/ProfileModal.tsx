import React, { useState, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  Sparkles, 
  User, 
  Thermometer, 
  Check, 
  Users, 
  RotateCcw, 
  AlertTriangle, 
  ShieldCheck, 
  Crown,
  Heart,
  Edit3,
  Download,
  Upload,
  Trophy
} from 'lucide-react';
import { BakerProfile, BakerAccount, BakerRole } from '../utils/storage';
import { KK_CAFE_LOGO } from '../constants/assets';
import {
  getHolidayTheme,
  HOLIDAY_THEME_LIST,
  HolidayThemeId
} from '../constants/holidayThemes';

interface ProfileModalProps {
  profile: BakerProfile;
  activeAccount?: BakerAccount;
  onClose: () => void;
  onSave: (profile: BakerProfile) => void;
  onOpenAccountSwitcher?: () => void;
  onEditKkAccount?: () => void;
  onResetStudio?: () => void;
  onResetActiveAccount?: () => void;
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
  onSelectHolidayTheme?: (themeId: HolidayThemeId) => void;
  snowfallEnabled?: boolean;
  onToggleSnowfall?: () => void;
  bakedCount?: number;
  completedCardsCount?: number;
  plannedCount?: number;
  bestGameScore?: number;
  onExportBackup?: () => void;
  onImportBackup?: (file: File) => Promise<{ ok: boolean; message: string }>;
}

const AVATAR_OPTIONS = ['👑', '👩‍🍳', '🧁', '🍪', '🍓', '🐻', '🪄', '⭐', '🍩', '🍫', '🌸', '🎂', '🥞', '🥐', '🍒', '🍯'];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  activeAccount,
  onClose,
  onSave,
  onOpenAccountSwitcher,
  onEditKkAccount,
  onResetStudio,
  onResetActiveAccount,
  isHolidayTheme = true,
  holidayThemeId,
  onSelectHolidayTheme,
  snowfallEnabled = true,
  onToggleSnowfall,
  bakedCount = 0,
  completedCardsCount = 0,
  plannedCount = 0,
  bestGameScore = 0,
  onExportBackup,
  onImportBackup,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const isCoOwnerOrKk = 
    activeAccount?.isOwner === true || 
    activeAccount?.role === 'co-owner' || 
    activeAccount?.id === 'account-kk' || 
    activeAccount?.id === 'account-ashley';

  const isKkAccount = activeAccount?.isOwner || activeAccount?.id === 'account-kk' || profile.role === 'owner';
  const isGuestAccount = activeAccount?.id === 'account-guest' || activeAccount?.role === 'guest';

  const [bakerName, setBakerName] = useState(profile.bakerName || (isKkAccount ? 'Chef K. K.' : 'Baker'));
  const [avatar, setAvatar] = useState(profile.avatar || (isKkAccount ? '👑' : '🧁'));
  const [role, setRole] = useState<BakerRole>(profile.role || (isKkAccount ? 'owner' : 'guest'));
  const [tagline, setTagline] = useState(profile.tagline || (isKkAccount ? 'Head Chef & Founder of K. K. Café' : ''));
  const [tempUnit, setTempUnit] = useState<'F' | 'C'>(profile.tempUnit || 'F');
  const [weeklyGoal, setWeeklyGoal] = useState<number>(profile.weeklyBakeGoal || 2);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetType, setResetType] = useState<'all' | 'account'>('all');
  const [backupMessage, setBackupMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const bakerBadges = [
    {
      id: 'first-bake',
      emoji: '🧁',
      title: 'First Bake',
      hint: 'Complete 1 treat',
      unlocked: bakedCount >= 1 || completedCardsCount >= 1,
    },
    {
      id: 'kitchen-star',
      emoji: '⭐',
      title: 'Kitchen Star',
      hint: 'Bake 3+ treats',
      unlocked: bakedCount >= 3 || completedCardsCount >= 3,
    },
    {
      id: 'photo-keeper',
      emoji: '📸',
      title: 'Memory Keeper',
      hint: 'Save a Treat Card',
      unlocked: completedCardsCount >= 1,
    },
    {
      id: 'game-champ',
      emoji: '🎮',
      title: 'Arcade Baker',
      hint: 'Score 1,000+ pts',
      unlocked: bestGameScore >= 1000,
    },
    {
      id: 'pro-gamer',
      emoji: '🔥',
      title: 'Combo Pro',
      hint: 'Score 3,000+ pts',
      unlocked: bestGameScore >= 3000,
    },
    {
      id: 'master-planner',
      emoji: '📅',
      title: 'Super Planner',
      hint: 'Plan 2+ treats',
      unlocked: plannedCount >= 2,
    },
  ];
  const unlockedBadgeCount = bakerBadges.filter((b) => b.unlocked).length;

  const handleBackupFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportBackup) return;
    const result = await onImportBackup(file);
    setBackupMessage({ ok: result.ok, text: result.message });
    if (backupInputRef.current) {
      backupInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      id: activeAccount?.id || profile.id,
      bakerName: bakerName.trim() || (isKkAccount ? 'Chef K. K.' : 'Baker'),
      avatar,
      role: isKkAccount ? 'owner' : role,
      tagline: tagline.trim(),
      tempUnit,
      weeklyBakeGoal: Math.max(1, weeklyGoal),
    });
    onClose();
  };

  const handleConfirmReset = () => {
    if (resetType === 'all' && onResetStudio) {
      onResetStudio();
    } else if (resetType === 'account' && onResetActiveAccount) {
      onResetActiveAccount();
    }
    setShowResetConfirm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150 my-auto overflow-hidden">
        
        {/* Sticky Header with Prominent Back and Visible X Close Buttons */}
        <div className="shrink-0 bg-white/95 backdrop-blur-md px-4 py-3 border-b border-stone-100 flex items-center justify-between gap-2 z-30">
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-200 shadow-2xs"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-stone-700 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 min-w-0 flex-1 px-1">
            <div className="w-7 h-7 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-sm shrink-0">
              {avatar}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-bold text-stone-900 font-display truncate">
                {isKkAccount ? "Chef K. K.'s Account" : `${profile.bakerName}'s Profile`}
              </h3>
              <p className="text-[10px] text-stone-500 truncate">
                {isKkAccount ? "Shared Studio Owner · Settings" : "Personal settings & baking preferences"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
            title="Close"
            aria-label="Close profile settings"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">

        {/* Brand Banner */}
        <div className="flex flex-col items-center justify-center p-3 mb-3 bg-gradient-to-br from-pink-50 to-amber-50 rounded-2xl border border-pink-200/80 text-center">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.35)] ring-2 ring-pink-300 mb-1 bg-pink-100">
            <img
              src={KK_CAFE_LOGO}
              alt="K. K. Café"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-1.5 justify-center">
            <span className="text-xs font-bold text-stone-900 font-display">K. K. Café Official Studio</span>
            {isKkAccount && <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />}
          </div>
          <span className="text-[10px] text-pink-700 font-medium">
            {isKkAccount ? "Head Chef Account · Managed by K. K. & You" : `Active Account: ${profile.bakerName}`}
          </span>
        </div>

        {/* Shortcut to Edit K.K.'s account ONLY if current user is Co-Owner or Owner */}
        {!isKkAccount && isCoOwnerOrKk && onEditKkAccount && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditKkAccount();
            }}
            className="w-full mb-3 py-2 px-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <Crown className="w-3.5 h-3.5 text-amber-600" />
            <span>👑 Make Changes to Chef K. K.&apos;s Account</span>
          </button>
        )}

        {/* Protection Notice for Guests & Visiting Bakers */}
        {!isKkAccount && !isCoOwnerOrKk && (
          <div className="w-full mb-3 p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-[11px] text-stone-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-pink-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-800">Visiting / Personal Baker Account</span>
              <p className="text-[10px] text-stone-500 mt-0.5">
                Chef K. K.&apos;s owner profile is protected. You can freely view the bakery calendar, recipes, and milestones, and customize your own baker profile here!
              </p>
            </div>
          </div>
        )}

        {onOpenAccountSwitcher && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccountSwitcher();
            }}
            className="w-full mb-3 py-2 px-3 bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <Users className="w-4 h-4 text-pink-600" />
            <span>👥 Switch or Manage All Baker Accounts</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {isKkAccount ? "Chef K. K. Display Name" : "Baker Name"}
            </label>
            <input
              type="text"
              value={bakerName}
              onChange={(e) => setBakerName(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-stone-300 rounded-xl font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>

          {/* Role (for non-owner accounts) */}
          {!isKkAccount && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Your Role in the Kitchen
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRole('co-owner')}
                  className={`p-1.5 text-[11px] font-semibold rounded-lg border text-left flex items-center gap-1 cursor-pointer ${
                    role === 'co-owner'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 text-indigo-600" />
                  <span>Co-Owner (Me)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('family')}
                  className={`p-1.5 text-[11px] font-semibold rounded-lg border text-left flex items-center gap-1 cursor-pointer ${
                    role === 'family'
                      ? 'bg-pink-50 border-pink-500 text-pink-900 font-bold'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  <Heart className="w-3 h-3 text-pink-600" />
                  <span>Family Baker</span>
                </button>
              </div>
            </div>
          )}

          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Baker Avatar Icon
            </label>
            <div className="grid grid-cols-8 gap-1 p-1.5 bg-stone-50 rounded-xl border border-stone-200">
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatar(emoji)}
                  className={`h-7 rounded-lg flex items-center justify-center text-base transition-all cursor-pointer ${
                    avatar === emoji
                      ? 'bg-pink-500 text-white scale-110 shadow-xs ring-2 ring-pink-300'
                      : 'hover:bg-white text-stone-800'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Tagline / Bio */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Bio / Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Loves crispy treats & cherry cupcakes"
              className="w-full px-3 py-1.5 text-xs border border-stone-300 rounded-xl text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
            />
          </div>

          {/* Temperature Scale */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Oven Temperature Scale
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTempUnit('F')}
                className={`py-1.5 px-3 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                  tempUnit === 'F'
                    ? 'bg-pink-600 border-pink-600 text-white shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Fahrenheit (°F)
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('C')}
                className={`py-1.5 px-3 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                  tempUnit === 'C'
                    ? 'bg-pink-600 border-pink-600 text-white shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Celsius (°C)
              </button>
            </div>
          </div>

          {/* Weekly Baking Goal */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Weekly Baking Goal (Bakes / Week)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setWeeklyGoal(g)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                    weeklyGoal === g
                      ? 'bg-pink-600 border-pink-600 text-white shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Holiday Theme Picker & Screen Effects */}
          {(onSelectHolidayTheme || onToggleSnowfall) && (
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-900">
                  {activeTheme.emoji} Holiday Theme
                </span>
                <span className="text-[11px] font-medium text-stone-500">
                  Active: {activeTheme.name}
                </span>
              </div>

              {onSelectHolidayTheme && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {HOLIDAY_THEME_LIST.map((themeOption) => {
                    const isSelected = themeOption.id === activeTheme.id;
                    return (
                      <button
                        key={themeOption.id}
                        type="button"
                        onClick={() => onSelectHolidayTheme(themeOption.id)}
                        className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                          isSelected
                            ? 'bg-stone-900 border-stone-900 text-white shadow-2xs'
                            : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-100'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm leading-none shrink-0">{themeOption.emoji}</span>
                          <span className="text-[11px] font-semibold truncate">{themeOption.shortName}</span>
                        </span>
                        <span className="flex items-center -space-x-1 shrink-0" aria-hidden="true">
                          {themeOption.swatches.slice(0, 2).map((hex, i) => (
                            <span
                              key={i}
                              className="w-2.5 h-2.5 rounded-full border border-white/80"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {onToggleSnowfall && activeTheme.particleKind !== 'none' && (
                <button
                  type="button"
                  onClick={onToggleSnowfall}
                  className={`w-full py-1.5 px-3 text-xs font-semibold rounded-xl border transition-colors cursor-pointer flex items-center justify-between ${
                    snowfallEnabled
                      ? 'bg-emerald-700 border-emerald-700 text-white shadow-2xs'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span>{activeTheme.particleLabel} Effects</span>
                  <span>{snowfallEnabled ? 'On' : 'Off'}</span>
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-b border-stone-100 pb-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-2xs cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>

        {/* Kid Baker Badges & Trophies Showcase */}
        <div className="p-3 bg-gradient-to-br from-amber-50/80 via-pink-50/50 to-white border border-amber-200/80 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500 fill-amber-300" />
              <span className="text-xs font-extrabold text-stone-900 font-display">
                Baker Badges &amp; Trophies
              </span>
            </div>
            <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
              {unlockedBadgeCount}/{bakerBadges.length} Unlocked
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {bakerBadges.map((badge) => (
              <div
                key={badge.id}
                className={`p-2 rounded-xl border text-center transition-all ${
                  badge.unlocked
                    ? 'bg-white border-amber-300 shadow-2xs'
                    : 'bg-stone-100/70 border-stone-200/80 opacity-60 grayscale'
                }`}
              >
                <div className="text-xl leading-none mb-1">{badge.emoji}</div>
                <div className="text-[11px] font-bold text-stone-900 leading-tight truncate">
                  {badge.title}
                </div>
                <div className="text-[9px] font-medium text-stone-500 leading-tight mt-0.5">
                  {badge.unlocked ? 'Unlocked!' : badge.hint}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* One-Click Family Backup & Restore */}
        {(onExportBackup || onImportBackup) && (
          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-800">
                💾 Family Recipe &amp; Photo Backup
              </span>
              <span className="text-[10px] text-stone-500">Save or restore anytime</span>
            </div>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleBackupFileChange}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              {onExportBackup && (
                <button
                  type="button"
                  onClick={() => {
                    onExportBackup();
                    setBackupMessage({
                      ok: true,
                      text: 'Family backup file downloaded safely!',
                    });
                  }}
                  className="py-2 px-3 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Download Backup</span>
                </button>
              )}
              {onImportBackup && (
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  className="py-2 px-3 bg-white hover:bg-pink-50 text-pink-900 border border-pink-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Upload className="w-3.5 h-3.5 text-pink-600" />
                  <span>Restore Backup</span>
                </button>
              )}
            </div>
            {backupMessage && (
              <div
                className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border ${
                  backupMessage.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {backupMessage.text}
              </div>
            )}
          </div>
        )}

        {/* Studio Reset Section */}
        <div className="pt-2.5">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
            <span className="font-semibold text-stone-700 text-[11px]">Kitchen &amp; Studio Reset</span>
            <span className="text-[10px] text-stone-400">Restore fresh state</span>
          </div>

          {!showResetConfirm ? (
            <div className="flex flex-col gap-1">
              {isCoOwnerOrKk && (
                <button
                  type="button"
                  onClick={() => {
                    setResetType('all');
                    setShowResetConfirm(true);
                  }}
                  className="w-full py-1.5 px-3 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                  <span>Reset Studio to Bakery Defaults</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setResetType('account');
                  setShowResetConfirm(true);
                }}
                className="w-full py-1 px-3 text-[11px] font-medium text-stone-600 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer text-center"
              >
                Reset current account bakes &amp; groceries only
              </button>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-stone-800 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-stone-900">
                    {resetType === 'all'
                      ? 'Reset Studio to Fresh Bakery Defaults?'
                      : 'Reset Current Account Bakes?'}
                  </h4>
                  <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                    {resetType === 'all' ? (
                      <>
                        <strong>What happens:</strong> Official K. K. Café recipes, Chef K. K. and Guest accounts are restored to original state. Pantry checks, extra notes, and mini-game levels will reset to start.
                      </>
                    ) : (
                      <>
                        <strong>What happens:</strong> Clears current bakes, favorite tags, and grocery checklist for <em>{profile.bakerName}</em> while keeping shared recipes safe.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-1.5 px-3 text-xs font-semibold text-stone-600 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="flex-1 py-1.5 px-3 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-2xs cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>

        </div>

        {/* Bottom Back Button Footer */}
        <div className="shrink-0 bg-stone-50 px-4 py-2.5 border-t border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-stone-600 stroke-[2.5]" />
            <span>Back to Studio</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-stone-500 hover:text-stone-700 px-2 py-1"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
