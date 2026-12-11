import React, { useState, useEffect } from 'react';
import { ExternalLink, Link2, Check, X, Pencil } from 'lucide-react';
import { GinghamClothTrim } from './StorybookSceneChrome';

const MEADOWFARM_URL_STORAGE_KEY = 'kk_evs_meadowfarm_url_v1';

/**
 * Validates that a user-entered bookmark URL uses http: or https: only
 * so unsafe protocols (e.g. javascript:) can never be rendered in an anchor.
 */
function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Hand-painted storybook portrait medallion for Eva of Ev's Meadowfarm
 * (straw sunhat with tiny daisies & buttercups, sage overalls, warm smile).
 */
export const EvaStorybookAvatar: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 80 80"
    className={className}
    role="img"
    aria-label="Eva from Ev's Meadowfarm portrait"
  >
    <defs>
      <radialGradient id="eva-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#fff9e3" />
        <stop offset="65%" stopColor="#e5f2df" />
        <stop offset="100%" stopColor="#c7e0c0" />
      </radialGradient>
      <linearGradient id="eva-hat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f9df95" />
        <stop offset="100%" stopColor="#d8a245" />
      </linearGradient>
      <linearGradient id="eva-overalls" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6a9773" />
        <stop offset="100%" stopColor="#466e4f" />
      </linearGradient>
    </defs>

    {/* Storybook meadow medallion background */}
    <circle cx="40" cy="40" r="38" fill="url(#eva-bg)" stroke="#cfa14c" strokeWidth="2.5" />
    <circle cx="40" cy="40" r="34.5" fill="none" stroke="#f7e4b4" strokeWidth="1" />

    {/* Cozy shoulders & sage overalls */}
    <path d="M16 72 Q22 54 40 54 Q58 54 64 72 Z" fill="#fffaf0" stroke="#7c5636" strokeWidth="1.5" />
    <path d="M24 72 L27 56 L53 56 L56 72 Z" fill="url(#eva-overalls)" stroke="#38583f" strokeWidth="1.4" />
    <circle cx="31" cy="60" r="1.8" fill="#f6d170" />
    <circle cx="49" cy="60" r="1.8" fill="#f6d170" />

    {/* Warm chestnut hair behind ears */}
    <path d="M22 36 Q20 52 27 55 L53 55 Q60 52 58 36 Z" fill="#6b3f22" />

    {/* Face */}
    <ellipse cx="40" cy="41" rx="14.5" ry="15" fill="#fce0c5" stroke="#8a5a3a" strokeWidth="1.3" />
    {/* Bangs */}
    <path d="M26 35 Q33 27 40 31 Q47 27 54 35 Q48 31 40 33 Q32 31 26 35 Z" fill="#6b3f22" />

    {/* Rosy cheeks */}
    <ellipse cx="31" cy="44.5" rx="3" ry="1.8" fill="#f39ea8" opacity="0.65" />
    <ellipse cx="49" cy="44.5" rx="3" ry="1.8" fill="#f39ea8" opacity="0.65" />

    {/* Friendly storybook eyes & smile */}
    <circle cx="34.5" cy="40.5" r="1.8" fill="#3a2212" />
    <circle cx="35.1" cy="39.8" r="0.6" fill="#ffffff" />
    <circle cx="45.5" cy="40.5" r="1.8" fill="#3a2212" />
    <circle cx="46.1" cy="39.8" r="0.6" fill="#ffffff" />
    <path d="M35.5 46.5 Q40 50.5 44.5 46.5" fill="none" stroke="#6b3a24" strokeWidth="1.7" strokeLinecap="round" />

    {/* Sunlit straw meadow hat */}
    <ellipse cx="40" cy="28" rx="25" ry="6.2" fill="url(#eva-hat)" stroke="#8c5b1e" strokeWidth="1.5" />
    <path d="M25 27 Q27 14 40 14 Q53 14 55 27 Z" fill="url(#eva-hat)" stroke="#8c5b1e" strokeWidth="1.5" />
    {/* Sage ribbon band */}
    <path d="M25.5 25.2 Q40 28.5 54.5 25.2" fill="none" stroke="#537f5d" strokeWidth="2.8" />
    {/* Tiny meadow daisy & golden buttercup tucked into hat */}
    <g transform="translate(50, 23)">
      <circle cx="0" cy="0" r="3.4" fill="#fffdf7" stroke="#d8a245" strokeWidth="0.8" />
      <circle cx="0" cy="0" r="1.5" fill="#f5b82e" />
    </g>
    <g transform="translate(44, 24.5)">
      <circle cx="0" cy="0" r="2.4" fill="#fde047" stroke="#ca8a04" strokeWidth="0.7" />
    </g>
  </svg>
);

