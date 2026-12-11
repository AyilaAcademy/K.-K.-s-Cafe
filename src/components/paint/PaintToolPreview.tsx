import React from 'react';

export type VisualPaintToolId =
  | 'brush'
  | 'rainbow'
  | 'galaxy'
  | 'fill'
  | 'sprinkles'
  | 'glitter'
  | 'stamp'
  | 'eraser';

interface PaintToolPreviewProps {
  toolId: VisualPaintToolId;
  activeColor?: string;
}

/**
 * Toddler-friendly miniature illustration showing what each paint tool draws
 * on the pastry canvas, replacing abstract line icons.
 */
export const PaintToolPreview: React.FC<PaintToolPreviewProps> = ({
  toolId,
  activeColor = '#ff4785',
}) => {
  const safeStrokeColor =
    activeColor.toLowerCase() === '#fffdf7' ? '#f9a8d4' : activeColor;

  switch (toolId) {
    case 'brush':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-white/90 border border-sky-200/80 shadow-2xs"
          aria-hidden="true"
        >
          {/* Creamy frosting swoosh */}
          <path
            d="M6 26 Q 16 14, 26 23 T 42 18"
            fill="none"
            stroke={safeStrokeColor}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M8 25 Q 16 16, 25 22"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Paintbrush handle + tip */}
          <g transform="translate(26, 4) rotate(28)">
            <rect x="4" y="0" width="5" height="14" rx="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
            <rect x="3.5" y="13" width="6" height="4" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
            <path d="M3 17 Q 6.5 24, 10 17 Z" fill={safeStrokeColor} stroke="#78350f" strokeWidth="1.1" />
          </g>
        </svg>
      );

    case 'rainbow':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-white/90 border border-pink-200/80 shadow-2xs"
          aria-hidden="true"
        >
          <path d="M5 24 Q 16 8, 28 20 T 43 13" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M5 26 Q 16 10, 28 22 T 43 15" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
          <path d="M5 28 Q 16 12, 28 24 T 43 17" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M5 30 Q 16 14, 28 26 T 43 19" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M5 32 Q 16 16, 28 28 T 43 21" fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'galaxy':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-[#1e1b4b] border border-indigo-400/70 shadow-2xs"
          aria-hidden="true"
        >
          <path
            d="M5 25 Q 17 10, 29 22 T 43 12"
            fill="none"
            stroke="#818cf8"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M5 25 Q 17 10, 29 22 T 43 12"
            fill="none"
            stroke="#c084fc"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Twinkling stars */}
          <path d="M13 8 L14.5 11.5 L18 13 L14.5 14.5 L13 18 L11.5 14.5 L8 13 L11.5 11.5 Z" fill="#fde047" />
          <path d="M35 22 L36 24.5 L38.5 25.5 L36 26.5 L35 29 L34 26.5 L31.5 25.5 L34 24.5 Z" fill="#38bdf8" />
          <circle cx="24" cy="11" r="1.6" fill="#ffffff" />
          <circle cx="40" cy="8" r="1.3" fill="#fde047" />
        </svg>
      );

    case 'fill':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-white/90 border border-emerald-200/80 shadow-2xs"
          aria-hidden="true"
        >
          {/* Glaze splash puddle */}
          <ellipse cx="30" cy="28" rx="13" ry="5" fill={safeStrokeColor} />
          <path
            d="M23 16 Q 27 22, 26 27 L31 27 Q 30 21, 27 16 Z"
            fill={safeStrokeColor}
          />
          {/* Tilted paint bucket */}
          <g transform="translate(8, 6) rotate(-25)">
            <rect x="0" y="5" width="15" height="14" rx="2.5" fill="#e2e8f0" stroke="#334155" strokeWidth="1.4" />
            <ellipse cx="7.5" cy="5" rx="7.5" ry="2.5" fill={safeStrokeColor} stroke="#334155" strokeWidth="1.2" />
            <path d="M1 7 Q 7.5 1, 14 7" fill="none" stroke="#475569" strokeWidth="1.4" />
          </g>
        </svg>
      );

    case 'sprinkles':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-[#fff8fb] border border-rose-200/80 shadow-2xs"
          aria-hidden="true"
        >
          {/* Colorful rainbow pill sprinkles */}
          <rect x="6" y="8" width="10" height="4" rx="2" fill="#ff4785" transform="rotate(-22 11 10)" />
          <rect x="20" y="6" width="10" height="4" rx="2" fill="#38bdf8" transform="rotate(28 25 8)" />
          <rect x="33" y="9" width="10" height="4" rx="2" fill="#facc15" transform="rotate(-15 38 11)" />
          <rect x="11" y="18" width="10" height="4" rx="2" fill="#22c55e" transform="rotate(35 16 20)" />
          <rect x="26" y="17" width="10" height="4" rx="2" fill="#a855f7" transform="rotate(-30 31 19)" />
          <rect x="6" y="27" width="10" height="4" rx="2" fill="#fb923c" transform="rotate(14 11 29)" />
          <rect x="20" y="27" width="10" height="4" rx="2" fill="#ef4444" transform="rotate(-12 25 29)" />
          <rect x="34" y="25" width="10" height="4" rx="2" fill="#06b6d4" transform="rotate(24 39 27)" />
        </svg>
      );

    case 'glitter':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-[#fffbeb] border border-amber-200/90 shadow-2xs"
          aria-hidden="true"
        >
          {/* Magic sparkle bursts */}
          <path d="M12 6 L14 11 L19 13 L14 15 L12 20 L10 15 L5 13 L10 11 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="0.9" />
          <path d="M32 4 L33.5 8 L37.5 9.5 L33.5 11 L32 15 L30.5 11 L26.5 9.5 L30.5 8 Z" fill="#ff4785" />
          <path d="M37 18 L38.5 21.5 L42 23 L38.5 24.5 L37 28 L35.5 24.5 L32 23 L35.5 21.5 Z" fill="#38bdf8" />
          <circle cx="22" cy="19" r="2.2" fill="#a855f7" />
          <circle cx="10" cy="27" r="2" fill="#38bdf8" />
          <circle cx="26" cy="29" r="2.2" fill="#facc15" />
          {/* Magic wand stick */}
          <line x1="16" y1="31" x2="29" y2="17" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          <circle cx="29" cy="17" r="4" fill="#fde047" stroke="#b45309" strokeWidth="1.2" />
        </svg>
      );

    case 'stamp':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-[#fdf4ff] border border-fuchsia-200/90 shadow-2xs"
          aria-hidden="true"
        >
          {/* Three peel-off sticker tiles */}
          <rect x="4" y="6" width="16" height="16" rx="4" fill="#ffffff" stroke="#e879f9" strokeWidth="1.4" transform="rotate(-6 12 14)" />
          <text x="12" y="18" textAnchor="middle" fontSize="11">🍓</text>

          <rect x="26" y="4" width="16" height="16" rx="4" fill="#ffffff" stroke="#f59e0b" strokeWidth="1.4" transform="rotate(8 34 12)" />
          <text x="34" y="16" textAnchor="middle" fontSize="11">⭐</text>

          <rect x="16" y="16" width="16" height="16" rx="4" fill="#ffffff" stroke="#ec4899" strokeWidth="1.4" />
          <text x="24" y="28" textAnchor="middle" fontSize="11">💖</text>
        </svg>
      );

    case 'eraser':
      return (
        <svg
          viewBox="0 0 48 36"
          className="w-12 h-9 shrink-0 rounded-lg bg-white/90 border border-stone-200 shadow-2xs"
          aria-hidden="true"
        >
          {/* Paint streak being wiped clean */}
          <path d="M5 26 Q 12 22, 19 25" fill="none" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <path d="M22 25 L41 25" fill="none" stroke="#e7e5e4" strokeWidth="4" strokeDasharray="3 3" strokeLinecap="round" />
          {/* Bakery sponge */}
          <g transform="translate(15, 7) rotate(-14)">
            <rect x="0" y="0" width="22" height="14" rx="4" fill="#fde047" stroke="#78350f" strokeWidth="1.4" />
            <rect x="0" y="9" width="22" height="5" rx="2" fill="#fb7185" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="6" cy="4.5" r="1.1" fill="#ca8a04" />
            <circle cx="12" cy="5.5" r="1.2" fill="#ca8a04" />
            <circle cx="17" cy="4" r="1" fill="#ca8a04" />
          </g>
        </svg>
      );
  }
};
