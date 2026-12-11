import React, { useState } from 'react';
import { 
  X, 
  ArrowLeft,
  Clock, 
  Users, 
  Flame, 
  ChefHat, 
  Calendar, 
  Star, 
  Check, 
  ShoppingBag, 
  Printer, 
  Heart, 
  MessageSquare, 
  Sparkles,
  CheckCircle2,
  Circle,
  Plus,
  Camera
} from 'lucide-react';
import { Treat, TasteReview } from '../types/treat';
import { optimizeImages } from '../utils/imageOptimizer';
import { formatAmount } from '../utils/storage';
import { PrintModal } from './PrintModal';
import { buildGiftTagsBodyHtml } from '../utils/printHelper';

interface TreatDetailModalProps {
  treat: Treat;
  onClose: () => void;
  onStartBake: (treat: Treat) => void;
  onUpdateMultiplier: (id: string, multiplier: number) => void;
  onTogglePantryIngredient: (treatId: string, ingredientId: string) => void;
  onAddReview: (treatId: string, review: Omit<TasteReview, 'id' | 'date'>) => void;
  isInShoppingList: boolean;
  onToggleShoppingList: (treatId: string) => void;
  onUpdateRecipePhoto?: (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => void;
  onMarkCompleteWithPhoto?: (treat: Treat) => void;
  onUpdateBakerNotes?: (treatId: string, notes: string) => void;
}

export const TreatDetailModal: React.FC<TreatDetailModalProps> = ({
  treat,
  onClose,
  onStartBake,
  onUpdateMultiplier,
  onTogglePantryIngredient,
  onAddReview,
  isInShoppingList,
  onToggleShoppingList,
  onUpdateRecipePhoto,
  onMarkCompleteWithPhoto,
  onUpdateBakerNotes,
}) => {
  const [activeTab, setActiveTab] = useState<'recipe' | 'notes' | 'reviews'>('recipe');
  const [tasterName, setTasterName] = useState('KK');
  const [relation, setRelation] = useState('Me (Baker)');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [badge, setBadge] = useState('Super Delicious');
  const [showAddReview, setShowAddReview] = useState(false);
  const [showGiftTagsModal, setShowGiftTagsModal] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [customNotes, setCustomNotes] = useState(treat.bakerNotes || treat.daughterNotes || '');
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    try {
      const dataUrls = await optimizeImages(validFiles, { maxWidth: 1200, maxHeight: 1200, quality: 0.82 });
      if (dataUrls.length > 0 && onUpdateRecipePhoto) {
        // The last uploaded photo becomes the picture for the recipe
        const lastPhoto = dataUrls[dataUrls.length - 1];
        onUpdateRecipePhoto(treat.id, lastPhoto, dataUrls);
      }
    } catch (err) {
      console.error('Failed optimizing photo', err);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const multiplier = treat.currentMultiplier || 1;
  const currentServings = Math.round(treat.baseServings * multiplier);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddReview(treat.id, {
      tasterName: tasterName.trim() || 'Guest Taster',
      relation,
      rating,
      comment: comment.trim(),
      badge,
    });
    setComment('');
    setShowAddReview(false);
  };

  const [showPrintModal, setShowPrintModal] = useState(false);

  const generateRecipePrintHtml = () => {
    const mult = multiplier;
    const scaledServings = Math.round(treat.baseServings * mult);
    return `
      <div style="display: flex; gap: 16px; margin-bottom: 20px;">
        <div style="flex: 1;">
          <span class="badge">${treat.category}</span>
          <span class="badge">${treat.difficulty}</span>
          ${treat.isKidFriendly ? `<span class="badge" style="background: #fef3c7; color: #92400e; border-color: #fde68a;">👶 Little Chefs (${treat.kidAgeRecommendation || 'Kids'})</span>` : ''}
          <div style="margin-top: 10px; font-size: 13px; color: #475569;">${treat.description}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: #f8fafc; padding: 12px; border-radius: 8px; margin-bottom: 20px; text-align: center; border: 1px solid #e2e8f0;">
        <div>
          <div style="font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: bold;">Prep Time</div>
          <div style="font-size: 15px; font-weight: bold; color: #0f172a;">${treat.prepTimeMin} mins</div>
        </div>
        <div>
          <div style="font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: bold;">Cook Time</div>
          <div style="font-size: 15px; font-weight: bold; color: #db2777;">${treat.bakeTimeMin} mins</div>
        </div>
        <div>
          <div style="font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: bold;">Yield</div>
          <div style="font-size: 15px; font-weight: bold; color: #0f172a;">${scaledServings} treats (${mult}x batch)</div>
        </div>
      </div>

      <div class="section-title">Ingredients Checklist</div>
      <ul class="checklist">
        ${treat.ingredients.map(ing => `
          <li class="check-item">
            <span class="checkbox-square"></span>
            <div>
              <strong>${formatAmount(ing.amount * mult)} ${ing.unit}</strong> ${ing.name}
              ${ing.inPantry ? '<span style="font-size: 10px; color: #d97706; margin-left: 6px;">[In Pantry]</span>' : ''}
            </div>
          </li>
        `).join('')}
      </ul>

      ${treat.equipment && treat.equipment.length > 0 ? `
        <div class="section-title">Kitchen Equipment Needed</div>
        <div style="font-size: 12px; color: #334155; margin-bottom: 15px;">
          ${treat.equipment.join(' • ')}
        </div>
      ` : ''}

      <div class="section-title">Step-by-Step Instructions</div>
      <div style="margin-top: 12px;">
        ${treat.steps.map((step, idx) => `
          <div class="step-row">
            <span class="step-num">${idx + 1}</span>
            <div style="flex: 1;">
              <div style="font-weight: bold; font-size: 13px; color: #0f172a; margin-bottom: 2px;">
                ${step.title}
                ${step.durationMin ? `<span style="font-weight: normal; font-size: 11px; color: #64748b; margin-left: 6px;">(${step.durationMin} min)</span>` : ''}
                ${step.isKidTask ? `<span class="badge" style="background: #fdf2f8; color: #db2777; margin-left: 6px;">👶 Little Chef Job</span>` : ''}
              </div>
              <div style="font-size: 12px; color: #334155; line-height: 1.4;">
                ${step.instruction}
              </div>
              ${step.tip ? `<div style="font-size: 11px; color: #9a3412; background: #fff7ed; padding: 4px 8px; border-radius: 4px; margin-top: 4px;">Tip: ${step.tip}</div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>

      ${treat.chefTip ? `
        <div class="tip-box">
          <strong>Chef K. K.'s Pro Baking Tip:</strong> ${treat.chefTip}
        </div>
      ` : ''}

      ${treat.daughterNotes ? `
        <div style="background: #fdf2f8; border-left: 3px solid #ec4899; padding: 8px 12px; font-size: 12px; color: #831843; margin-top: 10px; border-radius: 4px;">
          <strong>Daughter's Notes:</strong> ${treat.daughterNotes}
        </div>
      ` : ''}
    `;
  };

  const generateRecipePlainText = () => {
    const mult = multiplier;
    const scaledServings = Math.round(treat.baseServings * mult);
    const lines: string[] = [];
    lines.push(`🧁 KK CAFÉ RECIPE: ${treat.title.toUpperCase()}`);
    lines.push(`Category: ${treat.category} | Difficulty: ${treat.difficulty} | Yield: ${scaledServings} treats (${mult}x batch)`);
    lines.push(`Prep Time: ${treat.prepTimeMin}m | Cook Time: ${treat.bakeTimeMin}m`);
    lines.push(`----------------------------------------`);
    lines.push(`INGREDIENTS:`);
    treat.ingredients.forEach((ing) => {
      lines.push(`  [ ] ${formatAmount(ing.amount * mult)} ${ing.unit} ${ing.name}`);
    });
    if (treat.equipment && treat.equipment.length > 0) {
      lines.push(`\nEQUIPMENT: ${treat.equipment.join(', ')}`);
    }
    lines.push(`\nINSTRUCTIONS:`);
    treat.steps.forEach((step, idx) => {
      lines.push(`  ${idx + 1}. ${step.title}: ${step.instruction}`);
    });
    if (treat.chefTip) {
      lines.push(`\nCHEF TIP: ${treat.chefTip}`);
    }
    return lines.join('\n');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
        <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150 relative flex flex-col">
          
          {/* Modal Header Bar with Close and Prominent Back Button */}
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3.5 sm:py-4 border-b border-stone-100 flex items-center justify-between no-print gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs border border-stone-200"
                title="Go back to recipes"
              >
                <ArrowLeft className="w-4 h-4 text-stone-700" />
                <span>Back</span>
              </button>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-800 truncate">
                {treat.category}
              </span>
              <span className="text-xs text-stone-400 font-medium hidden sm:inline">·</span>
              <span className="text-xs text-stone-500 font-medium hidden sm:inline">{treat.difficulty}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowGiftTagsModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
                title="Print adorable gift tags & treat box labels"
              >
                <span>🎁</span>
                <span className="hidden sm:inline">Print Gift Tags</span>
              </button>
              <button
                onClick={() => setShowPrintModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-xl transition-colors cursor-pointer"
                title="Print or export recipe card"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print Recipe</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Treat Hero Showcase */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-56 aspect-4/3 sm:aspect-square rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 relative group">
              {treat.image ? (
                <img
                  src={
                    treat.image.startsWith('/src/assets/images/')
                      ? treat.image.replace('/src/assets/images/', '/')
                      : treat.image
                  }
                  alt={treat.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    if (treat.id === 'magic-peanut-butter-cookies') {
                      target.src = '/treat_magic_butter_cookies_1792274637344.jpg';
                    } else if (target.src.includes('/src/assets/images/')) {
                      target.src = target.src.replace('/src/assets/images/', '/');
                    } else {
                      target.src = '/treat_confetti_cupcakes_1792273446720.jpg';
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-pink-50 text-pink-400">
                  <ChefHat className="w-12 h-12 mb-1" />
                  <span className="text-xs font-semibold">{treat.category}</span>
                </div>
              )}

              {/* Add your own treats photo! Button overlay */}
              {onUpdateRecipePhoto && (
                <>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    multiple
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-stone-900/80 hover:bg-stone-900 text-white rounded-xl text-xs font-bold backdrop-blur-xs transition-all shadow-sm cursor-pointer border border-white/20 active:scale-95"
                    title="Add your own Treats Photo! (Last uploaded photo becomes recipe picture)"
                  >
                    <Camera className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                    <span>Add your own Treats Photo!</span>
                  </button>
                </>
              )}
            </div>

            {/* Gallery thumbnails if multiple photos exist */}
            {treat.uploadedPhotos && treat.uploadedPhotos.length > 1 && (
              <div className="w-full sm:w-56 -mt-3 mb-1">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  {treat.uploadedPhotos.map((photo, pIdx) => {
                    const isCover = photo === treat.image;
                    return (
                      <button
                        key={`detail-thumb-${pIdx}`}
                        onClick={() => onUpdateRecipePhoto?.(treat.id, photo)}
                        className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                          isCover
                            ? 'border-pink-600 ring-1 ring-pink-300 scale-105'
                            : 'border-stone-200 hover:border-pink-300 opacity-75 hover:opacity-100'
                        }`}
                        title={isCover ? 'Current Recipe Picture' : 'Set as Recipe Picture'}
                      >
                        <img src={photo} alt={`Photo ${pIdx + 1}`} className="w-full h-full object-cover" />
                        {isCover && (
                          <span className="absolute top-0.5 right-0.5 bg-pink-600 text-white rounded-full p-0.5 text-[7px] leading-none">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex-1 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 font-display">
                {treat.title}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {treat.description}
              </p>

              {/* Dietary & Allergy Badges */}
              {treat.dietaryBadges && treat.dietaryBadges.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {treat.dietaryBadges.map((badge, bIdx) => (
                    <span
                      key={bIdx}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}

              {/* Target Occasion Tag */}
              {treat.targetOccasion && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200/80 rounded-lg text-xs font-semibold text-amber-900">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Scheduled for: {treat.targetOccasion}</span>
                  {treat.targetDate && <span className="text-amber-700 font-normal">({treat.targetDate})</span>}
                </div>
              )}

              {/* Preparation Time, Cooking Time & Servings Strip */}
              <div className="grid grid-cols-3 gap-2 bg-stone-50 p-2.5 rounded-2xl border border-stone-200 text-center text-xs">
                <div>
                  <span className="text-[10px] font-semibold text-stone-500 block uppercase">Preparation Time</span>
                  <span className="font-bold text-stone-900 font-display tabular-nums">{treat.prepTimeMin} mins</span>
                </div>
                <div className="border-x border-stone-200">
                  <span className="text-[10px] font-semibold text-stone-500 block uppercase">Cooking Time</span>
                  <span className="font-bold text-pink-700 font-display tabular-nums">
                    {treat.bakeTimeMin > 0 ? `${treat.bakeTimeMin} mins` : 'No-Bake ✨'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-stone-500 block uppercase">Servings / Yield</span>
                  <span className="font-bold text-stone-900 font-display tabular-nums">{currentServings} treats</span>
                </div>
              </div>

              {/* Action Buttons: Shopping List & Bake Now */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5 no-print">
                <button
                  onClick={() => onToggleShoppingList(treat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    isInShoppingList
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  <span>{isInShoppingList ? '✓ In Shopping List' : '+ Add to Shopping List'}</span>
                </button>

                <button
                  onClick={() => onStartBake(treat)}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-700 active:bg-pink-800 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Start Baking Session</span>
                </button>

                {onMarkCompleteWithPhoto && treat.status !== 'baked' && (
                  <button
                    onClick={() => {
                      onClose();
                      onMarkCompleteWithPhoto(treat);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-xs transition-colors cursor-pointer"
                    title="Mark as complete and save finished photo as recipe cover"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Mark Complete with Photo</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-stone-200 flex items-center gap-4 text-xs font-semibold no-print">
            <button
              onClick={() => setActiveTab('recipe')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'recipe'
                  ? 'border-pink-600 text-pink-700 font-bold'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              Recipe & Ingredients
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'notes'
                  ? 'border-pink-600 text-pink-700 font-bold'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              Chef Notes & Decorating
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'reviews'
                  ? 'border-pink-600 text-pink-700 font-bold'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              Taste Test Reviews ({treat.reviews.length})
            </button>
          </div>

          {/* TAB 1: Recipe & Ingredients */}
          {activeTab === 'recipe' && (
            <div className="space-y-6">
              
              {/* Batch Scaler */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-stone-900 block font-display">
                    Batch Size & Servings Scaler
                  </span>
                  <span className="text-xs text-stone-500">
                    Adjust to automatically recalculate ingredient quantities.
                  </span>
                </div>

                <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-stone-200 shadow-2xs">
                  {[0.5, 1, 1.5, 2, 3].map((m) => (
                    <button
                      key={m}
                      onClick={() => onUpdateMultiplier(treat.id, m)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        multiplier === m
                          ? 'bg-pink-600 text-white shadow-2xs'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                      }`}
                    >
                      {m}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Ingredients List */}
              <div>
                <h3 className="text-sm font-bold text-stone-900 font-display mb-2 flex items-center justify-between">
                  <span>Ingredients ({treat.ingredients.length} items)</span>
                  <span className="text-xs font-normal text-stone-400">
                    Click checkmark to verify in kitchen pantry
                  </span>
                </h3>

                <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden bg-white">
                  {treat.ingredients.map((ing) => {
                    const scaledAmt = ing.amount * multiplier;
                    return (
                      <div
                        key={ing.id}
                        onClick={() => onTogglePantryIngredient(treat.id, ing.id)}
                        className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-stone-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          {ing.inPantry ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100 shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-stone-300 shrink-0" />
                          )}
                          <span className={`text-xs sm:text-sm ${ing.inPantry ? 'text-stone-500' : 'font-medium text-stone-800'}`}>
                            {ing.name}
                          </span>
                        </div>

                        <span className="text-xs sm:text-sm font-bold text-stone-900 tabular-nums shrink-0">
                          {formatAmount(scaledAmt)} {ing.unit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Equipment Needed */}
              {treat.equipment && treat.equipment.length > 0 && (
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80">
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ChefHat className="w-4 h-4 text-amber-600" />
                    <span>Kitchen Tools Needed</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {treat.equipment.map((eq, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 bg-white rounded-lg border border-amber-200 text-stone-700 font-medium">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Step-by-Step Instructions */}
              <div>
                <h3 className="text-sm font-bold text-stone-900 font-display mb-3">
                  Step-by-Step Instructions ({treat.steps.length} steps)
                </h3>

                <div className="space-y-3">
                  {treat.steps.map((step, idx) => (
                    <div
                      key={step.id}
                      className="p-4 rounded-2xl border border-stone-200 bg-white space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-pink-700">
                            Step {idx + 1}: {step.title}
                          </span>
                          {step.isKidTask && (
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-pink-100 text-pink-800 rounded-md border border-pink-200 shadow-2xs">
                              🌟 Little Chef Job!
                            </span>
                          )}
                        </div>
                        {step.durationMin > 0 && (
                          <span className="text-[11px] font-mono text-stone-500 tabular-nums flex items-center gap-1">
                            <Clock className="w-3 h-3 text-stone-400" />
                            {step.durationMin} mins
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {step.instruction}
                      </p>

                      {step.tip && (
                        <div className="mt-2 text-xs bg-amber-50 text-amber-900 p-2.5 rounded-xl border border-amber-200/60 font-medium">
                          💡 <strong>Chef Tip:</strong> {step.tip}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Chef Sparkle Tip */}
              {treat.chefTip && (
                <div className="p-4 bg-pink-50/70 rounded-2xl border border-pink-200 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-pink-900 uppercase tracking-wide">
                      K. K. Café Secret Baker Tip
                    </h4>
                    <p className="text-xs text-pink-950 mt-1 leading-relaxed">
                      {treat.chefTip}
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: Chef Notes & Decorating */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              {/* Chef K.K. & Ashley's Secret Bakery Tips */}
              <div className="p-5 bg-gradient-to-r from-pink-50 via-rose-50/50 to-amber-50/50 rounded-2xl border border-pink-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-stone-900 font-display flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-600" />
                    <span>Chef K.K. &amp; Ashley&apos;s Secret Bakery Tips</span>
                  </h4>
                  {!isEditingNotes ? (
                    <button
                      onClick={() => {
                        setCustomNotes(treat.bakerNotes || '');
                        setIsEditingNotes(true);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-pink-700 bg-white hover:bg-pink-100 border border-pink-200 rounded-lg transition-colors cursor-pointer shadow-2xs"
                    >
                      ✏️ Edit Tips
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          if (onUpdateBakerNotes) {
                            onUpdateBakerNotes(treat.id, customNotes);
                          }
                          setIsEditingNotes(false);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                      >
                        ✓ Save Tips
                      </button>
                      <button
                        onClick={() => setIsEditingNotes(false)}
                        className="px-2 py-1 text-xs text-stone-500 hover:text-stone-700 rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {isEditingNotes ? (
                  <textarea
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    rows={4}
                    placeholder="Add insider bakery tips, oven timing secrets, flavor variations, or chilling advice..."
                    className="w-full text-xs sm:text-sm p-3 bg-white border border-pink-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-pink-500 text-stone-800"
                  />
                ) : (
                  <p className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-line bg-white/75 p-3.5 rounded-xl border border-pink-100/80 shadow-2xs">
                    {treat.bakerNotes || 'No secret tips saved yet! Click "Edit Tips" to record insider bakery tricks, chilling times, or special touches.'}
                  </p>
                )}
              </div>

              <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <h4 className="text-sm font-bold text-stone-900 font-display">
                  KK&apos;s Personal Baking Notes
                </h4>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {treat.daughterNotes || 'No notes added yet! Write tips, flavor experiments, or who requested this treat.'}
                </p>
              </div>

              {treat.decoratingIdeas && (
                <div className="p-5 bg-pink-50/60 rounded-2xl border border-pink-200 space-y-2">
                  <h4 className="text-sm font-bold text-pink-900 font-display flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-600" />
                    <span>Decorating & Presentation Style</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-pink-950 leading-relaxed">
                    {treat.decoratingIdeas}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Taste Test Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 font-display">
                  Family & Friend Taste Ratings
                </h4>
                <button
                  onClick={() => setShowAddReview(!showAddReview)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Taste Review</span>
                </button>
              </div>

              {/* Review submit form */}
              {showAddReview && (
                <form onSubmit={handleReviewSubmit} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">Taster Name</label>
                      <input
                        type="text"
                        value={tasterName}
                        onChange={(e) => setTasterName(e.target.value)}
                        placeholder="e.g. Dad, Mom, KK"
                        className="w-full px-3 py-1.5 text-xs border border-stone-300 rounded-lg bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">Relation</label>
                      <select
                        value={relation}
                        onChange={(e) => setRelation(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-stone-300 rounded-lg bg-white"
                      >
                        <option value="Me (Baker)">Me (Baker)</option>
                        <option value="Mom">Mom</option>
                        <option value="Dad">Dad</option>
                        <option value="Grandma">Grandma</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Best Friend">Best Friend</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Star Rating</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Review Comment</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How did it taste? What was the favorite part?"
                      rows={2}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddReview(false)}
                      className="px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-200 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-lg shadow-2xs"
                    >
                      Save Review
                    </button>
                  </div>
                </form>
              )}

              {/* Review cards */}
              {treat.reviews.length === 0 ? (
                <div className="text-center py-8 text-stone-400 text-xs">
                  No taste reviews logged yet! Once you bake this treat, gather the family to taste and rate it!
                </div>
              ) : (
                <div className="space-y-3">
                  {treat.reviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-white rounded-2xl border border-stone-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-stone-900">{rev.tasterName}</span>
                          <span className="text-[11px] text-stone-500">({rev.relation})</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-stone-700 italic">
                        &ldquo;{rev.comment}&rdquo;
                      </p>

                      {rev.badge && (
                        <div className="pt-1">
                          <span className="text-[10px] px-2 py-0.5 bg-pink-50 text-pink-800 rounded-md font-semibold border border-pink-100">
                            ★ {rev.badge}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Sticky Bottom Action Bar with Prominent Back Button */}
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-stone-200 flex items-center justify-between gap-3 shadow-lg rounded-b-3xl no-print">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer border border-stone-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Recipes</span>
          </button>
          
          <button
            type="button"
            onClick={() => onStartBake(treat)}
            className="flex items-center gap-1.5 px-4 sm:px-5 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold rounded-xl text-xs shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-white" />
            <span>🔥 Start Baking Now</span>
          </button>
        </div>

      </div>
    </div>

    {/* Dedicated Print & Export Preview Modal */}
    <PrintModal
      isOpen={showPrintModal}
      onClose={() => setShowPrintModal(false)}
      title={treat.title}
      subtitle={`Category: ${treat.category} · Yield: ${Math.round(treat.baseServings * multiplier)} treats · Prep: ${treat.prepTimeMin}m · Cook: ${treat.bakeTimeMin}m`}
      htmlContent={generateRecipePrintHtml()}
      plainTextContent={generateRecipePlainText()}
      documentType="recipe"
    />

    {/* Dedicated Gift Tags & Treat Box Labels Print Modal */}
    <PrintModal
      isOpen={showGiftTagsModal}
      onClose={() => setShowGiftTagsModal(false)}
      title={`${treat.title} - Bakery Gift Tags`}
      subtitle="4 adorable cut-out gift tags & treat box labels for pastry bags, boxes, or gifts"
      htmlContent={buildGiftTagsBodyHtml(treat)}
      plainTextContent={`K. K. Café Treat Studio Gift Tags\nTreat: ${treat.title}\nBaked with Love by Chef K.K. & Ashley\nDate: ${new Date().toLocaleDateString()}`}
      documentType="gift_tags"
    />
  </>
);
};

