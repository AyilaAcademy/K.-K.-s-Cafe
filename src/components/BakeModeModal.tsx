import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  Play, 
  Pause, 
  RotateCcw, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Flame, 
  Sparkles, 
  PartyPopper,
  Volume2,
  VolumeX,
  Clock,
  ChefHat,
  Camera,
  List,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Treat } from '../types/treat';
import { kitchenAudio } from '../utils/audio';
import { KK_CAFE_LOGO } from '../constants/assets';
import { formatAmount } from '../utils/storage';

interface BakeModeModalProps {
  treat: Treat;
  onClose: () => void;
  onCompleteBake: (treatId: string, photoCoverUrl?: string, batchPhotos?: string[]) => void;
  onUpdateRecipePhoto?: (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => void;
}

export const BakeModeModal: React.FC<BakeModeModalProps> = ({
  treat,
  onClose,
  onCompleteBake,
  onUpdateRecipePhoto,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isFinished, setIsFinished] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(treat.image || null);
  const [allPhotos, setAllPhotos] = useState<string[]>(
    treat.uploadedPhotos && treat.uploadedPhotos.length > 0
      ? treat.uploadedPhotos
      : treat.image
      ? [treat.image]
      : []
  );
  const [photoFeedback, setPhotoFeedback] = useState<string | null>(null);
  const celebrationPhotoRef = useRef<HTMLInputElement | null>(null);

  const handleCelebrationPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setPhotoFeedback('Please select valid image file(s) (PNG, JPG, JPEG, or WEBP).');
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
      const newPhotos = await Promise.all(validFiles.map(readFileAsDataUrl));
      if (newPhotos.length > 0) {
        // The LAST uploaded photo is the final photo in newPhotos
        const lastUploadedPhoto = newPhotos[newPhotos.length - 1];
        setUploadedPhotoUrl(lastUploadedPhoto);
        setAllPhotos((prev) => Array.from(new Set([...prev, ...newPhotos])));
        setPhotoFeedback(
          newPhotos.length > 1
            ? `Uploaded ${newPhotos.length} photos! The last uploaded photo is now the official recipe picture.`
            : 'Photo uploaded! The last uploaded photo is now the official recipe picture.'
        );

        if (onUpdateRecipePhoto) {
          onUpdateRecipePhoto(treat.id, lastUploadedPhoto, newPhotos);
        }
      }
    } catch (err) {
      console.error('Error reading photos', err);
    }