/**
 * Hand-painted storybook portrait medallion for K. K.
 * (golden mini baker crown, berry gingham apron, cozy smile).
 */
export const KkStorybookAvatar: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 80 80"
    className={className}
    role="img"
    aria-label="K. K. Farmer's Kitchen chef portrait"
  >
    <defs>
      <radialGradient id="kk-bg" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#fff9eb" />
        <stop offset="65%" stopColor="#fae7ec" />
        <stop offset="100%" stopColor="#efd0da" />
      </radialGradient>
      <linearGradient id="kk-crown" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe794" />
        <stop offset="100%" stopColor="#d99726" />
      </linearGradient>
      <linearGradient id="kk-apron" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#df7b97" />
        <stop offset="100%" stopColor="#b95271" />
      </linearGradient>
    </defs>

    {/* Storybook rose-cream medallion background */}
    <circle cx="40" cy="40" r="38" fill="url(#kk-bg)" stroke="#cfa14c" strokeWidth="2.5" />
    <circle cx="40" cy="40" r="34.5" fill="none" stroke="#f7e4b4" strokeWidth="1" />

    {/* Cozy bakery blouse & berry apron */}
    <path d="M16 72 Q22 54 40 54 Q58 54 64 72 Z" fill="#fffaf0" stroke="#7c5636" strokeWidth="1.5" />
    <path d="M25 72 L28 56 L52 56 L55 72 Z" fill="url(#kk-apron)" stroke="#8c3651" strokeWidth="1.4" />
    <path d="M32 63 Q40 66 48 63" fill="none" stroke="#fde6ee" strokeWidth="1.4" strokeLinecap="round" />

    {/* Warm wavy storybook hair */}
    <path d="M21 37 Q19 53 26 56 L54 56 Q61 53 59 37 Q58 24 40 24 Q22 24 21 37 Z" fill="#4f2c17" />

    {/* Face */}
    <ellipse cx="40" cy="42" rx="14.5" ry="14.8" fill="#fbd9be" stroke="#8a5a3a" strokeWidth="1.3" />
    <path d="M26 36 Q34 28 43 32 Q50 29 54 36 Q48 32 40 34 Q32 32 26 36 Z" fill="#4f2c17" />

    {/* Rosy cheeks */}
    <ellipse cx="31" cy="45.5" rx="3" ry="1.8" fill="#f39ea8" opacity="0.65" />
    <ellipse cx="49" cy="45.5" rx="3" ry="1.8" fill="#f39ea8" opacity="0.65" />

    {/* Friendly storybook eyes & smile */}
    <circle cx="34.5" cy="41.5" r="1.8" fill="#3a2212" />
    <circle cx="35.1" cy="40.8" r="0.6" fill="#ffffff" />
    <circle cx="45.5" cy="41.5" r="1.8" fill="#3a2212" />
    <circle cx="46.1" cy="40.8" r="0.6" fill="#ffffff" />
    <path d="M35.5 47.5 Q40 51.5 44.5 47.5" fill="none" stroke="#6b3a24" strokeWidth="1.7" strokeLinecap="round" />

    {/* Little golden baker crown perched cheerfully on top */}
    <path
      d="M29 25 L31 15 L36.5 20 L40 13.5 L43.5 20 L49 15 L51 25 Z"
      fill="url(#kk-crown)"
      stroke="#8c5b1e"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="40" cy="21" r="1.5" fill="#e11d48" />
  </svg>
);

/**
 * Compact decorative storybook crest placed inside the Farmer's Kitchen Hero,
 * offering a warm visual nod to Eva, K. K., and Ev's Meadowfarm.
 */
