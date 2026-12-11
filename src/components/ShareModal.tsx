import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Share2, 
  Copy, 
  Check, 
  QrCode, 
  MessageCircle, 
  Mail, 
  Sparkles, 
  Smartphone, 
  Download,
  Users
} from 'lucide-react';
import QRCode from 'qrcode';
import { KK_CAFE_LOGO } from '../constants/assets';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  bakerName?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  bakerName = 'Ashley',
}) => {
  const [copied, setCopied] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [customInviteNote, setCustomInviteNote] = useState<string>(
    `Hey! Join me in K. K. Café to plan, bake, and share delicious treats together! 🧁✨`
  );

  // Compute the best share URL (clean origin or current URL)
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : 'https://kk-cafe.app';

  // Check Web Share API support
  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanNativeShare(true);
    }
  }, []);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Generate QR Code when modal opens or QR view is toggled
  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(shareUrl, {
        width: 260,
        margin: 2,
        color: {
          dark: '#be185d', // Deep pink
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Failed to generate QR code', err));
    }
  }, [isOpen, shareUrl]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'K. K. Café · Treat Studio & Recipe Book',
          text: customInviteNote,
          url: shareUrl,
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const shareTextEncoded = encodeURIComponent(`${customInviteNote}\n\n${shareUrl}`);

  // Social / Messaging Links
  const whatsappUrl = `https://api.whatsapp.com/send?text=${shareTextEncoded}`;
  const smsUrl = `sms:?&body=${shareTextEncoded}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(`Join me at K. K. Café Bakery Studio!`)}&body=${shareTextEncoded}`;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[99999] bg-stone-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-lg overflow-hidden my-auto max-h-[92vh] flex flex-col relative z-10 transition-all ring-1 ring-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner - Fixed at top of modal */}
        <div className="relative overflow-hidden bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 p-4 sm:p-5 text-white shrink-0">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 p-1 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                <img 
                  src={KK_CAFE_LOGO} 
                  alt="K. K. Café" 
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-200" />
                  Invite Bakers &amp; Friends
                </span>
                <h3 className="text-lg sm:text-xl font-bold font-display text-white">
                  Share K. K. Café App
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-h-[calc(92vh-130px)]">
          
          {/* Quick Copy Link Box */}
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1.5">
              App Web Link:
            </label>
            <div className="flex items-center gap-2 p-1.5 bg-stone-50 border border-stone-200 rounded-2xl focus-within:ring-2 focus-within:ring-pink-500 focus-within:bg-white transition-all">
              <div className="px-2 py-1 text-xs text-stone-700 font-mono truncate flex-1 select-all font-semibold">
                {shareUrl}
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
            {copied && (
              <p className="text-[11px] font-semibold text-emerald-700 mt-1 animate-in fade-in">
                ✓ App link copied to your clipboard! Ready to paste into any message or chat.
              </p>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Native Mobile Share Button */}
            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="py-3 px-4 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 active:from-pink-800 active:to-rose-800 text-white font-bold text-xs rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-amber-200" />
                <span>Share via Phone / Device</span>
              </button>
            )}

            {/* Toggle QR Code Button */}
            <button
              type="button"
              onClick={() => setShowQrCode(!showQrCode)}
              className={`py-3 px-4 font-bold text-xs rounded-2xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                showQrCode
                  ? 'bg-amber-50 border-amber-300 text-amber-950 shadow-2xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              } ${!canNativeShare ? 'sm:col-span-2' : ''}`}
            >
              <QrCode className="w-4 h-4 text-pink-600" />
              <span>{showQrCode ? 'Hide QR Code' : 'Scan QR Code with Phone'}</span>
            </button>
          </div>

          {/* QR Code Scan Area */}
          {showQrCode && (
            <div className="p-4 bg-gradient-to-br from-pink-50/60 to-amber-50/40 rounded-2xl border border-pink-200/80 text-center space-y-3 animate-in fade-in">
              <div className="flex items-center justify-center">
                <div className="p-3 bg-white rounded-2xl border border-pink-200 shadow-md inline-block">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="K. K. Café App QR Code"
                      className="w-44 h-44 object-contain mx-auto"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-stone-400 text-xs">
                      Loading QR Code...
                    </div>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-stone-900">
                  Point any phone camera at the screen to open K. K. Café!
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Great for friends, family, or other bakers in the kitchen with you.
                </p>
              </div>

              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download="kk-cafe-qr-code.png"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-pink-700 bg-white hover:bg-pink-50 border border-pink-200 rounded-xl shadow-2xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-pink-600" />
                  <span>Download QR Code Image</span>
                </a>
              )}
            </div>
          )}

          {/* Quick Messaging Apps Strip */}
          <div>
            <span className="text-xs font-bold text-stone-700 block mb-2">
              Send via Favorite App:
            </span>
            <div className="grid grid-cols-3 gap-2">
              
              {/* WhatsApp */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors text-emerald-900 group"
              >
                <MessageCircle className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold">WhatsApp</span>
              </a>

              {/* Text Message / SMS */}
              <a
                href={smsUrl}
                className="p-2.5 bg-sky-50 hover:bg-sky-100/80 border border-sky-200 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors text-sky-900 group"
              >
                <Smartphone className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold">Text / SMS</span>
              </a>

              {/* Email */}
              <a
                href={emailUrl}
                className="p-2.5 bg-purple-50 hover:bg-purple-100/80 border border-purple-200 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors text-purple-900 group"
              >
                <Mail className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold">Email</span>
              </a>

            </div>
          </div>

          {/* Bakery Studio Invitation Note */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5 text-xs text-stone-600">
            <div className="flex items-center gap-1.5 font-bold text-stone-800">
              <Users className="w-3.5 h-3.5 text-pink-600" />
              <span>Invite Note from {bakerName}:</span>
            </div>
            <textarea
              value={customInviteNote}
              onChange={(e) => setCustomInviteNote(e.target.value)}
              rows={2}
              className="w-full p-2 text-xs bg-white border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-pink-500 font-normal resize-none"
              placeholder="Custom invitation message..."
            />
          </div>

        </div>

        {/* Modal Footer - Fixed at bottom of card */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-stone-500 font-medium">
            K. K. Café · Baker Studio
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );

  // Render via React Portal directly into document.body to escape any parent stacking contexts
  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
