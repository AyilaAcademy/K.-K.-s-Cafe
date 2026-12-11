import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Calendar as CalendarIcon,
  BookHeart,
  Plus,
  ListOrdered,
  Bell,
  BellRing,
  ChevronDown,
  Users,
  Gamepad2,
  Settings,
  MessageSquare,
  Share2,
  Cloud,
  LogIn,
  Sprout,
  Palette,
  UtensilsCrossed,
  Check
} from 'lucide-react';
import { User } from 'firebase/auth';
import { BakerProfile, BakerAccount } from '../utils/storage';
import { KK_CAFE_LOGO } from '../constants/assets';
import { PWAInstallButton } from './PWAInstallButton';
import { ShareModal } from './ShareModal';
import {
  getHolidayTheme,
  HOLIDAY_THEME_LIST,
  HolidayThemeId
} from '../constants/holidayThemes';

export type ActiveTab = 'plan' | 'recipes' | 'board' | 'calendar' | 'grocery' | 'scrapbook' | 'game' | 'community' | 'farm' | 'paint' | 'orderup';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onPlanNewTreat: () => void;
  profile: BakerProfile;
  activeAccount?: BakerAccount;
  onOpenProfile: () => void;
  onOpenAccountSwitcher?: () => void;
  onEditKkProfile?: () => void;
  onSwitchToOwner?: () => void;
  onOpenAdvisor: () => void;
  plannedCount: number;
  onOpenNotifications?: () => void;
  upcomingNotificationsCount?: number;
  hasAlertToday?: boolean;
  onOpenScoreboard?: () => void;
  onOpenShare?: () => void;
  onOpenLogoPhoto?: () => void;
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
  onSelectHolidayTheme?: (themeId: HolidayThemeId) => void;
  effectsEnabled?: boolean;
  onToggleEffects?: () => void;
  firebaseUser?: User | null;
  isFirebaseAdmin?: boolean;
  onGoogleSignIn?: () => void;
  authLoading?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onPlanNewTreat,
  profile,
  activeAccount,
  onOpenProfile,
  onOpenAccountSwitcher,
  onEditKkProfile,
  onSwitchToOwner,
  onOpenAdvisor,
  plannedCount,
  onOpenNotifications,
  upcomingNotificationsCount = 0,
  hasAlertToday = false,
  onOpenScoreboard,
  onOpenShare,
  onOpenLogoPhoto,
  isHolidayTheme = true,
  holidayThemeId,
  onSelectHolidayTheme,
  effectsEnabled = true,
  onToggleEffects,
  firebaseUser,
  isFirebaseAdmin = false,
  onGoogleSignIn,
  authLoading = false,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const themedIsHoliday = activeTheme.id !== 'everyday';

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isProfileMenuOpen && !isThemeMenuOpen) return;

    const handleOutsidePress = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (isProfileMenuOpen && profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }
      if (isThemeMenuOpen && themeMenuRef.current && !themeMenuRef.current.contains(target)) {
        setIsThemeMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
        setIsThemeMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsidePress);
    document.addEventListener('touchstart', handleOutsidePress);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsidePress);
      document.removeEventListener('touchstart', handleOutsidePress);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isProfileMenuOpen, isThemeMenuOpen]);

  const handleOpenShare = () => {
    setIsProfileMenuOpen(false);
    if (onOpenShare) {
      onOpenShare();
    } else {
      setIsShareModalOpen(true);
    }
  };

  const isPlanHubTab =
    activeTab === 'plan' ||
    activeTab === 'recipes' ||
    activeTab === 'calendar' ||
    activeTab === 'grocery' ||
    activeTab === 'community' ||
    activeTab === 'board';

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md border-b shadow-xs no-print transition-colors ${activeTheme.headerSurface}`}>
      {/* ──────────────── BAR 1: TOP BAR (Brand + Ask AI + Share & Install Grouped) ──────────────── */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Brand Wordmark with K. K.'s Café Logo */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onOpenLogoPhoto?.()}
            title="Tap to view enlarged photo"
            aria-label="View enlarged K. K.'s Café app icon photo"
            className={`relative w-10 h-10 rounded-full border-2 transition-all hover:scale-108 active:scale-95 shrink-0 ring-offset-1 cursor-zoom-in focus:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-400 ${activeTheme.logoRing}`}
          >
            <div className="w-full h-full rounded-full overflow-hidden">
              <img
                src={KK_CAFE_LOGO}
                alt="K. K.'s Café Treat Planner"
                className="w-full h-full object-cover"
              />
            </div>
            {activeTheme.mascotEmoji && (
              <span className="absolute -top-2.5 -right-2 text-base select-none drop-shadow-xs" title={activeTheme.name}>
                {activeTheme.mascotEmoji}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('recipes')}
            className="text-left group cursor-pointer focus:outline-hidden min-w-0"
          >
            <div className="flex items-center gap-1.5">
              <span className={`text-sm sm:text-xl font-black tracking-tight font-display leading-none truncate ${activeTheme.brandTitleText}`}>
                K. K.&apos;s Café Treat Planner
              </span>
              {themedIsHoliday && (
                <span className="text-xs sm:text-sm shrink-0" title={`${activeTheme.name} Theme`}>
                  {activeTheme.emoji}
                </span>
              )}
            </div>
            <span className={`text-[11px] font-bold block mt-0.5 truncate ${activeTheme.brandSubText}`}>
              {`${profile.bakerName}'s ${activeTheme.studioLabel}`}
            </span>
          </button>
        </div>

        {/* Top Bar Actions: Ask AI + Share/Install + Cloud + Account (Ashley) + Theme Picker/Settings/Alerts */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Ask AI / Chef Sparkle Button */}
          <button
            onClick={onOpenAdvisor}
            title="Ask Chef Sparkle Baking Advisor"
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-semibold border rounded-xl transition-all cursor-pointer shadow-2xs hover:scale-102 whitespace-nowrap shrink-0 ${activeTheme.askAiBtn}`}
          >
            <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeTheme.askAiIcon}`} />
            <span className="hidden lg:inline">Ask AI</span>
          </button>

          {/* Share & Install Grouped Together (kept on wider screens) */}
          <div className={`hidden sm:flex items-center gap-1 p-0.5 rounded-xl border shrink-0 ${activeTheme.headerGroupSurface}`}>
            <button
              onClick={() => {
                if (onOpenShare) {
                  onOpenShare();
                } else {
                  setIsShareModalOpen(true);
                }
              }}
              title="Share K. K.'s Café App with Others"
              className={`flex items-center gap-1 px-2 py-1.5 text-xs font-bold border rounded-lg transition-all cursor-pointer shadow-2xs group whitespace-nowrap shrink-0 ${activeTheme.headerGroupChip}`}
            >
              <Share2 className={`w-3.5 h-3.5 group-hover:rotate-12 transition-transform ${activeTheme.headerIconAccent}`} />
              <span className="hidden xl:inline">Share</span>
            </button>

            <PWAInstallButton isHolidayTheme={themedIsHoliday} className="px-2 py-1.5" />
          </div>

          {/* Google Cloud Sync Button */}
          {firebaseUser ? (
            <button
              type="button"
              onClick={onOpenAccountSwitcher || onOpenProfile}
              title={`Cloud Sync Active (${firebaseUser.email || 'Google Account'})${isFirebaseAdmin ? ' · Owner Admin' : ''}`}
              className="hidden md:flex items-center gap-1 px-2 py-1.5 text-xs font-bold border rounded-xl transition-all cursor-pointer shadow-2xs shrink-0 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 whitespace-nowrap"
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="hidden 2xl:inline">Cloud Synced</span>
            </button>
          ) : (
            onGoogleSignIn && (
              <button
                type="button"
                onClick={onGoogleSignIn}
                disabled={authLoading}
                title="Sign in with Google to sync recipes, calendar, groceries, and treat cards across all your devices"
                className={`hidden md:flex items-center gap-1 px-2 py-1.5 text-xs font-bold border rounded-xl transition-all cursor-pointer shadow-2xs shrink-0 disabled:opacity-60 whitespace-nowrap ${
                  isHolidayTheme
                    ? 'bg-white hover:bg-emerald-50 text-emerald-950 border-emerald-300'
                    : 'bg-white hover:bg-pink-50 text-[#4a2617] border-pink-300'
                }`}
              >
                <LogIn className={`w-3.5 h-3.5 shrink-0 ${isHolidayTheme ? 'text-emerald-700' : 'text-pink-600'}`} />
                <span className="hidden xl:inline">{authLoading ? 'Signing in…' : 'Sign In'}</span>
              </button>
            )
          )}

          {/* Profile / Baker Dropdown (Install, Share, Switch Baker, Settings & Cloud Sync) */}
          <div ref={profileMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsThemeMenuOpen(false);
                setIsProfileMenuOpen((prev) => !prev);
              }}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="menu"
              title="Baker Profile Menu — Install, Share & Switch Baker"
              className={`flex items-center gap-1 px-2 py-1.5 text-xs font-bold border rounded-xl transition-all cursor-pointer shadow-2xs group whitespace-nowrap shrink-0 ${activeTheme.profileBtn}`}
            >
              <span className="text-sm leading-none shrink-0">{activeAccount?.avatar || (activeAccount?.isOwner ? '👑' : '👩‍🍳')}</span>
              <span className="max-w-[74px] sm:max-w-[96px] truncate font-display">{profile.bakerName}</span>
              <ChevronDown className={`w-3 h-3 shrink-0 transition-transform duration-150 ${
                isProfileMenuOpen ? 'rotate-180 ' : ''
              }${activeTheme.headerIconAccent}`} />
            </button>

            <div
              role="menu"
              aria-label="Baker profile actions"
              className={`absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-2xl border shadow-xl z-50 overflow-hidden bg-white ${
                isProfileMenuOpen ? 'block' : 'hidden'
              } ${activeTheme.dividerLine.split(' ')[0]} shadow-stone-900/15`}
            >
              {/* Active Baker Summary */}
              <div className={`px-3.5 py-2.5 border-b flex items-center gap-2.5 ${activeTheme.navBarSurface}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg border shrink-0 bg-white ${activeTheme.avatarRingBg}`}>
                  {activeAccount?.avatar || (activeAccount?.isOwner ? '👑' : '👩‍🍳')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-extrabold truncate font-display ${activeTheme.brandTitleText}`}>
                    {profile.bakerName}
                  </div>
                  <div className="text-[11px] font-medium text-stone-500 truncate">
                    {activeAccount?.isOwner ? 'Studio Owner' : 'Baker Profile'}
                  </div>
                </div>
              </div>

              {/* Install & Share Actions (Always visible on phone & desktop) */}
              <div className="p-1.5 space-y-1">
                <PWAInstallButton
                  variant="menu"
                  isHolidayTheme={themedIsHoliday}
                  onAction={() => setIsProfileMenuOpen(false)}
                />

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleOpenShare}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-100/80 text-stone-900 transition-colors cursor-pointer"
                >
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${activeTheme.themeBtnSurface}`}>
                    <Share2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-tight">Share K. K.&apos;s Café</div>
                    <div className="text-[11px] text-stone-500 truncate">Send invite link to family &amp; friends</div>
                  </div>
                </button>
              </div>

              {/* Baker Account & Settings */}
              <div className="p-1.5 border-t border-stone-100 space-y-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    if (onOpenAccountSwitcher) {
                      onOpenAccountSwitcher();
                    } else {
                      onOpenProfile();
                    }
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-100/80 text-stone-800 transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-tight">Switch Baker</div>
                    <div className="text-[11px] text-stone-500 truncate">Change or add family profiles</div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onOpenProfile();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-100/80 text-stone-800 transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-200 text-stone-700 flex items-center justify-center shrink-0">
                    <Settings className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-tight">Profile &amp; Settings</div>
                    <div className="text-[11px] text-stone-500 truncate">Baking goal, oven scale &amp; photo</div>
                  </div>
                </button>

                {firebaseUser ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      (onOpenAccountSwitcher || onOpenProfile)();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-emerald-50 text-emerald-950 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                      <Cloud className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-tight">Cloud Synced</div>
                      <div className="text-[11px] text-stone-500 truncate">{firebaseUser.email || 'Google Account'}</div>
                    </div>
                  </button>
                ) : (
                  onGoogleSignIn && (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={authLoading}
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onGoogleSignIn();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-100/80 text-stone-800 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <span className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
                        <LogIn className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-tight">{authLoading ? 'Signing in…' : 'Sign In with Google'}</div>
                        <div className="text-[11px] text-stone-500 truncate">Sync across phone &amp; computer</div>
                      </div>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Holiday Theme Picker, Settings & Alerts Grouped Neatly Together */}
          <div className={`flex items-center gap-1 p-0.5 rounded-xl border shrink-0 ${activeTheme.headerGroupSurface}`}>
            {onSelectHolidayTheme && (
              <div ref={themeMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    setIsThemeMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={isThemeMenuOpen}
                  aria-haspopup="menu"
                  title={`Holiday Theme: ${activeTheme.name} — Tap to choose any holiday theme`}
                  aria-label="Choose Holiday Theme"
                  className={`flex items-center gap-1 px-2 py-1.5 border rounded-lg transition-all cursor-pointer shadow-2xs text-xs font-semibold whitespace-nowrap shrink-0 ${activeTheme.themeBtnSurface}`}
                >
                  <span className="text-sm leading-none">{activeTheme.emoji}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-150 ${isThemeMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isThemeMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Holiday themes"
                    className="absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-2xl border border-stone-200 bg-white shadow-xl shadow-stone-900/15 z-50 overflow-hidden"
                  >
                    <div className={`px-3.5 py-2.5 border-b border-stone-100 flex items-center justify-between ${activeTheme.navBarSurface}`}>
                      <span className={`text-xs font-extrabold font-display ${activeTheme.brandTitleText}`}>
                        Holiday Themes
                      </span>
                      <span className="text-[11px] font-medium text-stone-600">
                        {activeTheme.emoji} {activeTheme.shortName}
                      </span>
                    </div>

                    <div className="p-1.5 max-h-[60vh] overflow-y-auto space-y-0.5">
                      {HOLIDAY_THEME_LIST.map((themeOption) => {
                        const isSelected = themeOption.id === activeTheme.id;
                        return (
                          <button
                            key={themeOption.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            onClick={() => {
                              onSelectHolidayTheme(themeOption.id);
                              setIsThemeMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-stone-100 font-bold text-stone-950'
                                : 'hover:bg-stone-50 font-medium text-stone-700'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span className="text-base leading-none shrink-0">{themeOption.emoji}</span>
                              <span className="truncate">{themeOption.name}</span>
                            </span>

                            <span className="flex items-center gap-2 shrink-0">
                              <span className="flex items-center -space-x-1" aria-hidden="true">
                                {themeOption.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="w-3.5 h-3.5 rounded-full border border-white shadow-2xs"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              ) : (
                                <span className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTheme.particleKind !== 'none' && onToggleEffects && (
                      <div className="p-2 border-t border-stone-100 bg-stone-50/70">
                        <button
                          type="button"
                          onClick={onToggleEffects}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-800 hover:bg-stone-50 cursor-pointer"
                        >
                          <span>{activeTheme.particleLabel} Effects</span>
                          <span className={effectsEnabled ? 'text-emerald-700 font-bold' : 'text-stone-400'}>
                            {effectsEnabled ? 'On' : 'Off'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={onOpenProfile}
              title={`Edit ${profile.bakerName}'s Profile & Settings`}
              aria-label="Open Profile & Settings"
              className={`flex items-center gap-1 px-2 py-1.5 border rounded-lg transition-all cursor-pointer shadow-2xs text-xs font-semibold whitespace-nowrap shrink-0 ${activeTheme.headerGroupChip}`}
            >
              <Settings className="w-3.5 h-3.5" />
            </button>

            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                title="Baking Alerts & Reminders"
                aria-label="Open Baking Alerts"
                className={`relative flex items-center gap-1 px-2 py-1.5 rounded-lg border transition-all cursor-pointer text-xs font-semibold shrink-0 shadow-2xs whitespace-nowrap ${
                  hasAlertToday
                    ? 'bg-rose-50 border-rose-300 text-rose-800'
                    : activeTheme.headerGroupChip
                }`}
              >
                {hasAlertToday ? (
                  <BellRing className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                ) : (
                  <Bell className={`w-3.5 h-3.5 ${activeTheme.headerIconAccent}`} />
                )}
                {upcomingNotificationsCount > 0 && (
                  <span className={`min-w-[16px] h-[16px] px-1 text-[10px] font-bold rounded-full flex items-center justify-center text-white tabular-nums ${
                    hasAlertToday ? 'bg-rose-600 animate-bounce' : activeTheme.primarySolidBtn.split(' ')[0]
                  }`}>
                    {upcomingNotificationsCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ──────────────── IN BETWEEN TOP BAR AND SECOND BAR (Divider Line) ──────────────── */}
      <div className={`w-full border-t ${activeTheme.dividerLine}`} />

      {/* ──────────────── BAR 2: SECOND BAR (Primary Navigation Tabs) ──────────────── */}
      <div className={`w-full ${activeTheme.navBarSurface}`}>
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          
          {/* Primary Mode Navigation — Real-Life Baking | Play & Story World */}
          <nav className="flex items-center gap-1.5 shrink-0" aria-label="Primary studio sections">
            {/* Real-Life Baking Hub (Plan, Recipes, Calendar, Grocery, Treat Cards, Board) */}
            <button
              onClick={() => onTabChange('plan')}
              title="Real-Life Baking: Plan, Recipes, Calendar, Grocery, Treat Cards & Board"
              className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isPlanHubTab
                  ? activeTheme.activeNavBtn
                  : activeTheme.inactiveNavBtn
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Plan</span>
            </button>

            {/* Subtle hairline divider between Real-Life Baking and Play & Story World */}
            <span
              aria-hidden="true"
              className="h-5 w-px mx-1 shrink-0 bg-stone-900/15"
            />

            {/* Play & Story World: Farmer's Kitchen (Ev's Meadowfarm Workbench & K. K.'s Café Beehives) */}
            <button
              onClick={() => onTabChange('farm')}
              title="Play & Story World: Ev's Meadowfarm craft workbench & K. K.'s Café beehives (separate from real groceries)"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-extrabold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'farm'
                  ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-amber-300'
                  : 'text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300/80 shadow-2xs'
              }`}
            >
              <Sprout className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${activeTab === 'farm' ? 'text-amber-300' : 'text-emerald-700'}`} />
              <span>Farmer&apos;s Kitchen</span>
            </button>

            {/* Play & Story World: 🍳 Order Up! Kitchen & Café */}
            <button
              onClick={() => onTabChange('orderup')}
              title="Play & Story World: Order Up! Kitchen & Café — mix ingredients in sequence, cook on pot/stove/oven, and serve customers"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-extrabold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'orderup'
                  ? 'bg-gradient-to-r from-[#ea580c] via-[#e11d48] to-[#db2777] text-white shadow-xs ring-2 ring-amber-300'
                  : 'text-[#5c2c18] bg-gradient-to-r from-orange-100 via-amber-50 to-rose-100 hover:from-orange-200 hover:to-rose-200 border border-orange-300 shadow-2xs hover:scale-102'
              }`}
            >
              <UtensilsCrossed className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${activeTab === 'orderup' ? 'text-amber-200' : 'text-orange-700'}`} />
              <span>🍳 Order Up!</span>
            </button>

            {/* Play & Story World: 🎮 Play Game */}
            <button
              onClick={() => onTabChange('game')}
              title="Play & Story World: Hands-on Treat Crafter mini-game"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-extrabold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'game'
                  ? `${activeTheme.activeNavBtn} ring-2 ring-amber-300`
                  : 'text-stone-900 bg-gradient-to-r from-amber-100 via-white to-amber-100 hover:from-amber-200 hover:to-amber-100 border border-amber-300 shadow-2xs hover:scale-102'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 fill-amber-500" />
              <span>🎮 Play Game</span>
            </button>

            {/* Play & Story World: 🎨 Paint Pastries Studio */}
            <button
              onClick={() => onTabChange('paint')}
              title="Play & Story World: Paint pastries & treats with rainbow icing, glitter & candy stickers"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-extrabold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'paint'
                  ? 'bg-gradient-to-r from-[#2563eb] via-[#7c3aed] to-[#ec4899] text-white shadow-xs ring-2 ring-amber-300'
                  : 'text-[#31105f] bg-gradient-to-r from-sky-100 via-purple-100 to-pink-100 hover:from-sky-200 hover:via-purple-200 hover:to-pink-200 border border-purple-300 shadow-2xs hover:scale-102'
              }`}
            >
              <Palette className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${activeTab === 'paint' ? 'text-amber-300' : 'text-purple-700'}`} />
              <span>🎨 Paint Pastries</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Share App Modal Dialog (Fallback if not managed by parent App) */}
      {!onOpenShare && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          bakerName={profile.bakerName}
        />
      )}

    </header>
  );
};
