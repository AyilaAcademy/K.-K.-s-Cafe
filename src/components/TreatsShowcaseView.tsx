import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Camera, 
  Trophy, 
  Star, 
  Award, 
  Crown, 
  Calendar, 
  Check, 
  Flame, 
  Search, 
  ChefHat, 
  Plus, 
  BookOpen, 
  Users, 
  Filter, 
  ChevronRight,
  Upload,
  Heart,
  MessageSquare, 
  Clock,
  ThumbsUp,
  Image as ImageIcon,
  BookHeart,
  Trash2,
  X,
  ArrowLeft
} from 'lucide-react';
import { Treat, TreatStatus, TreatCategory, CompletedBakeCard, BakeTasterRating } from '../types/treat';
import { BakerAccount, BakerProfile, BakerBakeRecord } from '../utils/storage';
import { KK_CAFE_LOGO, HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';
import { WeeklyBakingGoal } from './WeeklyBakingGoal';
import { optimizeImages } from '../utils/imageOptimizer';
import { persistPhotoToVault, persistCompletedCardToVault } from '../utils/photoStorage';
import { getHolidayTheme, HolidayThemeId } from '../constants/holidayThemes';

interface TreatsShowcaseViewProps {
  treats: Treat[];
  accounts: BakerAccount[];
  activeAccount: BakerAccount;
  profile: BakerProfile;
  plannedCount: number;
  bakedCount: number;
  completedBakeCards: CompletedBakeCard[];
  onAddCompletedBakeCard: (card: CompletedBakeCard) => void;
  onUpdateCompletedBakeCard: (card: CompletedBakeCard) => void;
  onDeleteCompletedBakeCard: (id: string) => void;
  onOpenTreatDetail: (treat: Treat) => void;
  onStartBake: (treat: Treat) => void;
  onUpdateStatus: (id: string, newStatus: TreatStatus) => void;
  onDuplicate: (treat: Treat) => void;
  onDelete: (id: string) => void;
  onUpdateRecipePhoto: (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => void;
  onUpdateTargetGoal: (newGoal: number) => void;
  onSelectAccount: (accountId: string) => void;
  onOpenAccountSwitcher: () => void;
  onMarkCompleteWithPhoto: (treat: Treat) => void;
  onNavigateTab?: (tab: string) => void;
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
}

export const TreatsShowcaseView: React.FC<TreatsShowcaseViewProps> = ({
  treats,
  accounts,
  activeAccount,
  profile,
  plannedCount,
  bakedCount,
  completedBakeCards,
  onAddCompletedBakeCard,
  onUpdateCompletedBakeCard,
  onDeleteCompletedBakeCard,
  onOpenTreatDetail,
  onStartBake,
  onUpdateStatus,
  onDuplicate,
  onDelete,
  onUpdateRecipePhoto,
  onUpdateTargetGoal,
  onSelectAccount,
  onOpenAccountSwitcher,
  onMarkCompleteWithPhoto,
  onNavigateTab,
  isHolidayTheme = true,
  holidayThemeId,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const themedIsHoliday = activeTheme.id !== 'everyday';
  // Completed cards baker filter
  const [cardBakerFilter, setCardBakerFilter] = useState<string>('all');

  // Taste & reviews sub-filters
  const [reviewFilter, setReviewFilter] = useState<'all' | 'owner' | 'my'>('all');
  const [bakeRecordFilter, setBakeRecordFilter] = useState<string>('all');

  // Ranking sort metric
  const [rankingSortMetric, setRankingSortMetric] = useState<'bakes' | 'rating' | 'photos' | 'score'>('bakes');

  // Quick photo upload state for a completed card
  const [uploadingForCardId, setUploadingForCardId] = useState<string | null>(null);
  const cardFileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  // Baker Kudos state
  const [cheerMap, setCheerMap] = useState<Record<string, number>>({});

  // Log Finished Bake Modal state
  const [showLogModal, setShowLogModal] = useState(false);
  const [logTreatId, setLogTreatId] = useState<string>(treats[0]?.id || '');
  const [logCustomTitle, setLogCustomTitle] = useState('');
  const [logPhotoUrl, setLogPhotoUrl] = useState<string>('');
  const [logRating, setLogRating] = useState<number>(5);
  const [logNotes, setLogNotes] = useState<string>('Warm, delicious, and baked with love at K. K. Café!');
  const logFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGiveCheer = (accountId: string) => {
    setCheerMap((prev) => ({
      ...prev,
      [accountId]: (prev[accountId] || 0) + 1,
    }));
  };

  // Upload/change photo directly for a completed treat card
  const handleCardPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !uploadingForCardId) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select valid image file(s) (PNG, JPG, JPEG, WEBP).');
      return;
    }

    try {
      // Optimize into clean ~60KB image
      const dataUrls = await optimizeImages(validFiles, { maxWidth: 1000, maxHeight: 1000, quality: 0.8 });
      if (dataUrls.length > 0) {
        const chosenPhoto = dataUrls[dataUrls.length - 1];
        const targetCard = completedBakeCards.find((c) => c.id === uploadingForCardId);
        if (targetCard) {
          const updatedCard: CompletedBakeCard = {
            ...targetCard,
            photo: chosenPhoto,
            allPhotos: Array.from(new Set([...(targetCard.allPhotos || []), ...dataUrls])),
          };
          onUpdateCompletedBakeCard(updatedCard);
          persistCompletedCardToVault(updatedCard);
          setUploadFeedback('Photo saved permanently to this completed treat card!');
          setTimeout(() => setUploadFeedback(null), 4000);
        }
      }
    } catch (err) {
      console.error('Error optimizing photo', err);
    }

    setUploadingForCardId(null);
    if (cardFileInputRef.current) {
      cardFileInputRef.current.value = '';
    }
  };

  // Upload photo inside the Log Finished Bake Modal
  const handleLogModalPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select valid image file(s) (PNG, JPG, JPEG, WEBP).');
      return;
    }

    try {
      const dataUrls = await optimizeImages(validFiles, { maxWidth: 1000, maxHeight: 1000, quality: 0.8 });
      if (dataUrls.length > 0) {
        setLogPhotoUrl(dataUrls[dataUrls.length - 1]);
      }
    } catch (err) {
      console.error('Error optimizing photo', err);
    }

    if (logFileInputRef.current) {
      logFileInputRef.current.value = '';
    }
  };

  // Rating Modal state
  const [ratingTargetCard, setRatingTargetCard] = useState<CompletedBakeCard | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingTasterName, setRatingTasterName] = useState<string>(activeAccount?.bakerName || 'Ashley');
  const [ratingComment, setRatingComment] = useState<string>('');
  const [ratingBadge, setRatingBadge] = useState<string>('👑 Masterpiece');
  const [hoverStar, setHoverStar] = useState<{ cardId: string; star: number } | null>(null);

  // Quick or modal rating handler for completed bake cards
  const handleRateCard = (
    card: CompletedBakeCard,
    stars: number,
    tasterName?: string,
    comment?: string,
    badge?: string
  ) => {
    const reviewerName = (tasterName || activeAccount?.bakerName || 'Ashley').trim();
    const reviewerAvatar = activeAccount?.avatar || (activeAccount?.isOwner ? '👑' : '👩‍🍳');
    const today = new Date().toISOString().split('T')[0];

    const newTasterRating: BakeTasterRating = {
      id: `rate-${Date.now()}`,
      tasterName: reviewerName,
      tasterAvatar: reviewerAvatar,
      rating: stars,
      comment: comment?.trim() || (stars === 5 ? 'Chef K. K. Masterpiece! ⭐' : 'Delicious homemade treat!'),
      badge: badge || (stars === 5 ? '👑 Masterpiece' : '😋 Delicious'),
      date: today,
      accountId: activeAccount?.id,
    };

    const existingRatings = card.tasterRatings || [];
    // Replace if this taster or account already rated, otherwise add
    const withoutPrevious = existingRatings.filter(
      (r) => r.accountId !== activeAccount?.id && r.tasterName.toLowerCase() !== reviewerName.toLowerCase()
    );
    const updatedRatings = [newTasterRating, ...withoutPrevious];
    const newAvg = Number(
      (updatedRatings.reduce((sum, r) => sum + r.rating, 0) / updatedRatings.length).toFixed(1)
    );

    const updatedCard: CompletedBakeCard = {
      ...card,
      rating: newAvg,
      ratingsCount: updatedRatings.length,
      tasterRatings: updatedRatings,
    };

    onUpdateCompletedBakeCard(updatedCard);
    persistCompletedCardToVault(updatedCard);

    setUploadFeedback(`⭐ Saved ${stars}-star rating for "${card.title}" by ${reviewerName}!`);
    setTimeout(() => setUploadFeedback(null), 4000);
    setRatingTargetCard(null);
    setRatingComment('');
  };

  // Save new completed bake card from modal
  const handleSaveLoggedBake = () => {
    const matchedTreat = treats.find((t) => t.id === logTreatId);
    const chosenTitle = logCustomTitle.trim() || matchedTreat?.title || 'Delicious Baked Treat';
    const chosenPhoto = logPhotoUrl || matchedTreat?.image || '/treat_confetti_cupcakes_1792273446720.jpg';

    const newCard: CompletedBakeCard = {
      id: `bake-card-${Date.now()}`,
      treatId: matchedTreat?.id || 'custom-treat',
      title: chosenTitle,
      category: matchedTreat?.category || 'Cakes & Cupcakes',
      photo: chosenPhoto,
      allPhotos: [chosenPhoto],
      bakerId: activeAccount.id,
      bakerName: activeAccount.bakerName,
      bakerAvatar: activeAccount.avatar || '👑',
      bakerRole: activeAccount.role,
      completedDate: new Date().toISOString().split('T')[0],
      rating: logRating,
      ratingsCount: 1,
      tasterRatings: [
        {
          id: `rate-initial-${Date.now()}`,
          tasterName: activeAccount.bakerName,
          tasterAvatar: activeAccount.avatar || '👑',
          rating: logRating,
          comment: logNotes.trim() || 'Baked fresh at K. K. Café!',
          badge: logRating === 5 ? '👑 Masterpiece' : '⭐ Star Baker',
          date: new Date().toISOString().split('T')[0],
          accountId: activeAccount.id,
        },
      ],
      notes: logNotes.trim() || 'Baked fresh at K. K. Café!',
      prepTimeMin: matchedTreat?.prepTimeMin || 20,
      bakeTimeMin: matchedTreat?.bakeTimeMin || 20,
      servings: matchedTreat?.servings || 12,
      difficulty: matchedTreat?.difficulty || 'Fun Challenge',
      createdAt: Date.now(),
    };

    onAddCompletedBakeCard(newCard);
    persistCompletedCardToVault(newCard);
    setShowLogModal(false);
    setLogPhotoUrl('');
    setLogCustomTitle('');
    setUploadFeedback(`Added "${chosenTitle}" as a completed treat card!`);
    setTimeout(() => setUploadFeedback(null), 4000);
  };

  // Filter completed bake cards (ensures Chef KK's bakes are specifically isolated when Chef KK is selected)
  const filteredCompletedCards = completedBakeCards.filter((card) => {
    if (cardBakerFilter === 'all') return true;
    if (cardBakerFilter === 'owner' || cardBakerFilter === 'account-kk') {
      return (
        card.bakerId === 'account-kk' ||
        card.bakerName.toLowerCase().includes('k. k.') ||
        card.bakerName.toLowerCase().includes('chef kk') ||
        card.bakerAvatar === '👑'
      );
    }
    if (cardBakerFilter === 'ashley' || cardBakerFilter === 'account-ashley') {
      return (
        card.bakerId === 'account-ashley' ||
        card.bakerName.toLowerCase().includes('ashley')
      );
    }
    if (cardBakerFilter === 'cj' || cardBakerFilter === 'account-cj') {
      return (
        card.bakerId === 'account-cj' ||
        card.bakerName.toLowerCase().replace(/[\.\s]/g, '') === 'cj'
      );
    }
    if (cardBakerFilter === 'my') {
      return card.bakerId === activeAccount.id || card.bakerName.toLowerCase() === activeAccount.bakerName.toLowerCase();
    }
    // Match against any account in accounts
    const targetAccount = accounts.find((a) => a.id === cardBakerFilter);
    if (targetAccount) {
      return card.bakerId === targetAccount.id || card.bakerName.toLowerCase() === targetAccount.bakerName.toLowerCase();
    }
    return card.bakerId === cardBakerFilter;
  });

  // Calculate profile rankings
  interface ProfileRanking {
    account: BakerAccount;
    totalBakes: number;
    photosLogged: number;
    avgRating: number;
    goalRate: number;
    score: number;
  }

  const profileRankings: ProfileRanking[] = accounts.map((acc) => {
    // Completed cards for this account
    const accCards = completedBakeCards.filter((c) => c.bakerId === acc.id || c.bakerName === acc.bakerName);
    const totalBakes = Math.max(accCards.length, (acc.bakeHistory || []).length);
    
    // Photos logged
    const photosLogged = accCards.filter((c) => c.photo && !c.photo.includes('placeholder')).length;

    // Average rating
    const ratings = accCards.map((c) => c.rating || 5);
    const avgRating = ratings.length > 0
      ? Number((ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1))
      : 5.0;

    // Goal rate
    const goal = acc.weeklyBakeGoal || 2;
    const goalRate = Math.min(100, Math.round((totalBakes / goal) * 100));

    // Studio Score
    const bonusCheers = cheerMap[acc.id] || 0;
    const score = (totalBakes * 20) + (photosLogged * 10) + Math.round(avgRating * 5) + (bonusCheers * 2);

    return {
      account: acc,
      totalBakes,
      photosLogged,
      avgRating,
      goalRate,
      score,
    };
  }).sort((a, b) => {
    if (rankingSortMetric === 'bakes') return b.totalBakes - a.totalBakes;
    if (rankingSortMetric === 'rating') return b.avgRating - a.avgRating;
    if (rankingSortMetric === 'photos') return b.photosLogged - a.photosLogged;
    if (rankingSortMetric === 'score') return b.score - a.score;
    return b.score - a.score;
  });


  // Taste Reviews
  const allReviews = treats.flatMap((t) =>
    t.reviews.map((r) => ({ ...r, treatTitle: t.title, treatImage: t.image, treatId: t.id }))
  );

  const filteredReviews = allReviews.filter((r) => {
    if (reviewFilter === 'owner') {
      return (r as any).accountId === 'account-kk' || !(r as any).accountId;
    }
    if (reviewFilter === 'my' && activeAccount) {
      return (r as any).accountId === activeAccount.id || r.tasterName.toLowerCase() === activeAccount.bakerName.toLowerCase();
    }
    return true;
  });

  // Milestones
  const allBakeRecords = accounts.flatMap((acc) =>
    (acc.bakeHistory || []).map((b) => ({
      ...b,
      bakerName: acc.bakerName,
      bakerAvatar: acc.avatar || (acc.isOwner ? '👑' : '👩‍🍳'),
      bakerRole: acc.role,
      accountId: acc.id,
      isOwner: acc.isOwner,
    }))
  ).sort((a, b) => b.bakedAt.localeCompare(a.bakedAt));

  const filteredBakeRecords = allBakeRecords.filter((b) => {
    if (bakeRecordFilter === 'all') return true;
    if (bakeRecordFilter === 'owner') return b.accountId === 'account-kk' || b.isOwner;
    if (bakeRecordFilter === 'ashley') return b.accountId === 'account-ashley' || b.bakerRole === 'co-owner';
    if (bakeRecordFilter === 'my' && activeAccount) return b.accountId === activeAccount.id;
    return b.accountId === bakeRecordFilter;
  });

  const milestoneBadges = [
    { title: 'K. K. Café Founder', icon: '👑', unlocked: true, desc: 'Opened your dream treat planning studio' },
    { title: 'Cookie Master', icon: '🍪', unlocked: treats.some((t) => t.category === 'Cookies & Bars' && (t.status === 'baked' || t.bakeCount > 0)), desc: 'Baked warm chocolate chip cookies' },
    { title: 'Cupcake Artist', icon: '🧁', unlocked: treats.some((t) => t.category === 'Cakes & Cupcakes'), desc: 'Mastered tall swirl buttercream frosting' },
    { title: 'Pantry General', icon: '🛒', unlocked: true, desc: 'Organized smart grocery lists for baking days' },
    { title: '5-Star Baker', icon: '⭐', unlocked: allReviews.some((r) => r.rating === 5), desc: 'Earned a perfect 5-star rating from family' },
  ];

  const topRankedBaker = profileRankings[0]?.account?.bakerName || 'Chef K. K.';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* Hidden file input for updating photos on a completed treat card */}
      <input
        type="file"
        ref={cardFileInputRef}
        onChange={handleCardPhotoUpload}
        accept="image/*"
        multiple
        className="hidden"
      />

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
            K. K. Café Treats &amp; Completed Treat Cards
          </span>
        </div>
      )}

      {/* 1. K. K. Café Welcome Hero Showcase */}
      <div className={`relative overflow-hidden rounded-3xl text-white p-6 sm:p-8 shadow-sm transition-all ${activeTheme.heroBannerGradient}`}>
        <img
          src={themedIsHoliday ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
          alt={themedIsHoliday ? `${activeTheme.name} Bakery` : 'K. K. Café Bakery'}
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay pointer-events-none"
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Circular K. K. Café Logo Badge */}
          <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 shrink-0 hover:scale-105 transition-transform duration-300 ${activeTheme.heroRingBg}`}>
            <img
              src={KK_CAFE_LOGO}
              alt="K. K. Café Logo"
              className="w-full h-full object-cover"
            />
            {activeTheme.mascotEmoji && (
              <span className="absolute -top-1 -right-1 text-lg select-none drop-shadow-xs">
                {activeTheme.mascotEmoji}
              </span>
            )}
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-xs rounded-full text-xs font-semibold uppercase tracking-wider mb-2 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{activeTheme.showcaseEditionLabel}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-display text-white">
              Welcome, {activeAccount.bakerName}! {themedIsHoliday ? `${activeAccount.avatar || '👑'} ${activeTheme.emoji}` : (activeAccount.avatar || '👑')}
            </h1>

            <p className={`text-xs sm:text-sm max-w-2xl mt-1 leading-relaxed ${activeTheme.heroSubtitleText}`}>
              {activeTheme.showcaseSubtitle}
            </p>
          </div>
        </div>

        {/* Clean Stats Bar */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Completed Treat Cards</span>
            <span className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-white flex items-center gap-1">
              <span>{completedBakeCards.length}</span>
              <span className="text-xs text-amber-300 font-normal">records</span>
            </span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Top Ranked Baker</span>
            <span className="text-base sm:text-lg font-extrabold font-display text-amber-200 truncate block mt-1">
              👑 {topRankedBaker}
            </span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Total Treats in Studio</span>
            <span className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-white">
              {treats.length}
            </span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Planned to Bake</span>
            <span className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-white">
              {plannedCount}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Weekly Baking Goal Section */}
      <WeeklyBakingGoal
        treats={treats}
        targetGoal={activeAccount?.weeklyBakeGoal || profile.weeklyBakeGoal || 2}
        activeAccount={activeAccount}
        onUpdateTargetGoal={onUpdateTargetGoal}
        onStartBake={onStartBake}
        onOpenTreatDetail={onOpenTreatDetail}
      />

      {/* Upload Feedback Toast */}
      {uploadFeedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-2xl flex items-center justify-between text-xs shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
            <span className="font-bold">{uploadFeedback}</span>
          </div>
          <button
            onClick={() => setUploadFeedback(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. CREATE YOUR TREAT CARD & COMPLETED BAKE CARDS                    */}
      {/* =================================================================== */}
      <section className="space-y-4">
        
        {/* Section Header */}
        <div className={`rounded-2xl border p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${activeTheme.cardSurface}`}>
          <div>
            <div className="flex items-center gap-2">
              <Camera className={`w-5 h-5 ${activeTheme.heroCtaIcon}`} />
              <h2 className={`text-lg font-bold font-display ${activeTheme.headingText}`}>
                Create your Treat Card
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${activeTheme.softBadgeBg}`}>
                {filteredCompletedCards.length}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Every completed bake recorded with your uploaded photo, star ratings, and baker reflections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
            {/* Baker Filter Pills */}
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-bold overflow-x-auto max-w-full">
              <button
                onClick={() => setCardBakerFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  cardBakerFilter === 'all' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All Cards ({completedBakeCards.length})
              </button>
              {(() => {
                const map = new Map<string, { id: string; name: string; avatar: string; role?: string }>();
                accounts.forEach((acc) => {
                  map.set(acc.bakerName.toLowerCase(), {
                    id: acc.id,
                    name: acc.bakerName,
                    avatar: acc.avatar || (acc.isOwner ? '👑' : '🧁'),
                    role: acc.role,
                  });
                });
                completedBakeCards.forEach((c) => {
                  if (c.bakerName && !map.has(c.bakerName.toLowerCase())) {
                    map.set(c.bakerName.toLowerCase(), {
                      id: c.bakerId || `baker-${c.bakerName}`,
                      name: c.bakerName,
                      avatar: c.bakerAvatar || '🧁',
                      role: c.bakerRole,
                    });
                  }
                });
                const displayBakers = Array.from(map.values());

                return displayBakers.map((acc) => {
                  const isSelected =
                    cardBakerFilter === acc.id ||
                    (acc.id === 'account-kk' && (cardBakerFilter === 'owner' || cardBakerFilter === 'account-kk')) ||
                    (acc.id === 'account-ashley' && (cardBakerFilter === 'ashley' || cardBakerFilter === 'account-ashley')) ||
                    (acc.id === 'account-cj' && (cardBakerFilter === 'cj' || cardBakerFilter === 'account-cj')) ||
                    cardBakerFilter === acc.name;

                  const cardCount = completedBakeCards.filter((c) => {
                    if (acc.id === 'account-kk' || acc.name.toLowerCase().includes('k. k.')) {
                      return (
                        c.bakerId === 'account-kk' ||
                        c.bakerName.toLowerCase().includes('k. k.') ||
                        c.bakerName.toLowerCase().includes('chef kk') ||
                        c.bakerAvatar === '👑'
                      );
                    }
                    if (acc.id === 'account-ashley' || acc.name.toLowerCase().includes('ashley')) {
                      return c.bakerId === 'account-ashley' || c.bakerName.toLowerCase().includes('ashley');
                    }
                    if (acc.id === 'account-cj' || acc.name.toLowerCase().replace(/[\.\s]/g, '') === 'cj') {
                      return c.bakerId === 'account-cj' || c.bakerName.toLowerCase().replace(/[\.\s]/g, '') === 'cj';
                    }
                    return c.bakerId === acc.id || c.bakerName.toLowerCase() === acc.name.toLowerCase();
                  }).length;

                  return (
                    <button
                      key={acc.id + acc.name}
                      onClick={() => setCardBakerFilter(acc.id)}
                      className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                        isSelected
                          ? acc.id === 'account-kk'
                            ? 'bg-pink-600 text-white shadow-2xs font-extrabold'
                            : 'bg-indigo-600 text-white shadow-2xs font-extrabold'
                          : 'text-stone-600 hover:text-stone-900 font-semibold'
                      }`}
                    >
                      <span>{acc.avatar || '🧁'}</span>
                      <span>{acc.name}</span>
                      <span className="text-[10px] opacity-80">({cardCount})</span>
                    </button>
                  );
                });
              })()}
            </div>

            {/* Create your Treat Card Action Button */}
            <button
              onClick={() => setShowLogModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create your Treat Card</span>
            </button>
          </div>
        </div>

        {/* Completed Treat Cards Grid */}
        {filteredCompletedCards.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center shadow-xs space-y-3">
            <Camera className="w-12 h-12 text-pink-300 mx-auto" />
            <h3 className="text-base font-bold text-stone-800 font-display">
              No treat cards found under this filter
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Click &ldquo;Create your Treat Card&rdquo; to add your freshly baked treat and uploaded photo!
            </p>
            <button
              onClick={() => setShowLogModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-pink-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer hover:bg-pink-700"
            >
              <Plus className="w-4 h-4" />
              <span>Create your Treat Card</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCompletedCards.map((card) => {
              const matchedRecipe = treats.find((t) => t.id === card.treatId);

              return (
                <div
                  key={card.id}
                  className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  {/* Photo Frame with Reliable Fallbacks and Image Error Handling */}
                  <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
                    <img
                      src={
                        card.photo ||
                        matchedRecipe?.image ||
                        (card.title?.toLowerCase().includes('crispy')
                          ? '/treat_rainbow_crispy_treats_1792274637006.jpg'
                          : card.title?.toLowerCase().includes('brownie')
                          ? '/treat_fudge_brownies_1792273446850.jpg'
                          : '/treat_confetti_cupcakes_1792273446720.jpg')
                      }
                      alt={card.title}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src.includes('/src/assets/images/')) {
                          img.src = img.src.replace('/src/assets/images/', '/');
                        } else if (matchedRecipe?.image && !img.src.endsWith(matchedRecipe.image)) {
                          img.src = matchedRecipe.image;
                        } else if (card.title?.toLowerCase().includes('crispy')) {
                          img.src = '/treat_rainbow_crispy_treats_1792274637006.jpg';
                        } else if (card.title?.toLowerCase().includes('brownie')) {
                          img.src = '/treat_fudge_brownies_1792273446850.jpg';
                        } else {
                          img.src = '/treat_confetti_cupcakes_1792273446720.jpg';
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />

                    {/* Baker Badge */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-stone-900/85 backdrop-blur-xs text-white rounded-full text-[10px] font-bold shadow-xs">
                      <span>{card.bakerAvatar}</span>
                      <span>{card.bakerName}</span>
                    </div>

                    {/* Completed Date Tag */}
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-white/95 backdrop-blur-xs text-stone-700 rounded-md text-[10px] font-semibold font-mono shadow-2xs">
                      {card.completedDate}
                    </div>

                    {/* Camera Upload Button to replace or add new photo */}
                    <button
                      onClick={() => {
                        setUploadingForCardId(card.id);
                        cardFileInputRef.current?.click();
                      }}
                      className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-white/95 backdrop-blur-xs hover:bg-white text-stone-800 hover:text-pink-600 rounded-full text-[10px] font-bold shadow-xs transition-transform active:scale-95 cursor-pointer ring-1 ring-stone-200"
                      title="Upload or change photo for this completed bake"
                    >
                      <Camera className="w-3.5 h-3.5 text-pink-600" />
                      <span>📸 Change Photo</span>
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1 text-[11px]">
                        <span className="font-semibold text-pink-700 bg-pink-50 px-2 py-0.5 rounded-md">
                          {card.category}
                        </span>

                        {/* Interactive Clickable 5-Star Rating */}
                        <div className="flex items-center gap-1 bg-amber-50/90 px-2 py-0.5 rounded-lg border border-amber-200/80">
                          <div 
                            className="flex items-center gap-0.5" 
                            title={`Click any star to rate ${card.bakerName}'s bake!`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isHovered = hoverStar?.cardId === card.id && hoverStar.star >= star;
                              const isFilled = isHovered || (!hoverStar && Math.round(card.rating || 5) >= star);
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onMouseEnter={() => setHoverStar({ cardId: card.id, star })}
                                  onMouseLeave={() => setHoverStar(null)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRateCard(card, star);
                                  }}
                                  className="hover:scale-130 transition-transform cursor-pointer p-0.2"
                                  title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                                >
                                  <Star
                                    className={`w-3.5 h-3.5 transition-colors ${
                                      isFilled ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <span className="font-bold text-amber-900 font-mono text-[11px]">
                            {card.rating ? card.rating.toFixed(1) : '5.0'}
                          </span>
                          <span className="text-[10px] text-stone-600">
                            ({card.ratingsCount || (card.tasterRatings?.length || 1)})
                          </span>
                        </div>
                      </div>

                      <h3
                        onClick={() => matchedRecipe && onOpenTreatDetail(matchedRecipe)}
                        className={`text-sm font-bold text-stone-900 font-display line-clamp-1 ${
                          matchedRecipe ? 'hover:text-pink-600 cursor-pointer' : ''
                        }`}
                      >
                        {card.title}
                      </h3>

                      {card.notes && (
                        <p className="text-[11px] text-stone-600 italic bg-stone-50 p-2 rounded-xl border border-stone-100 line-clamp-2">
                          &ldquo;{card.notes}&rdquo;
                        </p>
                      )}

                      {/* Taster Reviews & Community Ratings Breakdown */}
                      {card.tasterRatings && card.tasterRatings.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-stone-100">
                          <div className="flex items-center justify-between text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                            <span>Tasting Ratings ({card.tasterRatings.length})</span>
                            <span className="text-amber-600 font-mono font-bold">★ {card.rating?.toFixed(1) || '5.0'}</span>
                          </div>
                          <div className="space-y-1">
                            {card.tasterRatings.slice(0, 2).map((tRate) => (
                              <div key={tRate.id} className="text-[10px] bg-amber-50/50 p-1.5 rounded-lg border border-amber-100 flex items-start gap-1.5">
                                <span className="text-xs shrink-0">{tRate.tasterAvatar || '👩‍🍳'}</span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="font-bold text-stone-800 truncate">{tRate.tasterName}</span>
                                    <div className="flex items-center text-amber-500">
                                      {[...Array(tRate.rating)].map((_, i) => (
                                        <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                                      ))}
                                    </div>
                                  </div>
                                  {tRate.comment && (
                                    <p className="text-stone-600 italic line-clamp-1">&ldquo;{tRate.comment}&rdquo;</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-1.5 text-xs">
                      {/* Rate Bake Button */}
                      <button
                        onClick={() => {
                          setRatingTargetCard(card);
                          setRatingStars(5);
                          setRatingTasterName(activeAccount.bakerName);
                          setRatingComment('');
                          setRatingBadge('👑 Masterpiece');
                        }}
                        className="py-1.5 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer text-[11px]"
                        title="Rate this bake and leave a tasting review"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>Rate Bake</span>
                      </button>

                      {matchedRecipe && (
                        <button
                          onClick={() => onOpenTreatDetail(matchedRecipe)}
                          className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-lg transition-colors text-center cursor-pointer text-[11px]"
                        >
                          Recipe
                        </button>
                      )}

                      {matchedRecipe && (
                        <button
                          onClick={() => onStartBake(matchedRecipe)}
                          className="py-1.5 px-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer text-[11px]"
                        >
                          <Flame className="w-3 h-3" />
                          <span>Bake</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          if (confirm(`Remove bake card for "${card.title}"?`)) {
                            onDeleteCompletedBakeCard(card.id);
                          }
                        }}
                        className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete bake record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </section>

      {/* =================================================================== */}
      {/* 4. BAKER PROFILE RANKINGS & LEADERBOARD                             */}
      {/* =================================================================== */}
      <section className="space-y-4">
        
        {/* Rankings Header */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-xl shadow-inner text-amber-700">
              🏆
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 font-display flex items-center gap-2">
                <span>Baker Profile Rankings</span>
                <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-900 rounded-full font-sans font-bold">
                  {accounts.length} Bakers
                </span>
              </h2>
              <p className="text-xs text-stone-500">
                Rankings between Chef K. K., Ashley, and visiting profilers based on completed bakes and reviews.
              </p>
            </div>
          </div>

          {/* Metric Selector */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-bold">
            {[
              { id: 'bakes', label: '🏆 Most Bakes' },
              { id: 'rating', label: '⭐ Rating' },
              { id: 'score', label: '⚡ Overall Score' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setRankingSortMetric(m.id as any)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  rankingSortMetric === m.id ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Podium Top 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* 2nd Place Silver */}
          {profileRankings[1] && (
            <div className="bg-white rounded-3xl border-2 border-stone-200 p-5 shadow-xs flex flex-col items-center text-center relative order-2 md:order-1">
              <span className="text-xs font-bold px-2.5 py-0.5 bg-stone-100 text-stone-700 rounded-full mb-2">
                🥈 #2 Silver
              </span>
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-3xl mb-2">
                {profileRankings[1].account.avatar || '👩‍🍳'}
              </div>
              <h3 className="text-sm font-bold text-stone-900 font-display">
                {profileRankings[1].account.bakerName}
              </h3>
              <span className="text-xs text-stone-500">{profileRankings[1].totalBakes} completed bakes</span>
              <div className="mt-3 flex items-center gap-1">
                <button
                  onClick={() => handleGiveCheer(profileRankings[1].account.id)}
                  className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cheer {(cheerMap[profileRankings[1].account.id] || 0) > 0 && `(+${cheerMap[profileRankings[1].account.id]})`}
                </button>
              </div>
            </div>
          )}

          {/* 1st Place Gold */}
          {profileRankings[0] && (
            <div className="bg-gradient-to-b from-amber-50 via-white to-amber-50/40 rounded-3xl border-2 border-amber-300 p-6 shadow-sm flex flex-col items-center text-center relative order-1 md:order-2 md:-mt-2">
              <span className="text-xs font-extrabold px-3 py-1 bg-amber-400 text-amber-950 rounded-full shadow-2xs mb-2">
                🥇 #1 Gold Champion
              </span>
              <div className="w-20 h-20 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center text-4xl mb-2 shadow-sm">
                {profileRankings[0].account.avatar || '👑'}
              </div>
              <h3 className="text-base font-extrabold text-stone-900 font-display">
                {profileRankings[0].account.bakerName}
              </h3>
              <span className="text-xs text-amber-800 font-semibold">{profileRankings[0].totalBakes} completed bakes · {profileRankings[0].avgRating}★</span>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => handleGiveCheer(profileRankings[0].account.id)}
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-extrabold rounded-xl shadow-2xs cursor-pointer"
                >
                  👑 Cheer King/Queen {(cheerMap[profileRankings[0].account.id] || 0) > 0 && `(+${cheerMap[profileRankings[0].account.id]})`}
                </button>
              </div>
            </div>
          )}

          {/* 3rd Place Bronze */}
          {profileRankings[2] && (
            <div className="bg-white rounded-3xl border-2 border-stone-200 p-5 shadow-xs flex flex-col items-center text-center relative order-3">
              <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-50 text-amber-900 rounded-full mb-2">
                🥉 #3 Bronze
              </span>
              <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-3xl mb-2">
                {profileRankings[2].account.avatar || '🧁'}
              </div>
              <h3 className="text-sm font-bold text-stone-900 font-display">
                {profileRankings[2].account.bakerName}
              </h3>
              <span className="text-xs text-stone-500">{profileRankings[2].totalBakes} completed bakes</span>
              <div className="mt-3 flex items-center gap-1">
                <button
                  onClick={() => handleGiveCheer(profileRankings[2].account.id)}
                  className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cheer {(cheerMap[profileRankings[2].account.id] || 0) > 0 && `(+${cheerMap[profileRankings[2].account.id]})`}
                </button>
              </div>
            </div>
          )}

        </div>

      </section>

      {/* =================================================================== */}
      {/* 5. TASTE SCRAPBOOK & MILESTONE BADGES                              */}
      {/* =================================================================== */}
      <section className="space-y-4">
        
        {/* Badges Ribbon */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-stone-900 font-display mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-600" />
            <span>Chef KK&apos;s Baker Milestone Badges</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {milestoneBadges.map((b) => (
              <div
                key={b.title}
                className={`p-3 rounded-xl border flex flex-col items-center text-center transition-all ${
                  b.unlocked
                    ? 'bg-purple-50/60 border-purple-200 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 opacity-50'
                }`}
              >
                <span className="text-2xl mb-1">{b.icon}</span>
                <h4 className="text-xs font-bold text-stone-900">{b.title}</h4>
                <p className="text-[10px] text-stone-500 mt-0.5 line-clamp-2">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Family Taste Test Reviews Grid */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-stone-900 font-display flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-pink-600" />
              <span>Family &amp; Friend Review Quotes</span>
            </h3>

            {activeAccount && !activeAccount.isOwner && (
              <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setReviewFilter('all')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    reviewFilter === 'all' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  All ({allReviews.length})
                </button>
                <button
                  onClick={() => setReviewFilter('my')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    reviewFilter === 'my' ? 'bg-pink-600 text-white shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  My Reviews
                </button>
                <button
                  onClick={() => setReviewFilter('owner')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    reviewFilter === 'owner' ? 'bg-amber-500 text-white shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  👑 Chef K. K.
                </button>
              </div>
            )}
          </div>

          {filteredReviews.length === 0 ? (
            <div className="text-center text-xs text-stone-400 py-6">
              No taste test reviews yet! Open any treat to record quotes from Dad, Mom, siblings, and friends.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-stone-50/70 rounded-xl border border-stone-200 p-4 shadow-2xs flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-purple-900">
                        {rev.tasterName} <span className="text-stone-400 font-normal">({rev.relation})</span>
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-stone-700 italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-2 border-t border-stone-200/60 text-[10px] text-stone-500 font-semibold truncate">
                    {rev.treatTitle}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>



      {/* =================================================================== */}
      {/* LOG FINISHED BAKE WITH PHOTO MODAL                                  */}
      {/* =================================================================== */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex items-center gap-1 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 px-2 py-1 rounded-lg transition-colors cursor-pointer mr-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Back</span>
                </button>
                <Camera className="w-5 h-5 text-pink-600 shrink-0" />
                <h3 className="text-base font-bold text-stone-900 font-display">
                  Create your Treat Card
                </h3>
              </div>
              <button
                onClick={() => setShowLogModal(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 flex items-center justify-center text-stone-700 hover:text-stone-900 transition-colors shadow-2xs cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Hidden file input for modal */}
            <input
              type="file"
              ref={logFileInputRef}
              onChange={handleLogModalPhotoUpload}
              accept="image/*"
              className="hidden"
            />

            <div className="space-y-4">
              
              {/* Recipe Selector */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Which Treat Recipe Did You Bake?
                </label>
                <select
                  value={logTreatId}
                  onChange={(e) => setLogTreatId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl bg-white text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                >
                  {treats.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.category})
                    </option>
                  ))}
                  <option value="custom">Other / Custom Treat Name</option>
                </select>
              </div>

              {logTreatId === 'custom' && (
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Custom Treat Name
                  </label>
                  <input
                    type="text"
                    value={logCustomTitle}
                    onChange={(e) => setLogCustomTitle(e.target.value)}
                    placeholder="e.g. My Grandma's Berry Cobbler"
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl"
                  />
                </div>
              )}

              {/* Photo Upload Box */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Upload Finished Bake Photo
                </label>
                <div className="flex items-center gap-4 p-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <div className="w-20 h-20 rounded-xl bg-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {logPhotoUrl ? (
                      <img src={logPhotoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-stone-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => logFileInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-xl shadow-2xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{logPhotoUrl ? 'Change Photo' : 'Choose Photo from Device'}</span>
                    </button>
                    <p className="text-[11px] text-stone-500">
                      Auto-compressed &amp; permanently saved to your Completed Bake Treat Cards.
                    </p>
                  </div>
                </div>
              </div>

              {/* Star Rating */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  How Did It Taste? (Rating)
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setLogRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= logRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-600 ml-2">
                    {logRating} Stars
                  </span>
                </div>
              </div>

              {/* Tasting Notes */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Tasting Notes &amp; Memory Quote
                </label>
                <textarea
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. Extra fluffy frosting, golden edges, family loved it!"
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Active Baker Attribution */}
              <div className="flex items-center gap-2 p-2.5 bg-pink-50 rounded-xl text-xs text-pink-900 border border-pink-100">
                <span className="text-base">{activeAccount.avatar || '👑'}</span>
                <span>
                  Credited to: <strong>{activeAccount.bakerName}</strong> ({activeAccount.role})
                </span>
              </div>

            </div>

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveLoggedBake}
                className="px-5 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Save Treat Card</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* RATE THIS BAKE MODAL */}
      {ratingTargetCard && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-pink-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-500 via-rose-500 to-pink-600 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Star className="w-5 h-5 text-amber-200 fill-amber-200" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-display text-white">
                    Rate This Bake
                  </h3>
                  <p className="text-xs text-amber-100">
                    Give feedback on {ratingTargetCard.bakerName}&apos;s treat
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRatingTargetCard(null)}
                className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Treat Summary Preview */}
              <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <img
                  src={ratingTargetCard.photo}
                  alt={ratingTargetCard.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/treat_confetti_cupcakes_1792273446720.jpg';
                  }}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-stone-200"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-stone-900 truncate font-display">
                    {ratingTargetCard.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-stone-500">
                    <span>Baker: {ratingTargetCard.bakerAvatar} {ratingTargetCard.bakerName}</span>
                    <span>•</span>
                    <span>{ratingTargetCard.completedDate}</span>
                  </div>
                </div>
              </div>

              {/* Taster Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">
                  Who is rating this treat?
                </label>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setRatingTasterName(acc.bakerName)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        ratingTasterName === acc.bakerName
                          ? 'bg-pink-600 text-white shadow-xs'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      <span>{acc.avatar || '👩‍🍳'}</span>
                      <span>{acc.bakerName}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={ratingTasterName}
                  onChange={(e) => setRatingTasterName(e.target.value)}
                  placeholder="Enter taster name (e.g. Ashley, Mom, Cousin Liam)"
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:border-pink-500"
                />
              </div>

              {/* Star Rating Selector */}
              <div className="space-y-1.5 text-center py-2 bg-amber-50/60 rounded-2xl border border-amber-200/80 p-3">
                <span className="text-xs font-bold text-stone-700 block">
                  Select Star Rating:
                </span>
                <div className="flex items-center justify-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingStars(star)}
                      className="p-1 hover:scale-125 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          ratingStars >= star
                            ? 'fill-amber-400 text-amber-500 drop-shadow-xs'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className="text-xs font-bold text-amber-900 font-display">
                  {ratingStars === 5 && '👑 Chef K. K. Masterpiece! (5/5)'}
                  {ratingStars === 4 && '⭐ Bakery Quality Delicious! (4/5)'}
                  {ratingStars === 3 && '😋 Good Homemade Treat! (3/5)'}
                  {ratingStars === 2 && '🍪 Pretty Good! (2/5)'}
                  {ratingStars === 1 && '🧑‍🍳 Good Effort! (1/5)'}
                </div>
              </div>

              {/* Quick Tasting Badge Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">
                  Pick a Tasting Badge:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '👑 Masterpiece',
                    '😋 10/10 Flavor',
                    '🧁 Perfect Frosting',
                    '🍫 Best Chocolate',
                    '⭐ Star Baker',
                    '✨ Family Favorite',
                  ].map((badge) => (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => setRatingBadge(badge)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        ratingBadge === badge
                          ? 'bg-amber-400 text-stone-900 font-bold shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tasting Note / Comment */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">
                  Tasting Review &amp; Reflections:
                </label>
                <textarea
                  rows={2}
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                  placeholder="How was the flavor, fluffiness, and look? (e.g. Frosting was super airy and cherries were sweet!)"
                  className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:border-pink-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setRatingTargetCard(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleRateCard(
                      ratingTargetCard,
                      ratingStars,
                      ratingTasterName,
                      ratingComment,
                      ratingBadge
                    )
                  }
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-600 hover:to-pink-700 text-white shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Star className="w-3.5 h-3.5 fill-white text-white" />
                  <span>Save Rating</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