    if (celebrationPhotoRef.current) {
      celebrationPhotoRef.current.value = '';
    }
  };

  const handleSelectPhotoAsRecipeCover = (photoUrl: string) => {
    setUploadedPhotoUrl(photoUrl);
    setPhotoFeedback('Recipe picture updated!');
    if (onUpdateRecipePhoto) {
      onUpdateRecipePhoto(treat.id, photoUrl);
    }
  };

  // Timer state (seconds)
  const [timerSeconds, setTimerSeconds] = useState(
    (treat.steps[0]?.durationMin || 15) * 60
  );
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerIntervalRef = useRef<any>(null);

  const steps = treat.steps || [];
  const currentStep = steps[currentStepIdx];
  const progressPercent = steps.length > 0 ? Math.round((completedSteps.size / steps.length) * 100) : 0;

  // Hands-Free Voice Read-Aloud state (Web Speech API)
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoReadSteps, setAutoReadSteps] = useState(false);

  const stopSpeaking = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text: string) => {
    if (!speechSupported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.96;
    utterance.pitch = 1.04;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const speakCurrentStep = () => {
    if (!currentStep) return;
    const parts = [
      `Step ${currentStepIdx + 1}: ${currentStep.title}.`,
      currentStep.instruction,
      currentStep.tip ? `Chef K. K.'s tip: ${currentStep.tip}` : '',
    ].filter(Boolean);
    speakText(parts.join(' '));
  };

  // Stop speech when modal unmounts
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sync timer when step changes & optionally auto-read aloud hands-free
  useEffect(() => {
    if (currentStep?.durationMin) {
      setTimerSeconds(currentStep.durationMin * 60);
      setIsTimerRunning(false);
    }
    if (autoReadSteps && !isFinished && currentStep) {
      speakCurrentStep();
    } else {
      stopSpeaking();
    }
  }, [currentStepIdx, autoReadSteps, isFinished]);

  // Timer countdown
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsTimerRunning(false);
            kitchenAudio.playOvenChime();
            if (speechSupported) {
              speakText(`Ding! Your baking timer for ${treat.title} is finished!`);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning]);

  const formatTimerDisplay = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStepComplete = (idx: number) => {
    kitchenAudio.playStepDing();
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });

    if (idx < steps.length - 1) {
      setCurrentStepIdx(idx + 1);
    } else {
      // Completed all steps!
      setIsFinished(true);
      kitchenAudio.playBakeCelebration();
      onCompleteBake(treat.id);
    }
  };

  const handleResetTimer = (minutes: number) => {
    setIsTimerRunning(false);
    setTimerSeconds(minutes * 60);
  };

  const [showAllIngredients, setShowAllIngredients] = useState(false);
  const multiplier = treat.currentMultiplier || 1;

  // Highlight bold exact amounts in step instructions with cute high-contrast pink badges
  const renderInstruction = (instruction: string) => {
    if (!instruction) return null;
    const parts = instruction.split(/(\*\*[^*]+\*\*)/g);
    return (
      <>
        {parts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            const content = part.slice(2, -2);
            return (
              <strong
                key={index}
                className="inline-flex items-center font-extrabold text-pink-700 bg-pink-100 px-1.5 py-0.5 mx-0.5 rounded-md border border-pink-200/90 text-xs sm:text-sm shadow-2xs"
              >
                {content}
              </strong>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative flex flex-col justify-between min-h-[580px]">
        
        {/* Top Header with Prominent Back Button */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs border border-stone-200 shrink-0"
              title="Exit Bake Mode and go back"
            >
              <ArrowLeft className="w-4 h-4 text-stone-700" />
              <span>Back</span>
            </button>
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-full overflow-hidden border-2 border-pink-500 shadow-sm shrink-0 bg-pink-100 ring-2 ring-pink-300/60 hidden xs:block">
              <img
                src={KK_CAFE_LOGO}
                alt="K. K. Café"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold text-pink-700 uppercase tracking-wider block truncate">
                Kitchen Bake Mode
              </span>
              <h3 className="text-sm sm:text-lg font-bold text-stone-900 font-display truncate max-w-[160px] xs:max-w-xs sm:max-w-md">
                {treat.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer shrink-0"
            title="Exit Bake Mode"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="my-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-stone-700">
              Step {currentStepIdx + 1} of {steps.length}
            </span>
            <span className="font-bold text-pink-700 tabular-nums">
              {completedSteps.size} of {steps.length} done ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-amber-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Content Area */}
        {!isFinished ? (
          <div className="flex-1 flex flex-col justify-between py-2 space-y-6">
            
            {/* Active Step Card */}
            <div className="bg-gradient-to-br from-pink-50/70 via-rose-50/40 to-amber-50/40 p-5 sm:p-6 rounded-2xl border-2 border-pink-200/80 space-y-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-pink-800 uppercase tracking-wider">
                    Current Step
                  </span>
                  {currentStep?.isKidTask && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-pink-600 text-white rounded-md shadow-2xs">
                      🌟 Little Chef Job!
                    </span>
                  )}
                </div>
                {currentStep?.durationMin > 0 && (
                  <span className="text-xs font-mono font-bold text-stone-600 tabular-nums bg-white px-2.5 py-0.5 rounded-md border border-stone-200 shadow-2xs">
                    ⏱ ~{currentStep.durationMin} mins
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-2 flex-wrap">
                <h4 className="text-xl sm:text-2xl font-bold text-stone-900 font-display">
                  {currentStep?.title}
                </h4>

                {/* Hands-Free Voice Read-Aloud Controls */}
                {speechSupported && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => (isSpeaking ? stopSpeaking() : speakCurrentStep())}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-2xs ${
                        isSpeaking
                          ? 'bg-pink-600 text-white border-pink-600'
                          : 'bg-white hover:bg-pink-50 text-pink-800 border-pink-200'
                      }`}
                      title="Read this baking step aloud hands-free"
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-pink-600" />
                      )}
                      <span>{isSpeaking ? 'Stop Reading' : 'Read Step'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoReadSteps((prev) => !prev)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer shadow-2xs ${
                        autoReadSteps
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white hover:bg-stone-50 text-stone-600 border-stone-200'
                      }`}
                      title="Automatically read each new step aloud when you tap Next"
                    >
                      Auto-Read: {autoReadSteps ? 'On' : 'Off'}
                    </button>
                  </div>
                )}
              </div>

              {/* Step Instruction with Highlighted Exact Amounts */}
              <div className="text-sm sm:text-base text-stone-800 leading-relaxed font-normal bg-white/70 p-3.5 rounded-xl border border-pink-100/80">
                {renderInstruction(currentStep?.instruction)}
              </div>

              {currentStep?.tip && (
                <div className="mt-2 p-3 bg-white rounded-xl border border-amber-200 text-xs text-amber-950 font-medium shadow-2xs">
                  💡 <strong>Chef KK&apos;s Pro Tip:</strong> {currentStep.tip}
                </div>
              )}
            </div>

            {/* Quick Collapsible Drawer: Full Recipe Ingredients & Exact Amounts */}
            <div className="border border-stone-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
              <button
                type="button"
                onClick={() => setShowAllIngredients(!showAllIngredients)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 text-pink-700">
                  <List className="w-4 h-4" />
                  <span>📋 Full Recipe Ingredients &amp; Exact Amounts ({treat.ingredients?.length || 0})</span>
                  {multiplier !== 1 && (
                    <span className="text-[10px] font-mono font-bold bg-pink-100 text-pink-800 px-1.5 py-0.5 rounded">
                      {multiplier}x
                    </span>
                  )}
                </span>
                {showAllIngredients ? (
                  <ChevronUp className="w-4 h-4 text-stone-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-stone-400" />
                )}
              </button>

              {showAllIngredients && (
                <div className="p-3.5 bg-stone-50 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs max-h-48 overflow-y-auto">
                  {treat.ingredients?.map((ing) => (
                    <div
                      key={ing.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-white border border-stone-200"
                    >
                      <span className="text-stone-800 font-medium truncate pr-2">
                        {ing.name}
                      </span>
                      <span className="font-mono font-bold text-pink-700 shrink-0">
                        {formatAmount(ing.amount * multiplier)} {ing.unit}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Kitchen Timer Widget */}
            <div className="bg-stone-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-inner">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-pink-400" />
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">
                    Baking Timer
                  </span>
                  <div className="text-3xl sm:text-4xl font-mono font-bold tracking-tight text-white tabular-nums">
                    {formatTimerDisplay(timerSeconds)}
                  </div>
                </div>
              </div>

              {/* Timer Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer ${
                    isTimerRunning
                      ? 'bg-amber-500 hover:bg-amber-600 text-stone-950'
                      : 'bg-pink-600 hover:bg-pink-700 text-white'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                  <span>{isTimerRunning ? 'Pause' : 'Start'}</span>
                </button>

                <button
                  onClick={() => handleResetTimer(currentStep?.durationMin || 15)}
                  className="p-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl transition-colors cursor-pointer"
                  title="Reset timer to step duration"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Quick Presets */}
                <div className="hidden sm:flex items-center gap-1 border-l border-stone-800 pl-2">
                  {[5, 12, 20].map((m) => (
                    <button
                      key={m}
                      onClick={() => handleResetTimer(m)}
                      className="px-2 py-1 text-[11px] font-mono text-stone-400 hover:text-white bg-stone-800/80 hover:bg-stone-700 rounded-md cursor-pointer"
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Navigation & Done Buttons */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setCurrentStepIdx((p) => Math.max(0, p - 1))}
                disabled={currentStepIdx === 0}
                className="px-4 py-2.5 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 disabled:opacity-40 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Step</span>
              </button>

              <button
                onClick={() => handleStepComplete(currentStepIdx)}
                className="flex-1 max-w-xs py-3 px-6 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>
                  {currentStepIdx === steps.length - 1 ? 'Finish & Celebrate!' : 'Complete Step & Next'}
                </span>
              </button>

              <button
                onClick={() => setCurrentStepIdx((p) => Math.min(steps.length - 1, p + 1))}
                disabled={currentStepIdx === steps.length - 1}
                className="px-4 py-2.5 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 disabled:opacity-40 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Skip</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        ) : (
          /* Celebration View */
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.4)] ring-4 ring-pink-200 bg-pink-100">
                <img
                  src={KK_CAFE_LOGO}
                  alt="K. K. Café"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center shadow-sm">
                <PartyPopper className="w-6 h-6 animate-bounce" />
              </div>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
              Hooray! Fresh Treats are Ready! 🧁✨
            </h3>

            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
              Chef KK just baked <strong>{treat.title}</strong>! The kitchen smells incredible.
              Let them cool slightly, then gather your tasters for a taste review!
            </p>

            {/* Photo Capture Section: Finished Recipe Photo & Gallery */}
            <div className="max-w-lg mx-auto p-4 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 rounded-2xl border border-pink-200/80 space-y-3.5 text-left">
              <input
                type="file"
                ref={celebrationPhotoRef}
                onChange={handleCelebrationPhotoUpload}
                accept="image/*"
                multiple
                className="hidden"
              />

              {/* Feedback toast banner */}
              {photoFeedback && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">{photoFeedback}</span>
                </div>
              )}

              {uploadedPhotoUrl || treat.image ? (
                <div className="bg-white p-3 rounded-2xl border border-pink-100 shadow-2xs space-y-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-pink-500 shadow-sm shrink-0 ring-2 ring-pink-200/70">
                      <img
                        src={uploadedPhotoUrl || treat.image}
                        alt="Recipe cover preview"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 bg-pink-600 text-white p-0.5 rounded-full shadow-2xs">
                        <Sparkles className="w-3 h-3" />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-pink-100 text-pink-700 rounded-md text-[10px] font-bold uppercase tracking-wider mb-1">
                        <span>⭐ Official Recipe Picture</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900 truncate">
                        {treat.title}
                      </h4>
                      <p className="text-[11px] text-stone-500 leading-snug mt-0.5">
                        The last uploaded photo is automatically set as the official picture for this recipe!
                      </p>
                    </div>
                  </div>

                  {/* Multiple photos gallery strip */}
                  {allPhotos.length > 1 && (
                    <div className="pt-2 border-t border-stone-100">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600 mb-1.5">
                        <span>All Uploaded Photos ({allPhotos.length}):</span>
                        <span className="text-[10px] text-pink-600 font-normal">Click any photo to set as cover</span>
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                        {allPhotos.map((photo, pIdx) => {
                          const isCurrentCover = photo === uploadedPhotoUrl;
                          const isLastUploaded = pIdx === allPhotos.length - 1;
                          return (
                            <button
                              key={`photo-${pIdx}`}
                              onClick={() => handleSelectPhotoAsRecipeCover(photo)}
                              className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                                isCurrentCover
                                  ? 'border-pink-600 ring-2 ring-pink-300 scale-105'
                                  : 'border-stone-200 hover:border-pink-300 opacity-80 hover:opacity-100'
                              }`}
                              title={isCurrentCover ? 'Active Recipe Picture' : 'Set as Recipe Picture'}
                            >
                              <img src={photo} alt={`Photo ${pIdx + 1}`} className="w-full h-full object-cover" />
                              {isCurrentCover && (
                                <span className="absolute top-0.5 right-0.5 bg-pink-600 text-white rounded-full p-0.5 text-[8px] leading-none">
                                  ✓
                                </span>
                              )}
                              {isLastUploaded && !isCurrentCover && (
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
              ) : null}

              <div className="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <div>
                  <button
                    onClick={() => celebrationPhotoRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-stone-50 text-pink-700 hover:text-pink-800 border border-pink-200 rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-pink-600" />
                    <span>{uploadedPhotoUrl || treat.image ? 'Upload More Finished Photos' : 'Add your own Treats Photo!'}</span>
                  </button>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Select one or multiple photos — the last uploaded photo becomes the picture for the recipe!
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => {
                  onCompleteBake(treat.id, uploadedPhotoUrl || treat.image, allPhotos);
                  onClose();
                }}
                className="w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Mark as Complete &amp; Save Photo Cover</span>
              </button>

              <button
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
              >
                Return to Treat Board
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
