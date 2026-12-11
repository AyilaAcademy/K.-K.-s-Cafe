import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  Bell, 
  BellRing, 
  Flame, 
  Sparkles, 
  Download, 
  Check, 
  CalendarDays,
  Utensils,
  PartyPopper,
  X,
  Crown,
  ArrowLeft,
  Star,
  Camera,
  Award
} from 'lucide-react';
import { Treat, BakingReminder, CompletedBakeCard } from '../types/treat';
import { BakerAccount } from '../utils/storage';
import { KK_CAFE_LOGO, HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';
import { getHolidayTheme, HolidayThemeId } from '../constants/holidayThemes';

interface CalendarViewProps {
  treats: Treat[];
  completedBakeCards?: CompletedBakeCard[];
  activeAccount?: BakerAccount;
  accounts?: BakerAccount[];
  onOpenTreatDetail: (treat: Treat) => void;
  onStartBake: (treat: Treat) => void;
  onUpdateTreatDate: (treatId: string, date: string, time?: string, occasion?: string, reminder?: BakingReminder) => void;
  onAddNewTreatForDate: (date: string) => void;
  onMarkCompleteWithPhoto?: (treat: Treat) => void;
  onNavigateTab?: (tab: string) => void;
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  treats,
  completedBakeCards = [],
  activeAccount,
  accounts,
  onOpenTreatDetail,
  onStartBake,
  onUpdateTreatDate,
  onAddNewTreatForDate,
  onMarkCompleteWithPhoto,
  onNavigateTab,
  isHolidayTheme = true,
  holidayThemeId,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const themedIsHoliday = activeTheme.id !== 'everyday';
  // Current date computation
  const todayDateObj = new Date();
  const todayStr = `${todayDateObj.getFullYear()}-${String(todayDateObj.getMonth() + 1).padStart(2, '0')}-${String(todayDateObj.getDate()).padStart(2, '0')}`;

  // Current view month & year
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => todayStr);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [targetScheduleDate, setTargetScheduleDate] = useState<string>(() => todayStr);
  const [selectedTreatToSchedule, setSelectedTreatToSchedule] = useState<string>('');
  const [scheduleOccasion, setScheduleOccasion] = useState('');
  const [scheduleTime, setScheduleTime] = useState('14:00');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderLeadTime, setReminderLeadTime] = useState<'day_of' | '1_day_before' | '2_days_before'>('1_day_before');
  const [reminderNotificationSent, setReminderNotificationSent] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Days calculation
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDateStr(todayStr);
  };

  const formatDateString = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  // Build grid cells (42 cells: 6 weeks)
  const calendarCells: { dateStr: string; dayNumber: number; isCurrentMonth: boolean; isToday: boolean }[] = [];

  // Previous month trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevMonthDate = new Date(year, month - 1, d);
    calendarCells.push({
      dateStr: formatDateString(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), d),
      dayNumber: d,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDateString(year, month, d);
    const isToday = dateStr === todayStr;
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: true,
      isToday,
    });
  }

  // Next month leading days
  const remainingCells = 42 - calendarCells.length;
  for (let d = 1; d <= remainingCells; d++) {
    const nextMonthDate = new Date(year, month + 1, d);
    calendarCells.push({
      dateStr: formatDateString(nextMonthDate.getFullYear(), nextMonthDate.getMonth(), d),
      dayNumber: d,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  // Completed treat cards on a given date (matches completedDate or createdAt)
  const getCompletedCardsForDate = (dateStr: string) => {
    return completedBakeCards.filter((card) => {
      if (card.completedDate === dateStr) return true;
      if (card.createdAt) {
        const cardDate = new Date(card.createdAt).toISOString().split('T')[0];
        if (cardDate === dateStr) return true;
      }
      return false;
    });
  };

  // Treats on a given date
  const getTreatsForDate = (dateStr: string) => {
    return treats.filter((t) => t.targetDate === dateStr);
  };

  // Selected date treats & completed treat cards
  const selectedDateTreats = getTreatsForDate(selectedDateStr);
  const selectedDateCompletedCards = getCompletedCardsForDate(selectedDateStr);
  const isSelectedDatePassed = selectedDateStr < todayStr;

  // Upcoming reminders (treats with target dates in the future / next 14 days)
  const upcomingReminders = treats.filter((t) => {
    if (!t.targetDate || t.targetDate < todayStr) return false;
    const diff = (new Date(t.targetDate).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24);
    return diff >= 0 && diff <= 14;
  }).sort((a, b) => (a.targetDate || '').localeCompare(b.targetDate || ''));

  // Open schedule modal for a specific day
  const handleOpenSchedule = (dateStr: string) => {
    setTargetScheduleDate(dateStr);
    setSelectedDateStr(dateStr);
    setSelectedTreatToSchedule(treats[0]?.id || '');
    setScheduleOccasion('');
    setScheduleTime('14:00');
    setReminderEnabled(true);
    setReminderLeadTime('1_day_before');
    setShowScheduleModal(true);
  };

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTreatToSchedule) return;

    const reminder: BakingReminder = {
      enabled: reminderEnabled,
      leadTime: reminderLeadTime,
      timeOfDay: scheduleTime,
      notes: scheduleOccasion,
    };

    onUpdateTreatDate(
      selectedTreatToSchedule,
      targetScheduleDate,
      scheduleTime,
      scheduleOccasion || undefined,
      reminder
    );

    setShowScheduleModal(false);
  };

  // Export .ics calendar event
  const exportIcsFile = (treat: Treat) => {
    if (!treat.targetDate) return;
    const dateFormatted = treat.targetDate.replace(/-/g, '');
    const timeFormatted = (treat.targetTime || '14:00').replace(':', '') + '00';
    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//KK Cafe//Treat Planner//EN',
      'BEGIN:VEVENT',
      `SUMMARY:🧁 K. K. Café Bake Day: ${treat.title}`,
      `DESCRIPTION:Planned baking session for "${treat.title}". Occasion: ${treat.targetOccasion || 'Family treat'}. Category: ${treat.category}.`,
      `DTSTART:${dateFormatted}T${timeFormatted}`,
      `DTEND:${dateFormatted}T${timeFormatted}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${treat.title.replace(/\s+/g, '_')}_BakeDay.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Quick Navigation Back Breadcrumb */}
      {onNavigateTab && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('recipes')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-stone-50 active:bg-stone-100 text-stone-800 font-bold rounded-xl text-xs border border-stone-200 shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-pink-600" />
            <span>← Back to Recipe Book</span>
          </button>
          <span className="text-xs text-stone-500 font-medium hidden sm:inline">
            K. K.&apos;s Café Baking Calendar
          </span>
        </div>
      )}

      {/* 1. Upcoming Baking Reminders Banner */}
      {upcomingReminders.length > 0 && (
        <div className={`rounded-2xl text-white p-4 sm:p-5 shadow-sm relative overflow-hidden transition-all ${activeTheme.heroBannerGradient}`}>
          <img
            src={themedIsHoliday ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
            alt={themedIsHoliday ? `${activeTheme.name} Bakery` : "K. K.'s Café Bakery"}
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay pointer-events-none"
          />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-white animate-bounce" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold font-display flex items-center gap-2">
                  <span>{activeTheme.calendarBadgeLabel}</span>
                  <span className="text-xs px-2 py-0.5 bg-white/25 rounded-full font-mono tabular-nums">
                    {upcomingReminders.length} scheduled
                  </span>
                </h2>
                <p className={`text-xs mt-0.5 ${activeTheme.heroSubtitleText}`}>
                  Next up: <strong>{upcomingReminders[0].title}</strong> on{' '}
                  <span className="underline underline-offset-2">{upcomingReminders[0].targetDate}</span>
                  {upcomingReminders[0].targetOccasion && ` (${upcomingReminders[0].targetOccasion})`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                onClick={() => {
                  setSelectedDateStr(upcomingReminders[0].targetDate || '2026-10-24');
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer ${activeTheme.heroCtaText}`}
              >
                View on Calendar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Community Shared Calendar Banner */}
      <div className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-2xs transition-all ${activeTheme.navBarSurface} ${activeTheme.calendarBannerRing}`}>
        <div className="flex items-center gap-3">
          <div className={`relative w-10 h-10 rounded-full border shrink-0 shadow-2xs bg-white ${activeTheme.avatarRingBg}`}>
            <div className="w-full h-full rounded-full overflow-hidden">
              <img src={KK_CAFE_LOGO} alt="K. K.'s Café Logo" className="w-full h-full object-cover" />
            </div>
            {activeTheme.mascotEmoji && (
              <span className="absolute -top-1.5 -right-1 text-xs select-none">{activeTheme.mascotEmoji}</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`font-bold font-display ${activeTheme.calendarBannerTitle}`}>
                {activeTheme.calendarTitle}
              </span>
              <span className={`px-2 py-0.2 font-black text-[9px] rounded-full uppercase ${activeTheme.calendarBannerBadge}`}>
                Open to All Visitors
              </span>
            </div>
            <p className={`text-[11px] mt-0.5 ${activeTheme.calendarBannerSubtext}`}>
              Chef K. K.&apos;s scheduled bake days, celebrations, and milestones are visible to everyone! Your individual bakes and grocery checklists stay under your account.
            </p>
          </div>
        </div>

        {activeAccount?.id === 'account-guest' ? (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 bg-white border rounded-xl font-semibold shrink-0 shadow-2xs ${activeTheme.calendarBannerRing} ${activeTheme.calendarBannerTitle}`}>
            <span>🍪</span>
            <span className="text-[11px]">Visiting Baker (Guest Default)</span>
          </div>
        ) : (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 bg-white border font-bold shrink-0 shadow-2xs rounded-xl ${activeTheme.calendarBannerRing} ${activeTheme.calendarBannerTitle}`}>
            <span>{activeAccount?.avatar || '👩‍🍳'}</span>
            <span className="text-[11px]">{activeAccount?.bakerName}</span>
          </div>
        )}
      </div>

      {/* 2. Calendar Header & Controls */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 shadow-xs ${activeTheme.cardSurface}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeTheme.themeBtnSurface}`}>
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold font-display ${activeTheme.headingText}`}>
              {monthNames[month]} {year} {themedIsHoliday && activeTheme.emoji}
            </h1>
            <p className="text-xs text-stone-500">
              Click any date to schedule a treat or manage baking reminders.
            </p>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          <button
            onClick={handleToday}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${activeTheme.themeBtnSurface}`}
          >
            Today
          </button>

          <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden bg-white">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-stone-200" />
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => handleOpenSchedule(selectedDateStr)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-2xs transition-opacity hover:opacity-90 cursor-pointer ${activeTheme.activeNavBtn}`}
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Bake Day</span>
          </button>
        </div>
      </div>

      {/* 3. Main Grid + Selected Day Inspector (2 columns on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Grid (2 cols wide on desktop) */}
        <div className={`lg:col-span-2 rounded-2xl border shadow-xs overflow-hidden ${activeTheme.cardSurface}`}>
          
          {/* Day of Week Headers */}
          <div className={`grid grid-cols-7 border-b text-center py-2.5 ${activeTheme.calendarHeaderRow}`}>
            {daysOfWeek.map((day) => (
              <span key={day} className={`text-xs font-bold ${activeTheme.headingText}`}>
                {day}
              </span>
            ))}
          </div>

          {/* 42 Calendar Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-stone-100">
            {calendarCells.map((cell) => {
              const treatsOnDay = getTreatsForDate(cell.dateStr);
              const completedCardsOnDay = getCompletedCardsForDate(cell.dateStr);
              const isSelected = cell.dateStr === selectedDateStr;
              const isCellPast = cell.dateStr < todayStr;

              return (
                <div
                  key={cell.dateStr}
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  className={`min-h-[92px] sm:min-h-[110px] p-1.5 sm:p-2 transition-colors relative flex flex-col justify-between cursor-pointer group ${
                    !cell.isCurrentMonth
                      ? 'bg-stone-50/50 text-stone-400'
                      : isSelected
                      ? activeTheme.calendarTodayRing
                      : 'hover:bg-stone-50 text-stone-800'
                  }`}
                >
                  {/* Day Number & Quick Add Button */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold rounded-full w-6 h-6 flex items-center justify-center tabular-nums ${
                        cell.isToday
                          ? `${activeTheme.primarySolidBtn} font-bold`
                          : isSelected
                          ? `${activeTheme.headingText} font-bold`
                          : ''
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {/* Quick "+" hover button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenSchedule(cell.dateStr);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-400 hover:text-pink-600 transition-opacity cursor-pointer"
                      title="Schedule treat for this date"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Day items: on past dates show completed treat cards; on future dates show scheduled bakes */}
                  <div className="mt-1 space-y-1 flex-1 overflow-hidden">
                    {isCellPast ? (
                      <>
                        {/* Completed Treat Cards on this past day */}
                        {completedCardsOnDay.slice(0, 2).map((card) => (
                          <div
                            key={card.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDateStr(cell.dateStr);
                            }}
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded-md truncate flex items-center gap-1 shadow-2xs bg-emerald-50 text-emerald-950 border border-emerald-300 hover:bg-emerald-100 transition-colors"
                            title={`Completed Treat Card: ${card.title} by ${card.bakerName}`}
                          >
                            <span className="text-[10px]">{card.bakerAvatar || '🍪'}</span>
                            <span className="truncate">{card.title}</span>
                            <span className="text-[9px] text-amber-700 font-black shrink-0">★{card.rating || 5}</span>
                          </div>
                        ))}

                        {/* Past scheduled treats without a logged card yet (no alarm, calm checkmark) */}
                        {treatsOnDay
                          .filter((t) => !completedCardsOnDay.some((c) => c.treatId === t.id))
                          .slice(0, Math.max(0, 2 - completedCardsOnDay.length))
                          .map((t) => (
                            <div
                              key={t.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDateStr(cell.dateStr);
                              }}
                              className="text-[10px] font-medium px-1.5 py-0.5 rounded-md truncate flex items-center gap-1 bg-stone-100 text-stone-700 border border-stone-200"
                              title={`Past bake: ${t.title}`}
                            >
                              <Check className="w-2.5 h-2.5 text-stone-500 shrink-0" />
                              <span className="truncate">{t.title}</span>
                            </div>
                          ))}

                        {completedCardsOnDay.length + treatsOnDay.length > 2 && (
                          <span className="text-[9px] text-emerald-700 font-bold block px-1">
                            +{completedCardsOnDay.length + treatsOnDay.length - 2} more
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Future or today bakes */}
                        {treatsOnDay.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDateStr(cell.dateStr);
                            }}
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md truncate flex items-center gap-1 shadow-2xs bg-pink-100/90 text-pink-950 border border-pink-200"
                            title={`${t.title} (${t.targetOccasion || 'Bake day'})`}
                          >
                            {t.reminder?.enabled && (
                              <Bell className="w-2.5 h-2.5 text-pink-600 shrink-0" />
                            )}
                            <span className="truncate">{t.title}</span>
                          </div>
                        ))}

                        {treatsOnDay.length > 2 && (
                          <span className="text-[9px] text-pink-700 font-bold block px-1">
                            +{treatsOnDay.length - 2} more
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Inspector Sidebar */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[11px] font-medium text-stone-400 block uppercase tracking-wider">
                  {isSelectedDatePassed ? 'Past Bake Date Record' : 'Selected Bake Day'}
                </span>
                <h3 className="text-base font-bold text-stone-900 font-display">
                  {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </h3>
              </div>

              <button
                onClick={() => handleOpenSchedule(selectedDateStr)}
                className="p-1.5 text-pink-600 hover:bg-pink-50 rounded-lg transition-colors cursor-pointer"
                title={isSelectedDatePassed ? 'Log or schedule treat for this date' : 'Add treat for this day'}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Past Date Content: Show Treat Card Info (NO bake alerts) */}
            {isSelectedDatePassed ? (
              <div className="mt-4 space-y-3">
                {selectedDateCompletedCards.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>{selectedDateCompletedCards.length} Completed Treat Card{selectedDateCompletedCards.length > 1 ? 's' : ''}</span>
                    </div>

                    {selectedDateCompletedCards.map((card) => {
                      const matchedRecipe = treats.find((t) => t.id === card.treatId);
                      return (
                        <div
                          key={card.id}
                          className="p-3.5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/40 via-white to-pink-50/30 shadow-2xs space-y-2.5"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={card.photo || '/treat_confetti_cupcakes_1792273446720.jpg'}
                              alt={card.title}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/treat_confetti_cupcakes_1792273446720.jpg';
                              }}
                              className="w-16 h-16 rounded-xl object-cover border border-stone-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-bold text-emerald-700 uppercase block tracking-wider">
                                {card.category}
                              </span>
                              <h4 className="text-sm font-bold text-stone-900 truncate font-display">
                                {card.title}
                              </h4>
                              <div className="flex items-center gap-1.5 text-xs text-stone-600 mt-0.5">
                                <span>{card.bakerAvatar || '👑'}</span>
                                <span className="font-semibold">{card.bakerName}</span>
                              </div>
                              <div className="flex items-center gap-1 mt-1 text-xs text-amber-600 font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span>{card.rating || 5} Stars</span>
                                {card.tasterRatings?.[0]?.badge && (
                                  <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-amber-100 text-amber-900 rounded-md font-semibold">
                                    {card.tasterRatings[0].badge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {card.notes && (
                            <p className="text-xs text-stone-600 italic bg-white/80 p-2 rounded-xl border border-stone-100">
                              &ldquo;{card.notes}&rdquo;
                            </p>
                          )}

                          <div className="flex items-center gap-2 pt-1 border-t border-stone-100">
                            {onNavigateTab && (
                              <button
                                onClick={() => onNavigateTab('board')}
                                className="flex-1 py-1.5 px-2 bg-pink-50 hover:bg-pink-100 text-pink-700 font-bold rounded-lg text-xs transition-colors cursor-pointer text-center"
                              >
                                View in Treat Cards
                              </button>
                            )}
                            {matchedRecipe && (
                              <button
                                onClick={() => onOpenTreatDetail(matchedRecipe)}
                                className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                              >
                                Recipe
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : selectedDateTreats.length > 0 ? (
                  <div className="space-y-3">
                    {selectedDateTreats.map((treat) => (
                      <div
                        key={treat.id}
                        className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50/70 space-y-2.5"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={
                              treat.image?.startsWith('/src/assets/images/')
                                ? treat.image.replace('/src/assets/images/', '/')
                                : treat.image || '/treat_confetti_cupcakes_1792273446720.jpg'
                            }
                            alt={treat.title}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/treat_confetti_cupcakes_1792273446720.jpg';
                            }}
                            className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-semibold text-stone-500 uppercase block">
                              Past Bake Session · {treat.category}
                            </span>
                            <h4 className="text-sm font-bold text-stone-900 truncate">
                              {treat.title}
                            </h4>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {treat.servings} treats · {treat.prepTimeMin}m prep · {treat.bakeTimeMin}m cook
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-stone-200">
                          <button
                            onClick={() => onOpenTreatDetail(treat)}
                            className="py-1.5 px-3 text-xs font-semibold bg-white hover:bg-stone-100 border border-stone-200 rounded-lg text-stone-700 cursor-pointer"
                          >
                            Recipe
                          </button>
                          {onMarkCompleteWithPhoto && (
                            <button
                              onClick={() => onMarkCompleteWithPhoto(treat)}
                              className="flex-1 py-1.5 px-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Create Treat Card with Photo</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-stone-400">
                    <Check className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                    <p className="text-xs text-stone-500 font-medium">
                      No treat cards recorded on this past date.
                    </p>
                    <button
                      onClick={() => handleOpenSchedule(selectedDateStr)}
                      className="mt-3 px-3 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors cursor-pointer"
                    >
                      + Log a Treat for this Date
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Future or Today Date Content: Scheduled bakes with reminders & Bake Now */
              <div className="mt-4 space-y-3">
                {selectedDateTreats.length === 0 ? (
                  <div className="py-8 text-center text-stone-400">
                    <CalendarDays className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                    <p className="text-xs text-stone-500 font-medium">
                      No treats scheduled for this day yet.
                    </p>
                    <button
                      onClick={() => handleOpenSchedule(selectedDateStr)}
                      className="mt-3 px-3 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors cursor-pointer"
                    >
                      + Schedule a Treat
                    </button>
                  </div>
                ) : (
                  selectedDateTreats.map((treat) => (
                    <div
                      key={treat.id}
                      className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-pink-50/40 hover:border-pink-200 transition-colors flex flex-col gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span className="text-[10px] font-medium text-pink-700 uppercase tracking-wide">
                              {treat.category}
                            </span>
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-amber-100 text-amber-900 border border-amber-300 rounded-md text-[9px] font-bold">
                              <Crown className="w-2.5 h-2.5 text-amber-600 fill-amber-500" />
                              Chef K. K. Bake Day
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-stone-900 truncate">
                            {treat.title}
                          </h4>
                          {treat.targetOccasion && (
                            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                              <PartyPopper className="w-3 h-3 text-amber-500 shrink-0" />
                              <span className="truncate">{treat.targetOccasion}</span>
                            </p>
                          )}
                        </div>

                        {treat.reminder?.enabled && (
                          <div 
                            className="p-1 bg-amber-100 text-amber-800 rounded-md shrink-0"
                            title={`Reminder set: ${treat.reminder.leadTime.replace(/_/g, ' ')}`}
                          >
                            <BellRing className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      {/* Unboxed details: time & yield */}
                      <div className="flex items-center gap-3 text-xs text-stone-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          <span className="tabular-nums font-medium">
                            {treat.targetTime || '14:00'}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{treat.servings} treats</span>
                      </div>

                      {/* Actions: View Recipe, Bake, Add to Calendar (.ics), Mark Complete */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-200/60">
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            onClick={() => onOpenTreatDetail(treat)}
                            className="py-1.5 px-2 text-[11px] font-semibold text-stone-700 bg-white hover:bg-stone-100 rounded-lg border border-stone-200 text-center transition-colors cursor-pointer"
                          >
                            Recipe
                          </button>

                          <button
                            onClick={() => onStartBake(treat)}
                            className="py-1.5 px-2 text-[11px] font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-lg text-center shadow-2xs transition-colors cursor-pointer"
                          >
                            Bake Now
                          </button>

                          <button
                            onClick={() => exportIcsFile(treat)}
                            className="py-1.5 px-2 text-[11px] font-semibold text-stone-700 bg-white hover:bg-stone-100 rounded-lg border border-stone-200 text-center transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title="Download .ics event for Apple/Google Calendar"
                          >
                            <Download className="w-3 h-3 text-stone-500" />
                            <span>.ics</span>
                          </button>
                        </div>

                        {onMarkCompleteWithPhoto && treat.status !== 'baked' && (
                          <button
                            onClick={() => onMarkCompleteWithPhoto(treat)}
                            className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                            title="Mark as complete and save finished photo as recipe cover"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Mark Complete with Photo Cover</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Quick Tip Footer */}
          <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-400">
            {isSelectedDatePassed
              ? 'Past bake dates display your saved treat cards, photos, and star reviews.'
              : 'Tip: Setting a reminder 1 day before ensures you have all butter softened and ingredients ready on bake day!'}
          </div>
        </div>
      </div>

      {/* 4. Schedule Treat Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-pink-600" />
                <h3 className="text-base font-bold text-stone-900 font-display">
                  Schedule Bake Day
                </h3>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-stone-400 hover:text-stone-600 cursor-pointer p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSchedule} className="space-y-4">
              
              {/* Select Date */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Bake Date
                </label>
                <input
                  type="date"
                  value={targetScheduleDate}
                  onChange={(e) => setTargetScheduleDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Select Treat from library */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Choose Treat to Make
                </label>
                <select
                  value={selectedTreatToSchedule}
                  onChange={(e) => setSelectedTreatToSchedule(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                >
                  {treats.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Occasion */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Special Occasion or Event (Optional)
                </label>
                <input
                  type="text"
                  value={scheduleOccasion}
                  onChange={(e) => setScheduleOccasion(e.target.value)}
                  placeholder="e.g. Slumber party, School bake sale, Movie night"
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Planned Time */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Baking Start Time
                </label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Reminder Settings */}
              <div className="p-3.5 bg-pink-50/60 rounded-xl border border-pink-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-pink-600" />
                    <span className="text-xs font-bold text-stone-900">
                      Baking Reminder Notification
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="w-4 h-4 text-pink-600 rounded-sm focus:ring-pink-500 cursor-pointer"
                  />
                </div>

                {reminderEnabled && (
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      When to Remind:
                    </label>
                    <select
                      value={reminderLeadTime}
                      onChange={(e) => setReminderLeadTime(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg bg-white"
                    >
                      <option value="day_of">Morning of bake day (9:00 AM)</option>
                      <option value="1_day_before">1 day before (Pantry & butter prep)</option>
                      <option value="2_days_before">2 days before (Grocery shopping day)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-700 active:bg-pink-800 rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  Schedule Event
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
