import React, { useState, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  Camera, 
  Check, 
  Sparkles, 
  PartyPopper, 
  Star, 
  Calendar, 
  Clock, 
  ChefHat, 
  Upload,
  AlertCircle
} from 'lucide-react';
import { Treat } from '../types/treat';
import { kitchenAudio } from '../utils/audio';
import { optimizeImages } from '../utils/imageOptimizer';

interface MarkCompleteWithPhotoModalProps {
  treat: Treat;
  isOpen: boolean;
  onClose: () => void;
  onConfirmComplete: (
    treatId: string, 
    coverPhotoUrl: string, 
    batchPhotos?: string[], 
    notes?: string, 
    rating?: number
  ) => void;
}

export const MarkCompleteWithPhotoModal: React.FC<MarkCompleteWithPhotoModalProps> = ({
  treat,
  isOpen,
  onClose,
  onConfirmComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedCoverPhoto, setSelectedCoverPhoto] = useState<string>(
    treat.image || '/src/assets/images/kkc12.jpg'
  );
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>(
    treat.uploadedPhotos && treat.uploadedPhotos.length > 0
      ? treat.uploadedPhotos
      : treat.image
      ? [treat.image]
      : []
  );
  const [hasNewUpload, setHasNewUpload] = useState<boolean>(false);
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState<string>('Baked with love at K. K. Café!');
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select valid image file(s) (PNG, JPG, JPEG, WEBP).');
      return;
    }

    try {
      const dataUrls = await optimizeImages(validFiles, { maxWidth: 1200, maxHeight: 1200, quality: 0.82 });
      if (dataUrls.length > 0) {
        // The LAST uploaded photo is the new cover photo for the recipe!
        const lastPhoto = dataUrls[dataUrls.length - 1];
        setSelectedCoverPhoto(lastPhoto);
        setUploadedPhotos((prev) => Array.from(new Set([...prev, ...dataUrls])));
        setHasNewUpload(true);
        setUploadFeedback(
          dataUrls.length > 1
            ? `Uploaded ${dataUrls.length} photos! The last uploaded photo is set as the new recipe cover.`
            : 'Photo uploaded! Set as the new recipe cover.'
        );
        kitchenAudio.playStepDing();
      }
    } catch (err) {
      console.error('Failed optimizing photo', err);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    kitchenAudio.playBakeCelebration();
    onConfirmComplete(
      treat.id, 
      selectedCoverPhoto, 
      uploadedPhotos, 
      notes.trim() || undefined, 
      rating
    );
    onClose();
  };

  const handleCompleteWithoutNewPhoto = () => {
    kitchenAudio.playBakeCelebration();
    onConfirmComplete(
      treat.id, 
      treat.image || selectedCoverPhoto, 
      uploadedPhotos, 
      notes.trim() || undefined, 
      rating
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 relative animate-in zoom-in-95 duration-200 space-y-5">
        
        {/* Top Header with Back & Close Buttons */}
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
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-emerald-500 shadow-sm shrink-0 bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Check className="w-5 h-5 stroke-[3]" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block truncate">
                Finish Bake &amp; Clear Alert
              </span>
              <h3 className="text-sm sm:text-base font-bold text-stone-900 font-display truncate">
                Mark &ldquo;{treat.title}&rdquo; Complete
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
            title="Close"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Explain what this does */}
        <div className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200/80 text-xs text-emerald-950 space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Celebrate your finished batch!</span>
          </div>
          <p className="text-[11px] text-emerald-800 leading-relaxed">
            Uploading a finished photo sets it as the <strong>official recipe cover</strong> across your Recipe Book, Treat Board, and Scrapbook, and clears all active reminder notifications.
          </p>
        </div>

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handlePhotoUpload}
          accept="image/*"
          multiple
          className="hidden"
        />

        {/* Cover Photo Preview Card */}
        <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
            <span>Recipe Cover Photo:</span>
            {hasNewUpload && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                ✓ Latest Upload Selected
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-pink-500 shadow-md shrink-0 bg-pink-100 ring-2 ring-pink-300/60">
              <img
                src={selectedCoverPhoto}
                alt={treat.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 bg-pink-600 text-white p-1 rounded-full shadow-2xs">
                <Sparkles className="w-3 h-3" />
              </span>
            </div>

            <div className="space-y-2 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer w-full justify-center"
              >
                <Camera className="w-4 h-4" />
                <span>Upload Finished Photo</span>
              </button>

              <p className="text-[11px] text-stone-500 leading-tight">
                Upload single or multiple photos — the last uploaded photo becomes the picture for the recipe!
              </p>
            </div>
          </div>

          {uploadFeedback && (
            <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{uploadFeedback}</span>
            </div>
          )}

          {/* Multiple photos thumbnail strip if multiple exist */}
          {uploadedPhotos.length > 1 && (
            <div className="pt-2 border-t border-stone-200/70">
              <div className="flex items-center justify-between text-[11px] text-stone-600 font-semibold mb-1.5">
                <span>All Batch Photos ({uploadedPhotos.length}):</span>
                <span className="text-[10px] text-pink-600 font-normal">Click any photo to select as cover</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {uploadedPhotos.map((photo, pIdx) => {
                  const isCurrent = photo === selectedCoverPhoto;
                  const isLast = pIdx === uploadedPhotos.length - 1;
                  return (
                    <button
                      key={`modal-photo-${pIdx}`}
                      type="button"
                      onClick={() => {
                        setSelectedCoverPhoto(photo);
                        setUploadFeedback('Cover photo updated!');
                      }}
                      className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-pink-600 ring-2 ring-pink-300 scale-105'
                          : 'border-stone-200 hover:border-pink-300 opacity-75 hover:opacity-100'
                      }`}
                      title={isCurrent ? 'Current Cover Photo' : 'Set as Cover Photo'}
                    >
                      <img src={photo} alt={`Photo ${pIdx + 1}`} className="w-full h-full object-cover" />
                      {isCurrent && (
                        <span className="absolute top-0.5 right-0.5 bg-pink-600 text-white rounded-full p-0.5 text-[8px] leading-none">
                          ✓
                        </span>
                      )}
                      {isLast && !isCurrent && (
                        <span className="absolute bottom-0 inset-x-0 bg-stone-900/70 text-white text-[7px] text-center font-bold">
                          Last
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Rating and Quick Note */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
            <span>Batch Rating:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-4 h-4 ${
                      s <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Moist and delicious! Everyone loved it."
            className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
          />
        </div>

        {/* Primary Action Buttons */}
        <div className="pt-2 space-y-2">
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Mark Complete &amp; Save Photo as Recipe Cover</span>
          </button>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleCompleteWithoutNewPhoto}
              className="text-[11px] text-stone-600 hover:text-stone-900 font-semibold underline cursor-pointer"
            >
              Mark complete with current photo
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
