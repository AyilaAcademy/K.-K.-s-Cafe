import React, { useState, useRef } from 'react';
import { Clock, Users, Flame, Star, Sparkles, ChefHat, MoreVertical, Copy, Trash2, Calendar, Utensils, Camera } from 'lucide-react';
import { Treat, TreatStatus } from '../types/treat';

interface TreatCardProps {
  treat: Treat;
  onOpenDetail: (treat: Treat) => void;
  onStartBake: (treat: Treat) => void;
  onUpdateStatus: (id: string, newStatus: TreatStatus) => void;
  onDuplicate: (treat: Treat) => void;
  onDelete: (id: string) => void;
  onUpdateRecipePhoto?: (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => void;
}

export const TreatCard: React.FC<TreatCardProps> = ({
  treat,
  onOpenDetail,
  onStartBake,
  onUpdateStatus,
  onDuplicate,
  onDelete,
  onUpdateRecipePhoto,
}) => {
  const [imageError, setImageError] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCardFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select an image file (PNG, JPG, JPEG, WEBP).');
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
      if (dataUrls.length > 0 && onUpdateRecipePhoto) {
        // The last uploaded photo is set as the recipe picture
        const lastPhoto = dataUrls[dataUrls.length - 1];
        onUpdateRecipePhoto(treat.id, lastPhoto, dataUrls);
      }
    } catch (err) {
      console.error('Failed reading photos', err);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const statusColors: Record<TreatStatus, { text: string; bg: string }> = {
    dreaming: { text: 'text-indigo-800', bg: 'bg-indigo-50 border-indigo-200' },
    planned: { text: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
    ready: { text: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200' },
    baking: { text: 'text-rose-800', bg: 'bg-rose-50 border-rose-200' },
    baked: { text: 'text-purple-800', bg: 'bg-purple-50 border-purple-200' },
  };

  const statusLabels: Record<TreatStatus, string> = {
    dreaming: '💭 Dreaming',
    planned: '📋 Planned',
    ready: '🛒 Ready to Bake',
    baking: '👩‍🍳 Baking Now',
    baked: '✨ Freshly Baked',
  };

  const totalTime = treat.prepTimeMin + treat.bakeTimeMin;

  const avgRating = treat.reviews.length > 0
    ? (treat.reviews.reduce((acc, r) => acc + r.rating, 0) / treat.reviews.length).toFixed(1)
    : null;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col group relative">
      
      {/* Treat Image & Quick Status Bar */}
      <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
        {treat.image && !imageError ? (
          <img
            src={treat.image}
            alt={treat.title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 p-4 text-center">
            <ChefHat className="w-12 h-12 text-amber-500 mb-2 stroke-[1.5]" />
            <span className="text-xs font-semibold text-amber-900 line-clamp-1">{treat.category}</span>
          </div>
        )}

        {/* Status Dropdown Indicator */}
        <div className="absolute top-3 left-3 z-10">
          <select
            value={treat.status}
            onChange={(e) => onUpdateStatus(treat.id, e.target.value as TreatStatus)}
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border shadow-xs cursor-pointer focus:outline-hidden ${statusColors[treat.status].bg} ${statusColors[treat.status].text}`}
          >
            <option value="dreaming">💭 Dreaming</option>
            <option value="planned">📋 Planned</option>
            <option value="ready">🛒 Ready to Bake</option>
            <option value="baking">👩‍🍳 Baking Now</option>
            <option value="baked">✨ Freshly Baked</option>
          </select>
        </div>

        {/* Quick Menu & Photo Buttons */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          {onUpdateRecipePhoto && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleCardFileChange}
                accept="image/*"
                multiple
                className="hidden"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="w-7 h-7 bg-white/90 backdrop-blur-xs hover:bg-white text-stone-700 hover:text-pink-600 rounded-full flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                title="Add your own Treats Photo!"
              >
                <Camera className="w-3.5 h-3.5 text-pink-600" />
              </button>
            </>
          )}

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-7 h-7 bg-white/90 backdrop-blur-xs hover:bg-white text-stone-700 rounded-full flex items-center justify-center shadow-xs cursor-pointer"
              title="Options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-stone-200 py-1 z-30 text-xs">
                  <button
                    onClick={() => {
                      onDuplicate(treat);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-stone-700 hover:bg-stone-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-stone-400" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => {
                      onDelete(treat.id);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Target Occasion Ribbon */}
        {treat.targetOccasion && (
          <div className="absolute bottom-2 left-3 right-3 bg-stone-900/80 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded-md flex items-center gap-1.5 truncate">
            <Calendar className="w-3 h-3 text-amber-300 shrink-0" />
            <span className="truncate font-medium">{treat.targetOccasion}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Unboxed category and difficulty metadata */}
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-1.5 flex-wrap">
            <span className="font-medium text-stone-600">{treat.category}</span>
            <span aria-hidden="true">·</span>
            <span>{treat.difficulty}</span>
            {treat.isKidFriendly && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-pink-700">👶 {treat.kidAgeRecommendation || 'Ages 3+'}</span>
              </>
            )}
            {treat.bakeTimeMin === 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-700">No-Bake</span>
              </>
            )}
            {avgRating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-0.5 font-semibold text-amber-700">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400 inline" />
                  <span className="tabular-nums">{avgRating}</span>
                </span>
              </>
            )}
          </div>

          {/* Compact Dietary & Allergy Badges */}
          <div className="flex items-center gap-1 mb-2 flex-wrap">
            {treat.category === 'Holiday Christmas Specials' && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-gradient-to-r from-emerald-700 to-rose-700 text-white shadow-2xs border border-amber-300">
                🎄 Christmas Special
              </span>
            )}
            {treat.dietaryBadges && treat.dietaryBadges.length > 0 && treat.dietaryBadges.map((badge) => (
              <span
                key={badge}
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80"
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Title */}
          <h3 
            onClick={() => onOpenDetail(treat)}
            className="text-base font-bold text-stone-900 font-display group-hover:text-amber-800 transition-colors line-clamp-1 cursor-pointer"
          >
            {treat.title}
          </h3>

          <p className="text-xs text-stone-600 line-clamp-2 mt-1 leading-relaxed">
            {treat.description}
          </p>
        </div>

        {/* Metrics Row: Time & Yield (Tabular unboxed) */}
        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <div className="flex items-center gap-1.5" title="Prep + Bake time">
            <Clock className="w-3.5 h-3.5 text-stone-400" />
            <span className="tabular-nums font-medium">{totalTime} mins</span>
          </div>

          <div className="flex items-center gap-1.5" title="Servings / Yield">
            <Users className="w-3.5 h-3.5 text-stone-400" />
            <span className="tabular-nums font-medium">
              {treat.servings} treats {treat.currentMultiplier !== 1 && `(${treat.currentMultiplier}x)`}
            </span>
          </div>

          <div className="text-[11px] text-stone-500 font-medium">
            {treat.ingredients.length} items
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            onClick={() => onOpenDetail(treat)}
            className="w-full py-2 px-3 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5 text-stone-500" />
            <span>Recipe & Plan</span>
          </button>

          <button
            onClick={() => onStartBake(treat)}
            className="w-full py-2 px-3 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Bake Now</span>
          </button>
        </div>

      </div>
    </div>
  );
};