export const HeroFriendsMedallion: React.FC = () => (
  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-[#2d1c0d]/65 backdrop-blur-xs border border-amber-200/30 text-amber-50">
    <div className="flex items-center -space-x-2 shrink-0">
      <EvaStorybookAvatar className="w-7 h-7 drop-shadow-xs" />
      <KkStorybookAvatar className="w-7 h-7 drop-shadow-xs" />
    </div>
    <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-amber-50/95">
      Ev&apos;s Meadowfarm Friends <span aria-hidden="true" className="text-amber-200/60 mx-1">·</span> Eva &amp; K. K.
    </span>
  </div>
);

/**
 * Purely visual, decorative heirloom storybook plaque tying Farmer's Kitchen
 * gently to Ev's Meadowfarm (Eva, K. K., Buttercup the Cow, and Daisy the Goat)
 * with an optional bookmark link button to jump over to Ev's Meadowfarm.
 * Never mixes any pretend farm items with real-life baking or groceries.
 */
export const MeadowfarmStorybookTieIn: React.FC = () => {
  const [savedUrl, setSavedUrl] = useState<string>('');
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [draftUrl, setDraftUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(MEADOWFARM_URL_STORAGE_KEY);
      if (stored) {
        const clean = sanitizeHttpUrl(stored);
        if (clean) setSavedUrl(clean);
      }
    } catch {
      // Ignore storage read failures gracefully
    }
  }, []);

  const handleOpenEditor = () => {
    setDraftUrl(savedUrl);
    setUrlError(null);
    setIsEditingLink(true);
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftUrl.trim()) {
      setSavedUrl('');
      setIsEditingLink(false);
      setUrlError(null);
      try {
        localStorage.removeItem(MEADOWFARM_URL_STORAGE_KEY);
      } catch {
        // Ignore storage write errors
      }
      return;
    }

    const clean = sanitizeHttpUrl(draftUrl);
    if (!clean) {
      setUrlError('Please enter a valid web link (for example, https://...).');
      return;
    }

    setSavedUrl(clean);
    setIsEditingLink(false);
    setUrlError(null);
    try {
      localStorage.setItem(MEADOWFARM_URL_STORAGE_KEY, clean);
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <section
      aria-label="Ev's Meadowfarm storybook friends"
      className="rounded-3xl overflow-hidden farm-parchment-textured farm-gold-frame"
    >
      <GinghamClothTrim tone="sage" />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Eva & K. K. Hand-Painted Medallions + Storybook Copy */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="flex items-center -space-x-3 shrink-0 self-start sm:self-center">
              <div className="relative z-10 rounded-full p-0.5 bg-[#fffdf7] shadow-xs">
                <EvaStorybookAvatar className="w-15 h-15 sm:w-16 sm:h-16" />
              </div>
              <div className="relative z-20 rounded-full p-0.5 bg-[#fffdf7] shadow-xs">
                <KkStorybookAvatar className="w-15 h-15 sm:w-16 sm:h-16" />
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center flex-wrap gap-2 text-xs font-bold text-[#7a5229]">
                <span>Ev&apos;s Meadowfarm</span>
                <span aria-hidden="true" className="text-[#c99e57]">·</span>
                <span>Eva &amp; K. K.</span>
                <span aria-hidden="true" className="text-[#c99e57]">·</span>
                <span>K. K.&apos;s Café Beehives</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#38210f] font-storybook leading-snug">
                The Cozy Workbench &amp; Honey Kitchen for Ev&apos;s Meadowfarm
              </h2>
              <p className="text-xs sm:text-sm text-[#634326] leading-relaxed max-w-2xl">
                Milking and wheat harvests happen over at Ev&apos;s Meadowfarm, while K. K.&apos;s Farmer&apos;s Kitchen is where we churn butter, mill fresh wheat berries, and harvest clover honey from K. K.&apos;s Café beehives—keeping your real-life baking schedule 100% separate.
              </p>
            </div>
          </div>

          {/* Right: Optional Bookmark Jump Button to Ev's Meadowfarm */}
          <div className="shrink-0 flex flex-col sm:items-end gap-2">
            {!isEditingLink ? (
              <div className="flex items-center gap-2 flex-wrap">
                {savedUrl ? (
                  <>
                    <a
                      href={savedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-[#fffdf6] text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 shadow-xs border border-[#d6b267]/50"
                    >
                      <span>Visit Ev&apos;s Meadowfarm</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={handleOpenEditor}
                      title="Edit Ev's Meadowfarm link"
                      aria-label="Edit Ev's Meadowfarm link"
                      className="p-2.5 rounded-xl bg-[#fdf4df] hover:bg-[#faeac4] border border-[#d6b174] text-[#5c3917] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenEditor}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#fdf0c9] hover:bg-[#fae4a7] border border-[#dfb761] text-[#552f09] text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Add Ev&apos;s Meadowfarm Link</span>
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSaveLink}
                className="w-full sm:w-80 p-3 rounded-2xl bg-[#fffdf7] border border-[#d6b174] shadow-xs space-y-2"
              >
                <label
                  htmlFor="meadowfarm-url-input"
                  className="block text-[11px] font-bold text-[#5a391b]"
                >
                  Paste your Ev&apos;s Meadowfarm link (optional)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="meadowfarm-url-input"
                    type="url"
                    value={draftUrl}
                    onChange={(e) => {
                      setDraftUrl(e.target.value);
                      if (urlError) setUrlError(null);
                    }}
                    placeholder="https://..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#fffaf0] border border-[#d6b174] text-xs text-[#38210f] placeholder:text-[#a18262] focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="submit"
                    title="Save link"
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingLink(false);
                      setUrlError(null);
                    }}
                    title="Cancel"
                    aria-label="Cancel editing link"
                    className="p-1.5 rounded-lg bg-[#f4e8d2] hover:bg-[#ead8b8] text-[#5c3917] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {urlError && (
                  <p className="text-[11px] font-semibold text-rose-700">{urlError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
