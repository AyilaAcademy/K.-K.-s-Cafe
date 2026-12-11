import React, { useState, useRef } from 'react';
import { 
  BookOpen, 
  Search, 
  Plus, 
  Star, 
  Clock, 
  Flame, 
  Users, 
  Camera, 
  Upload, 
  Utensils, 
  ShoppingBag, 
  Edit3, 
  Sparkles,
  ChefHat,
  Filter,
  Check,
  Lock,
  Scale
} from 'lucide-react';
import { Treat, TreatCategory } from '../types/treat';
import { KK_CAFE_LOGO, HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';
import { BakerAccount, canEditBakeryRecipe } from '../utils/storage';
import { KitchenConverterModal } from './KitchenConverterModal';
import { getHolidayTheme, HolidayThemeId } from '../constants/holidayThemes';

interface RecipeBookViewProps {
  treats: Treat[];
  activeAccount?: BakerAccount;
  onOpenTreatDetail: (treat: Treat) => void;
  onStartBake: (treat: Treat) => void;
  onEditTreat: (treat: Treat) => void;
  onAddNewRecipe: () => void;
  onToggleFavorite: (treatId: string) => void;
  onUpdateRecipePhoto: (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => void;
  onToggleShoppingList: (treatId: string) => void;
  selectedGroceryTreatIds: string[];
  isHolidayTheme?: boolean;
  holidayThemeId?: HolidayThemeId;
  initialCategory?: string;
}

export const RecipeBookView: React.FC<RecipeBookViewProps> = ({
  treats,
  activeAccount,
  onOpenTreatDetail,
  onStartBake,
  onEditTreat,
  onAddNewRecipe,
  onToggleFavorite,
  onUpdateRecipePhoto,
  onToggleShoppingList,
  selectedGroceryTreatIds,
  isHolidayTheme = true,
  holidayThemeId,
  initialCategory,
}) => {
  const activeTheme = getHolidayTheme(holidayThemeId, isHolidayTheme);
  const themedIsHoliday = activeTheme.id !== 'everyday';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || (activeTheme.id === 'christmas' ? 'Holiday Christmas Specials' : 'all'));
  const [selectedDietary, setSelectedDietary] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showKidFriendlyOnly, setShowKidFriendlyOnly] = useState(false);
  const [showConverterModal, setShowConverterModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'prep' | 'cook' | 'newest'>('newest');

  // Hidden file input for quick photo upload on a recipe card
  const [uploadingTreatId, setUploadingTreatId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCardPhotoUploadClick = (treatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadingTreatId(treatId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !uploadingTreatId) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please upload an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    const readFileAsDataUrl = (file: File): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const dataUrls = await Promise.all(validFiles.map(readFileAsDataUrl));
      if (dataUrls.length > 0) {
        // The last uploaded photo is set as the recipe picture
        const lastPhoto = dataUrls[dataUrls.length - 1];
        onUpdateRecipePhoto(uploadingTreatId, lastPhoto, dataUrls);
        setUploadingTreatId(null);
      }
    } catch (err) {
      console.error('Failed reading photos', err);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Filter recipes
  const filteredRecipes = treats
    .filter((recipe) => {
      const matchesSearch =
        searchQuery === '' ||
        recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.ingredients.some((ing) => ing.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat = selectedCategory === 'all' || recipe.category === selectedCategory;
      const matchesFav = !showFavoritesOnly || !!recipe.isFavorite;
      const matchesKid = !showKidFriendlyOnly || !!recipe.isKidFriendly;
      const matchesDietary =
        selectedDietary === 'all' ||
        (recipe.dietaryBadges && recipe.dietaryBadges.some((b) => b.toLowerCase().includes(selectedDietary.toLowerCase())));

      return matchesSearch && matchesCat && matchesFav && matchesKid && matchesDietary;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'prep') return a.prepTimeMin - b.prepTimeMin;
      if (sortBy === 'cook') return a.bakeTimeMin - b.bakeTimeMin;
      return 0; // default order
    });

  const categories = [
    'all',
    'Holiday Christmas Specials',
    'Little Chefs & Fun',
    'Cakes & Cupcakes',
    'Cookies & Bars',
    'Pastries & Tarts',
    'Chilled & No-Bake',
    'Candy & Confections',
  ];

  const DIETARY_OPTIONS = [
    { id: 'all', label: 'All Diets' },
    { id: 'Nut-Free', label: '🥜 Nut-Free' },
    { id: 'Gluten-Free Option', label: '🌾 Gluten-Free Option' },
    { id: 'Dairy-Free', label: '🥛 Dairy-Free' },
    { id: 'Eggless', label: '🥚 Eggless' },
    { id: 'Vegan', label: '🌱 Vegan' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Hidden file input for photo upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        multiple
        className="hidden"
      />

      {/* 1. Recipe Book Header Banner */}
      <div className={`rounded-3xl text-white p-6 sm:p-8 shadow-sm relative overflow-hidden transition-all ${activeTheme.heroBannerGradient}`}>
        <img
          src={themedIsHoliday ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
          alt={themedIsHoliday ? `${activeTheme.name} Bakery` : "K. K.'s Café Bakery"}
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay pointer-events-none"
        />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 shadow-[0_0_20px_rgba(255,255,255,0.35)] shrink-0 ${activeTheme.heroRingBg}`}>
              <img
                src={KK_CAFE_LOGO}
                alt="K. K.'s Café Logo"
                className="w-full h-full object-cover"
              />
              {activeTheme.mascotEmoji && (
                <span className="absolute -top-1 -right-1 text-base select-none drop-shadow-xs">
                  {activeTheme.mascotEmoji}
                </span>
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-white/15 backdrop-blur-xs rounded-full text-xs font-semibold uppercase tracking-wider mb-1 border border-white/15">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>{activeTheme.editionLabel}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
                {activeTheme.recipeBookTitle}
              </h1>
              <p className={`text-xs sm:text-sm max-w-xl mt-0.5 ${activeTheme.heroSubtitleText}`}>
                {activeTheme.recipeBookSubtitle}
              </p>
            </div>
          </div>

          {/* Add Recipe Action */}
          <button
            onClick={onAddNewRecipe}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer ${activeTheme.heroCtaText}`}
          >
            <Plus className={`w-4 h-4 stroke-[3] ${activeTheme.heroCtaIcon}`} />
            <span>+ Add Recipe to Book</span>
          </button>
        </div>

        {/* Quick Recipe Metrics */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Recipes in Book</span>
            <span className="text-xl font-bold font-display tabular-nums">{treats.length} recipes</span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Bookmarked Favorites</span>
            <span className="text-xl font-bold font-display tabular-nums">
              {treats.filter((t) => t.isFavorite).length}
            </span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Quick Bakes (&le; 20 min cook)</span>
            <span className="text-xl font-bold font-display tabular-nums">
              {treats.filter((t) => t.bakeTimeMin <= 20).length}
            </span>
          </div>
          <div>
            <span className={`${activeTheme.heroMetaLabelText} block`}>Head Chef</span>
            <span className="text-base font-bold text-amber-200 block mt-0.5 truncate">
              Chef K. K. 👑
            </span>
          </div>
        </div>
      </div>

      {/* 2. Search, Filter & Category Bar */}
      <div className={`rounded-2xl border p-4 shadow-xs space-y-3.5 ${activeTheme.cardSurface}`}>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes by name, ingredient (flour, cocoa...), or tag..."
              className={`w-full pl-9 pr-4 py-2 text-xs border rounded-xl focus:outline-hidden focus:ring-2 bg-white ${activeTheme.inputRing}`}
            />
          </div>

          {/* Favorites Filter Toggle */}
          <button
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer shrink-0 ${
              showFavoritesOnly
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-amber-500 text-amber-500' : 'text-stone-400'}`} />
            <span>Favorites</span>
          </button>

          {/* Little Chefs Filter Toggle */}
          <button
            onClick={() => setShowKidFriendlyOnly(!showKidFriendlyOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer shrink-0 ${
              showKidFriendlyOnly
                ? `${activeTheme.softBadgeBg} font-bold shadow-2xs`
                : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            <span>👶 Little Chefs (Simple)</span>
          </button>

          {/* Baker's Converter & Substitutions Tool */}
          <button
            onClick={() => setShowConverterModal(true)}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border rounded-xl transition-colors cursor-pointer shrink-0 shadow-2xs ${activeTheme.themeBtnSurface}`}
            title="Kitchen Baker's Converter & Substitutions: Cups ⇄ Grams/Oz, baking swaps, pan sizes"
          >
            <Scale className={`w-3.5 h-3.5 ${activeTheme.headerIconAccent}`} />
            <span>⚖️ Baker&apos;s Converter &amp; Substitutions</span>
          </button>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-stone-600 shrink-0">
            <span className="font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg bg-white cursor-pointer"
            >
              <option value="newest">Recently Added</option>
              <option value="name">Recipe Name (A-Z)</option>
              <option value="prep">Prep Time (Fastest)</option>
              <option value="cook">Cooking Time (Fastest)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => {
            const isHolidayCat = cat === 'Holiday Christmas Specials';
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? `${activeTheme.activeNavBtn} font-bold`
                    : isHolidayCat
                    ? `${activeTheme.themeBtnSurface} font-bold`
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat === 'all' ? 'All Recipes' : isHolidayCat ? '🎄 Holiday Specials' : cat}
              </button>
            );
          })}
        </div>

        {/* Dietary Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs pt-2 border-t border-stone-100">
          <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-stone-400" /> Dietary:
          </span>
          {DIETARY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedDietary(opt.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedDietary === opt.id
                  ? 'bg-emerald-600 text-white font-bold shadow-2xs'
                  : 'bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Recipe Cards Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center shadow-xs">
          <ChefHat className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800 font-display">
            No recipes found in your recipe book
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search query, or add your favorite new recipe with ingredients, cooking times, and a photo!
          </p>
          <button
            onClick={onAddNewRecipe}
            className="px-5 py-2.5 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            + Add Recipe Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => {
            const totalTime = recipe.prepTimeMin + recipe.bakeTimeMin;
            const isInCart = selectedGroceryTreatIds.includes(recipe.id);

            return (
              <div
                key={recipe.id}
                className={`rounded-3xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group relative ${activeTheme.cardSurface}`}
              >
                {/* Photo Header with Upload trigger & Bookmark */}
                <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
                  {recipe.image ? (
                    <img
                      src={
                        recipe.image.startsWith('/src/assets/images/')
                          ? recipe.image.replace('/src/assets/images/', '/')
                          : recipe.image
                      }
                      alt={recipe.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (recipe.id === 'magic-peanut-butter-cookies') {
                          target.src = '/treat_magic_butter_cookies_1792274637344.jpg';
                        } else if (target.src.includes('/src/assets/images/')) {
                          target.src = target.src.replace('/src/assets/images/', '/');
                        } else {
                          target.src = '/treat_confetti_cupcakes_1792273446720.jpg';
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-pink-50 to-amber-50">
                      <ChefHat className="w-12 h-12 text-pink-400 mb-1" />
                      <span className="text-xs font-semibold text-pink-900">{recipe.category}</span>
                    </div>
                  )}

                  {/* Bookmark Star Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(recipe.id);
                    }}
                    className="absolute top-3 left-3 p-1.5 bg-white/90 backdrop-blur-xs hover:bg-white rounded-full shadow-xs cursor-pointer transition-transform active:scale-95"
                    title={recipe.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        recipe.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-stone-400 hover:text-amber-400'
                      }`}
                    />
                  </button>

                  {/* Photo Upload / Change Button */}
                  <button
                    onClick={(e) => handleCardPhotoUploadClick(recipe.id, e)}
                    className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1 bg-white/95 backdrop-blur-xs hover:bg-white text-stone-800 hover:text-pink-600 rounded-full text-[11px] font-bold shadow-xs cursor-pointer transition-all active:scale-95 border border-white/60 hover:border-pink-300"
                    title="Add your own Treats Photo!"
                  >
                    <Camera className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                    <span>Add your own Treats Photo!</span>
                  </button>

                  {/* Category Pill Tag on Photo */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span className="bg-stone-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                      {recipe.category}
                    </span>
                    {recipe.isKidFriendly && (
                      <span className="bg-pink-600/90 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                        👶 {recipe.kidAgeRecommendation || 'Ages 3+'}
                      </span>
                    )}
                    {recipe.bakeTimeMin === 0 && (
                      <span className="bg-amber-500/90 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                        ✨ No-Bake
                      </span>
                    )}
                  </div>
                </div>

                {/* Recipe Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    {/* Recipe Name */}
                    <h3 
                      onClick={() => onOpenTreatDetail(recipe)}
                      className="text-lg font-bold text-stone-900 font-display group-hover:text-pink-700 transition-colors cursor-pointer line-clamp-1"
                    >
                      {recipe.title}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-2 mt-1 leading-relaxed">
                      {recipe.description}
                    </p>

                    {/* Specific Prep Time & Cooking Time Fields (Explicitly shown) */}
                    <div className="mt-3.5 grid grid-cols-3 gap-2 bg-stone-50 p-2.5 rounded-2xl border border-stone-100 text-center text-xs">
                      <div>
                        <span className="text-[10px] font-semibold text-stone-400 block uppercase">
                          Prep Time
                        </span>
                        <span className="font-bold text-stone-800 font-display tabular-nums">
                          {recipe.prepTimeMin}m
                        </span>
                      </div>

                      <div className="border-x border-stone-200">
                        <span className="text-[10px] font-semibold text-stone-400 block uppercase">
                          Cook Time
                        </span>
                        <span className="font-bold text-pink-700 font-display tabular-nums">
                          {recipe.bakeTimeMin}m
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-semibold text-stone-400 block uppercase">
                          Yield
                        </span>
                        <span className="font-bold text-stone-800 font-display tabular-nums">
                          {recipe.servings} treats
                        </span>
                      </div>
                    </div>

                    {/* Ingredients count & Steps count */}
                    <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
                      <span>Ingredients: <strong>{recipe.ingredients.length} items</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Steps: <strong>{recipe.steps.length} steps</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>{recipe.difficulty}</span>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => onOpenTreatDetail(recipe)}
                        className="py-2 px-3 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Utensils className="w-3.5 h-3.5 text-stone-500" />
                        <span>View Recipe</span>
                      </button>

                      <button
                        onClick={() => onStartBake(recipe)}
                        className={`py-2 px-3 text-xs font-semibold rounded-xl shadow-2xs transition-opacity hover:opacity-90 flex items-center justify-center gap-1.5 cursor-pointer ${activeTheme.activeNavBtn}`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>Bake Now</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        onClick={() => onToggleShoppingList(recipe.id)}
                        className={`text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                          isInCart ? 'text-emerald-700 font-semibold' : 'text-stone-500 hover:text-stone-800'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{isInCart ? '✓ In Shopping List' : '+ Add to Shopping List'}</span>
                      </button>

                      {canEditBakeryRecipe(recipe, activeAccount) ? (
                        <button
                          onClick={() => onEditTreat(recipe)}
                          className="text-[11px] font-medium text-stone-400 hover:text-pink-600 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Recipe</span>
                        </button>
                      ) : (
                        <span 
                          title="Official K. K.'s Café Signature Recipe · Ingredients and steps are locked to preserve the original recipe"
                          className="text-[10px] font-semibold text-stone-400 flex items-center gap-1 select-none py-0.5 px-1 bg-stone-100 rounded-md border border-stone-200"
                        >
                          <Lock className="w-3 h-3 text-stone-400" />
                          <span>Official Recipe</span>
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Kitchen Converter & Substitutions Modal */}
      <KitchenConverterModal
        isOpen={showConverterModal}
        onClose={() => setShowConverterModal(false)}
      />

    </div>
  );
};
