import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Circle, 
  Flame, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  Clock, 
  Users, 
  ChefHat, 
  Search, 
  Plus, 
  Star, 
  Check, 
  Home, 
  ShoppingCart,
  Smile,
  Heart,
  Utensils
} from 'lucide-react';
import { Treat, BakingReminder, TasteReview } from '../types/treat';
import { BakerAccount, formatAmount } from '../utils/storage';
import { KK_CAFE_LOGO, HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';
import { getHolidayTheme, HolidayThemeId } from '../constants/holidayThemes';

interface PlanWorkflowViewProps {
  treats: Treat[];
  onUpdateTreatDate: (
    treatId: string, 
    date: string, 
    time?: string, 
    occasion?: string, 
    reminder?: BakingReminder
  ) => void;
  onTogglePantryIngredient: (treatId: string, ingredientId: string) => void;
  onToggleShoppingList: (treatId: string) => void;
  selectedGroceryTreatIds: string[];
  onStartBake: (treat: Treat) => void;
  onOpenTreatDetail: (treat: Treat) => void;
  onAddReview: (treatId: string, review: Omit<TasteReview, 'id' | 'date'>) => void;
  onNavigateTab: (tab: 'calendar' | 'grocery' | 'board' | 'recipes') => void;
  onMarkCompleteWithPhoto?: (treat: Treat) => void;
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
}

export const PlanWorkflowView: React.FC<PlanWorkflowViewProps> = ({
  treats,
  onUpdateTreatDate,
  onTogglePantryIngredient,
  onToggleShoppingList,
  selectedGroceryTreatIds,
  onStartBake,
  onOpenTreatDetail,
  onAddReview,
  onNavigateTab,
  onMarkCompleteWithPhoto,
  isHolidayTheme = true,
  holidayThemeId,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const themedIsHoliday = activeTheme.id !== 'everyday';
  // Step 1 = Pick & Date, Step 2 = Shop & Pantry, Step 3 = Bake & Celebrate
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Selected treat being planned in the 1-2-3 flow
  const [selectedTreatId, setSelectedTreatId] = useState<string>(() => {
    // Default to the first planned treat, or first treat
    const planned = treats.find((t) => t.status === 'planned' || t.targetDate);
    return planned ? planned.id : treats[0]?.id || '';
  });

  // Step 1 Form state
  const selectedTreat = treats.find((t) => t.id === selectedTreatId) || treats[0];
  const [targetDate, setTargetDate] = useState<string>(() => {
    if (selectedTreat?.targetDate) return selectedTreat.targetDate;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [targetTime, setTargetTime] = useState<string>(selectedTreat?.targetTime || '14:00');
  const [targetOccasion, setTargetOccasion] = useState<string>(
    selectedTreat?.targetOccasion || 'Saturday Family Baking Fun'
  );
  const [recipeSearch, setRecipeSearch] = useState('');
  const [showKidOnly, setShowKidOnly] = useState(false);
  const [dateSavedMessage, setDateSavedMessage] = useState(false);

  // When selected treat changes, update local fields
  const handleSelectTreat = (treat: Treat) => {
    setSelectedTreatId(treat.id);
    if (treat.targetDate) {
      setTargetDate(treat.targetDate);
    }
    if (treat.targetTime) {
      setTargetTime(treat.targetTime);
    }
    if (treat.targetOccasion) {
      setTargetOccasion(treat.targetOccasion);
    }
  };

  // Quick date presets
  const setQuickDate = (daysFromNow: number, defaultOccasion: string) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    const dateStr = d.toISOString().split('T')[0];
    setTargetDate(dateStr);
    setTargetOccasion(defaultOccasion);
  };

  // Step 1: Save treat to calendar
  const handleSavePlanStep1 = () => {
    if (!selectedTreat) return;
    onUpdateTreatDate(selectedTreat.id, targetDate, targetTime, targetOccasion, {
      enabled: true,
      timeOfDay: targetTime || '14:00',
      leadTime: 'day_of',
    });

    // Also make sure it's in the grocery list
    if (!selectedGroceryTreatIds.includes(selectedTreat.id)) {
      onToggleShoppingList(selectedTreat.id);
    }

    setDateSavedMessage(true);
    setTimeout(() => {
      setDateSavedMessage(false);
      setCurrentStep(2); // Automatically advance to Step 2!
    }, 1200);
  };

  // Step 2 ingredients calculation
  const totalIngredients = selectedTreat?.ingredients.length || 0;
  const inPantryCount = selectedTreat?.ingredients.filter((i) => i.inPantry).length || 0;
  const needToBuyCount = totalIngredients - inPantryCount;

  // Filter recipes for picker
  const filteredTreats = treats.filter((t) => {
    const matchSearch =
      recipeSearch === '' ||
      t.title.toLowerCase().includes(recipeSearch.toLowerCase()) ||
      t.category.toLowerCase().includes(recipeSearch.toLowerCase());
    const matchKid = !showKidOnly || !!t.isKidFriendly;
    return matchSearch && matchKid;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* 1. Header Banner */}
      <div className={`rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${activeTheme.heroBannerGradient}`}>
        <img
          src={themedIsHoliday ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
          alt={themedIsHoliday ? `${activeTheme.name} Bakery` : 'K. K. Café Bakery'}
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-4">
          <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 shadow-[0_0_20px_rgba(255,255,255,0.35)] shrink-0 ${activeTheme.heroRingBg}`}>
            <img
              src={KK_CAFE_LOGO}
              alt="K. K. Café"
              className="w-full h-full object-cover"
            />
            {activeTheme.mascotEmoji && (
              <span className="absolute -top-1 -right-1 text-base select-none drop-shadow-xs">
                {activeTheme.mascotEmoji}
              </span>
            )}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-xs rounded-full text-xs font-bold tracking-wide uppercase mb-2 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>{activeTheme.planBadgeLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              {activeTheme.planTitle}
            </h1>
            <p className={`text-xs sm:text-sm max-w-xl mt-1 leading-relaxed ${activeTheme.heroSubtitleText}`}>
              Follow the 3 easy steps below: First pick a delicious treat and date it to your calendar, check your pantry ingredients, and start bake mode!
            </p>
          </div>
        </div>

        {/* Quick Shortcut Badge */}
        {selectedTreat && (
          <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3.5 text-xs text-white max-w-xs self-stretch sm:self-auto shrink-0">
            <span className="text-[10px] uppercase font-bold text-amber-200 block">Current Focus</span>
            <span className="font-bold text-sm truncate block mt-0.5">{selectedTreat.title}</span>
            <span className="text-amber-200 text-xs mt-0.5 block">
              {selectedTreat.targetDate ? `📅 Scheduled for ${selectedTreat.targetDate}` : 'Not scheduled yet'}
            </span>
          </div>
        )}
      </div>

      {/* 2. Interactive 3-Step Stepper Header */}
      <div className={`rounded-2xl border p-3 sm:p-4 shadow-xs ${activeTheme.cardSurface}`}>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          
          {/* Step 1 Tab Button */}
          <button
            onClick={() => setCurrentStep(1)}
            className={`p-3 sm:p-4 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3 ${
              currentStep === 1
                ? activeTheme.primaryStepActive
                : 'bg-stone-50/70 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
              currentStep === 1
                ? activeTheme.primarySolidBtn
                : 'bg-stone-200 text-stone-700'
            }`}>
              1
            </div>
            <div className="min-w-0">
              <span className={`text-xs sm:text-sm font-bold block truncate ${
                currentStep === 1
                  ? activeTheme.primaryStepTitle
                  : 'text-stone-700'
              }`}>
                1. Plan &amp; Date
              </span>
              <span className="text-[11px] text-stone-500 hidden sm:block truncate">
                Pick recipe &amp; set calendar date
              </span>
            </div>
          </button>

          {/* Step 2 Tab Button */}
          <button
            onClick={() => setCurrentStep(2)}
            className={`p-3 sm:p-4 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3 ${
              currentStep === 2
                ? 'bg-amber-50 border-2 border-amber-500 shadow-xs'
                : 'bg-stone-50/70 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
              currentStep === 2 ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-700'
            }`}>
              2
            </div>
            <div className="min-w-0">
              <span className={`text-xs sm:text-sm font-bold block truncate ${
                currentStep === 2 ? 'text-amber-950 font-display' : 'text-stone-700'
              }`}>
                2. Check Pantry & Shop
              </span>
              <span className="text-[11px] text-stone-500 hidden sm:block truncate">
                Verify pantry vs what to buy
              </span>
            </div>
          </button>

          {/* Step 3 Tab Button */}
          <button
            onClick={() => setCurrentStep(3)}
            className={`p-3 sm:p-4 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3 ${
              currentStep === 3
                ? 'bg-emerald-50 border-2 border-emerald-500 shadow-xs'
                : 'bg-stone-50/70 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
              currentStep === 3 ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700'
            }`}>
              3
            </div>
            <div className="min-w-0">
              <span className={`text-xs sm:text-sm font-bold block truncate ${
                currentStep === 3 ? 'text-emerald-950 font-display' : 'text-stone-700'
              }`}>
                3. Bake & Enjoy!
              </span>
              <span className="text-[11px] text-stone-500 hidden sm:block truncate">
                Interactive bake mode & reviews
              </span>
            </div>
          </button>

        </div>
      </div>

      {/* ======================================================== */}
      {/* STEP 1: PLAN — PICK A RECIPE & DATE IT TO THE CALENDAR */}
      {/* ======================================================== */}
      {currentStep === 1 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-6">
            
            <div className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-stone-900 font-display flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-pink-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                  <span>Step 1: Pick a Recipe & Date It to the Calendar</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Choose what treat you want to bake, then set the date and occasion!
                </p>
              </div>

              {/* Little Chefs Filter */}
              <button
                onClick={() => setShowKidOnly(!showKidOnly)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  showKidOnly 
                    ? 'bg-pink-100 border-pink-300 text-pink-900 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                <span>👶 Simple Kid Recipes Only</span>
              </button>
            </div>

            {/* Recipe Selection Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                  Choose Your Treat:
                </span>
                
                {/* Search */}
                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={recipeSearch}
                    onChange={(e) => setRecipeSearch(e.target.value)}
                    placeholder="Search treats..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[340px] overflow-y-auto pr-1">
                {filteredTreats.map((treat) => {
                  const isSelected = treat.id === selectedTreatId;
                  return (
                    <div
                      key={treat.id}
                      onClick={() => handleSelectTreat(treat)}
                      className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-pink-500 bg-pink-50/60 shadow-xs ring-2 ring-pink-400/30'
                          : 'border-stone-200 hover:border-pink-300 bg-white hover:bg-stone-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {treat.image && (
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                            <img
                              src={treat.image}
                              alt={treat.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                              {treat.category}
                            </span>
                            {treat.isKidFriendly && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900">
                                👶 Little Chefs
                              </span>
                            )}
                          </div>
                          <h3 className="text-xs font-bold text-stone-900 mt-1 line-clamp-1">
                            {treat.title}
                          </h3>
                          <div className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-2">
                            <span>⏱ {treat.prepTimeMin + treat.bakeTimeMin}m</span>
                            <span>·</span>
                            <span>{treat.servings} treats</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between">
                        <span className="text-[11px] text-stone-500">
                          {treat.targetDate ? `📅 ${treat.targetDate}` : 'Not yet dated'}
                        </span>
                        
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                          isSelected ? 'bg-pink-600 text-white' : 'border border-stone-300 text-transparent'
                        }`}>
                          ✓
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Date Scheduling Card for the Selected Treat */}
            {selectedTreat && (
              <div className="p-5 bg-gradient-to-br from-pink-50/70 via-rose-50/40 to-amber-50/70 rounded-2xl border-2 border-pink-200 space-y-4">
                <div className="flex items-center gap-2 font-bold text-stone-900 font-display text-sm">
                  <CalendarIcon className="w-4 h-4 text-pink-600" />
                  <span>Schedule & Date &ldquo;{selectedTreat.title}&rdquo; to Calendar:</span>
                </div>

                {/* Quick Date Shortcuts */}
                <div>
                  <span className="text-xs font-medium text-stone-600 block mb-1.5">
                    Quick Day Shortcuts (1-Click):
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setQuickDate(0, 'Today Bake Session')}
                      className="px-3 py-1.5 bg-white hover:bg-pink-100 border border-pink-200 rounded-xl font-semibold text-stone-800 transition-colors cursor-pointer"
                    >
                      🌟 Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDate(1, 'Tomorrow Afternoon Treat')}
                      className="px-3 py-1.5 bg-white hover:bg-pink-100 border border-pink-200 rounded-xl font-semibold text-stone-800 transition-colors cursor-pointer"
                    >
                      ✨ Tomorrow
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDate(3, 'Wednesday Fun Playdate Bake')}
                      className="px-3 py-1.5 bg-white hover:bg-pink-100 border border-pink-200 rounded-xl font-semibold text-stone-800 transition-colors cursor-pointer"
                    >
                      🎈 Wednesday Playdate
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDate(7, 'Saturday Family Bake Day')}
                      className="px-3 py-1.5 bg-white hover:bg-pink-100 border border-pink-200 rounded-xl font-semibold text-stone-800 transition-colors cursor-pointer"
                    >
                      👑 Saturday Bake Day
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDate(8, 'Sunday Dessert Party')}
                      className="px-3 py-1.5 bg-white hover:bg-pink-100 border border-pink-200 rounded-xl font-semibold text-stone-800 transition-colors cursor-pointer"
                    >
                      🧁 Sunday Dessert
                    </button>
                  </div>
                </div>

                {/* Date, Time & Occasion Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Target Calendar Date:
                    </label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs font-bold border border-pink-300 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Bake Time:
                    </label>
                    <input
                      type="time"
                      value={targetTime}
                      onChange={(e) => setTargetTime(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-pink-300 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Occasion / Note:
                    </label>
                    <input
                      type="text"
                      value={targetOccasion}
                      onChange={(e) => setTargetOccasion(e.target.value)}
                      placeholder="e.g. Saturday Baking Fun!"
                      className="w-full px-3.5 py-2 text-xs border border-pink-300 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                {/* Action Buttons: Save & Advance */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-stone-500">
                    {dateSavedMessage ? (
                      <span className="font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-lg animate-in fade-in">
                        ✓ Saved &ldquo;{selectedTreat.title}&rdquo; to {targetDate}! Moving to Step 2...
                      </span>
                    ) : (
                      <span>Click below to save this date to the Bake Calendar.</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('calendar')}
                      className="px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-white/80 rounded-xl border border-stone-200 transition-colors cursor-pointer"
                    >
                      View Calendar
                    </button>

                    <button
                      type="button"
                      onClick={handleSavePlanStep1}
                      className="flex-1 sm:flex-initial px-6 py-2.5 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <span>Save to Calendar & Go to Step 2</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 2: CHECK PANTRY & GROCERY LIST */}
      {/* ================================================================= */}
      {currentStep === 2 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-6">
            
            <div className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-stone-900 font-display flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold">2</span>
                  <span>Step 2: Check Your Pantry & Shopping List</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Review the ingredients for <strong>{selectedTreat?.title}</strong>. Mark what you already have at home in your pantry!
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs px-3 py-1 bg-amber-100 text-amber-900 font-bold rounded-xl border border-amber-200">
                  🏠 {inPantryCount} in Pantry
                </span>
                <span className="text-xs px-3 py-1 bg-rose-100 text-rose-900 font-bold rounded-xl border border-rose-200">
                  🛒 {needToBuyCount} Need to Buy
                </span>
              </div>
            </div>

            {/* Treat summary card */}
            {selectedTreat && (
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {selectedTreat.image && (
                    <img
                      src={selectedTreat.image}
                      alt={selectedTreat.title}
                      className="w-12 h-12 rounded-xl object-cover border border-stone-200"
                    />
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 font-display">
                      {selectedTreat.title}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Scheduled for: <strong>{selectedTreat.targetDate || targetDate}</strong> ({selectedTreat.targetOccasion || targetOccasion})
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onNavigateTab('grocery')}
                  className="px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Open Full Grocery Hub →
                </button>
              </div>
            )}

            {/* Interactive Pantry & Shopping List Check */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Ingredients Checklist ({totalIngredients} items):
                </h3>
                <span className="text-xs text-stone-400">
                  Click the button on any item to switch between Pantry and Need to Buy
                </span>
              </div>

              <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden bg-white">
                {selectedTreat?.ingredients.map((ing) => {
                  return (
                    <div
                      key={ing.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-stone-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="text-xs font-bold text-stone-900 tabular-nums">
                              {formatAmount(ing.amount)} {ing.unit}
                            </span>
                            <span className="text-xs font-medium text-stone-800">
                              {ing.name}
                            </span>
                            {ing.inPantry ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md border border-amber-200">
                                ✓ In Pantry (At Home)
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-pink-100 text-pink-900 rounded-md border border-pink-200">
                                🛒 Need to Buy at Store
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-stone-400 block mt-0.5">
                            {ing.category}
                          </span>
                        </div>
                      </div>

                      {/* 1-Click Toggle between Pantry and Buy */}
                      <button
                        onClick={() => onTogglePantryIngredient(selectedTreat.id, ing.id)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95 ${
                          ing.inPantry
                            ? 'bg-pink-50 border-pink-300 text-pink-800 hover:bg-pink-100'
                            : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                        }`}
                        title={
                          ing.inPantry
                            ? 'Click to move to your Need to Buy grocery list'
                            : 'Click if you already have this in your pantry'
                        }
                      >
                        {ing.inPantry ? (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5 text-pink-600" />
                            <span>Move to Need to Buy</span>
                          </>
                        ) : (
                          <>
                            <Home className="w-3.5 h-3.5 text-amber-600" />
                            <span>Already in Pantry</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stepper Navigation */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Step 1 (Date)</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
              >
                <span>Pantry Checked! Proceed to Step 3</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 3: BAKE & CELEBRATE */}
      {/* ================================================================= */}
      {currentStep === 3 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-6">
            
            <div className="border-b border-stone-100 pb-4">
              <h2 className="text-lg font-bold text-stone-900 font-display flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Step 3: Bake in the Kitchen & Celebrate! 🧁</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Launch distraction-free Kitchen Bake Mode with step timers, or log family taste test reviews and badges!
              </p>
            </div>

            {/* Bake Launch Hero Card */}
            {selectedTreat && (
              <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-amber-500 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  {selectedTreat.image && (
                    <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/80 shadow-md shrink-0">
                      <img
                        src={selectedTreat.image}
                        alt={selectedTreat.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-pink-100">
                      Ready for the Oven!
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold font-display">
                      {selectedTreat.title}
                    </h3>
                    <p className="text-xs text-pink-100 mt-1">
                      Prep: {selectedTreat.prepTimeMin}m · Bake: {selectedTreat.bakeTimeMin}m · Yield: {selectedTreat.servings} treats
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => onStartBake(selectedTreat)}
                    className="px-5 py-3 bg-white hover:bg-stone-50 active:bg-stone-100 text-stone-900 text-sm font-extrabold rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Flame className="w-5 h-5 text-pink-600" />
                    <span>Start Kitchen Bake Mode</span>
                  </button>

                  {onMarkCompleteWithPhoto && selectedTreat.status !== 'baked' && (
                    <button
                      onClick={() => onMarkCompleteWithPhoto(selectedTreat)}
                      className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-extrabold rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                      title="Mark as complete and save finished photo as recipe cover"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Mark Complete with Photo</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Steps & Equipment Highlights */}
            {selectedTreat && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Equipment needed */}
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                  <span className="text-xs font-bold text-stone-900 font-display flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-pink-600" />
                    Kitchen Tools to Gather:
                  </span>
                  <ul className="text-xs text-stone-600 space-y-1 list-disc list-inside">
                    {selectedTreat.equipment?.map((eq, i) => (
                      <li key={i}>{eq}</li>
                    )) || <li>Standard baking bowl, spatula, and baking dish</li>}
                  </ul>
                </div>

                {/* Chef Tip */}
                <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2">
                  <span className="text-xs font-bold text-amber-950 font-display flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Chef K. K.&apos;s Secret Tip:
                  </span>
                  <p className="text-xs text-amber-900 leading-relaxed italic">
                    &ldquo;{selectedTreat.chefTip || 'Have fun, measure carefully, and sprinkle with love!'}&rdquo;
                  </p>
                </div>

              </div>
            )}

            {/* Stepper Navigation */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Step 2 (Pantry)</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenTreatDetail(selectedTreat)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
              >
                <span>View Full Recipe Card & Reviews</span>
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
