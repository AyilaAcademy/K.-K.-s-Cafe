import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share2, PlusSquare, X, Check, MoreVertical, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'header' | 'banner' | 'compact' | 'menu';
  isHolidayTheme?: boolean;
  onAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'header',
  isHolidayTheme = true,
  onAction,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  const btnStyle = isHolidayTheme
    ? 'text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border-emerald-300/80'
    : 'text-[#4a2617] bg-[#fff2f7] hover:bg-pink-100 border-pink-300/90';

  const iconStyle = isHolidayTheme ? 'text-emerald-700' : 'text-pink-600';

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        setInstalledSuccess(true);
        onAction?.();
        setTimeout(() => setInstalledSuccess(false), 3000);
        return;
      }
    }
    setShowGuide(true);
    onAction?.();
  };

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-sm">
                    🧁
                  </div>
                  <h3 id="pwa-install-guide-title" className="text-base font-bold text-stone-900 font-display">
                    {isIOS ? 'Install on iPhone / iPad' : 'Install K. K.\'s Café App'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1 text-stone-400 hover:text-stone-600 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-stone-600">
                Add K. K.&apos;s Café to your home screen for instant offline kitchen access, recipe timers, and fullscreen baking:
              </p>

              {isIOS ? (
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2.5 text-xs text-stone-700">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-xs shrink-0">
                      1
                    </span>
                    <span>
                      Tap the <strong>Share</strong> button <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> in Safari&apos;s toolbar.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-xs shrink-0">
                      2
                    </span>
                    <span>
                      Scroll down and tap <strong>Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-stone-800" />.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-xs shrink-0">
                      3
                    </span>
                    <span>Tap <strong>Add</strong> in the top right corner.</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2.5 text-xs text-stone-700">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                      1
                    </span>
                    <span>
                      Open your browser&apos;s menu <MoreVertical className="w-3.5 h-3.5 inline mx-0.5 text-stone-700" /> or tap the install icon in the address bar.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                      2
                    </span>
                    <span>
                      Choose <strong>Install app</strong> or <strong>Add to Home screen</strong> <Smartphone className="w-3.5 h-3.5 inline mx-0.5 text-emerald-700" />.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                      3
                    </span>
                    <span>Confirm <strong>Install</strong> to launch it like a native app.</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className={`w-full py-2.5 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer ${
                  isHolidayTheme ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-pink-600 hover:bg-pink-700'
                }`}
              >
                Got It!
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  // Menu variant for Baker Profile dropdown (always accessible on phone and desktop)
  if (variant === 'menu') {
    if (isInstalled || installedSuccess) {
      return (
        <>
          <div
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left ${
              isHolidayTheme ? 'bg-emerald-50/80 text-emerald-900' : 'bg-emerald-50/80 text-emerald-900'
            } ${className}`}
          >
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold leading-tight">App Installed</div>
              <div className="text-[11px] text-emerald-700/80 truncate">Running in app mode</div>
            </div>
          </div>
          {guideModal}
        </>
      );
    }

    return (
      <>
        <button
          type="button"
          role="menuitem"
          onClick={handleInstallClick}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
            isHolidayTheme
              ? 'hover:bg-emerald-50 text-emerald-950'
              : 'hover:bg-pink-50 text-[#3b2014]'
          } ${className}`}
        >
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
              isHolidayTheme
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-pink-50 text-pink-600 border-pink-200'
            }`}
          >
            <Download className="w-4 h-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold leading-tight">Install App</div>
            <div className="text-[11px] text-stone-500 truncate">Add to home screen &amp; offline play</div>
          </div>
        </button>
        {guideModal}
      </>
    );
  }

  // In header/compact/banner variants, hide once running as an installed PWA
  if (isInstalled) {
    return null;
  }

  if (installedSuccess) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl shadow-2xs">
        <Check className="w-3.5 h-3.5" />
        <span>Installed!</span>
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        title={
          isIOS
            ? 'Install on iPhone / iPad'
            : isInstallable
            ? 'Install K. K. Café on your device for fast offline baking'
            : 'Install K. K. Café on your device'
        }
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border rounded-xl transition-all shadow-2xs hover:scale-102 cursor-pointer whitespace-nowrap shrink-0 ${btnStyle} ${className}`}
      >
        <Download className={`w-3.5 h-3.5 shrink-0 ${iconStyle}`} />
        <span>Install App</span>
      </button>
      {guideModal}
    </>
  );
};

