import React from 'react';

interface AnimalIllustrationProps {
  isMilkingPulse?: boolean;
  milkCount?: number;
}

/**
 * Lush, hand-painted storybook illustration of Buttercup the Cow
 * in a sunlit barn stall & clover meadow with blinking eyes, swishing tail,
 * twitching ears, golden cream pail glow, and floating sparkles.
 */
export const ButtercupCowIllustration: React.FC<AnimalIllustrationProps> = ({
  isMilkingPulse = false,
  milkCount = 0,
}) => {
  const pailFillY = Math.max(150, 166 - Math.min(milkCount, 6) * 2.5);

  return (
    <svg
      viewBox="0 0 320 240"
      role="img"
      aria-label="Buttercup the friendly dairy cow blinking gently and swishing her tail beside a gleaming milk pail"
      className="w-full h-full object-cover select-none"
    >
      <defs>
        {/* Warm sunlit storybook morning sky & meadow backdrop */}
        <linearGradient id="bc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf3d2" />
          <stop offset="52%" stopColor="#f9e6ba" />
          <stop offset="100%" stopColor="#d9e7b8" />
        </linearGradient>
        <linearGradient id="bc-hill-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a7c97e" />
          <stop offset="100%" stopColor="#7da85a" />
        </linearGradient>
        <linearGradient id="bc-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92bd69" />
          <stop offset="65%" stopColor="#6c9a49" />
          <stop offset="100%" stopColor="#567f38" />
        </linearGradient>
        <linearGradient id="bc-sunray" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#fff8d6" stopOpacity="0" />
        </linearGradient>

        {/* Hand-painted cream & warm cocoa cow coat gradients */}
        <linearGradient id="bc-coat" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="55%" stopColor="#f8edd8" />
          <stop offset="100%" stopColor="#e6d2b2" />
        </linearGradient>
        <linearGradient id="bc-spot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7a4c2d" />
          <stop offset="65%" stopColor="#5e371f" />
          <stop offset="100%" stopColor="#462714" />
        </linearGradient>
        <linearGradient id="bc-muzzle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbd5c5" />
          <stop offset="60%" stopColor="#f3b7a2" />
          <stop offset="100%" stopColor="#e39d87" />
        </linearGradient>
        <linearGradient id="bc-bell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id="bc-pail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e7e5e4" />
          <stop offset="35%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#d6d3d1" />
          <stop offset="100%" stopColor="#a8a29e" />
        </linearGradient>
        <radialGradient id="bc-cream-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#fde68a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <filter id="bc-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#3d230d" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Sunlit Meadow & Barn Window Background */}
      <rect width="320" height="240" fill="url(#bc-sky)" />

      {/* Warm golden sunbeams pouring from upper-left */}
      <polygon points="0,0 140,0 245,240 65,240" fill="url(#bc-sunray)" />
      <polygon points="155,0 225,0 320,190 250,240" fill="url(#bc-sunray)" opacity="0.55" />

      {/* Soft rolling clover hills */}
      <path d="M0 142 Q85 112 175 136 Q255 154 320 124 L320 240 L0 240 Z" fill="url(#bc-hill-back)" />
      <path d="M0 165 Q105 148 215 162 Q278 170 320 156 L320 240 L0 240 Z" fill="url(#bc-meadow)" />

      {/* Rustic wooden pasture fence posts in background */}
      <g stroke="#6c411d" strokeWidth="1.6" opacity="0.82">
        <rect x="14" y="114" width="11" height="44" rx="3" fill="#a86d38" />
        <rect x="286" y="108" width="11" height="48" rx="3" fill="#a86d38" />
        <rect x="4" y="124" width="312" height="6" rx="2.5" fill="#c28549" />
        <rect x="4" y="140" width="312" height="6" rx="2.5" fill="#b4763c" />
      </g>

      {/* Ground shadow beneath Buttercup & Pail */}
      <ellipse cx="145" cy="204" rx="92" ry="15" fill="#3a5222" opacity="0.34" />
      <ellipse cx="258" cy="206" rx="28" ry="8" fill="#3a5222" opacity="0.32" />

      {/* BUTTERCUP THE COW (gentle idle breathing & milk-tap hop) */}
      <g
        filter="url(#bc-soft-shadow)"
        style={{
          transform: isMilkingPulse ? 'translateY(-4px) scale(1.02)' : 'translateY(0px) scale(1)',
          transformOrigin: '150px 170px',
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <g className="anim-farm-breathe">
          {/* Swishing Tail behind hip */}
          <g className="anim-farm-tail">
            <path
              d="M72 132 Q46 146 42 174"
              fill="none"
              stroke="#684125"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Fluffy cocoa tail tuft */}
            <path
              d="M42 170 C33 176, 33 190, 41 193 C49 190, 50 177, 42 170 Z"
              fill="url(#bc-spot)"
              stroke="#462714"
              strokeWidth="1.8"
            />
            <path d="M40 175 L39 187" stroke="#996745" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          </g>

          {/* Back Legs */}
          <path d="M84 158 L80 198 Q86 203 94 198 L98 158 Z" fill="#e5d0af" stroke="#5a351c" strokeWidth="2.2" />
          <path d="M80 191 L94 191 L94 199 Q87 203 80 199 Z" fill="#4f301b" />
          <path d="M174 156 L176 198 Q183 203 190 198 L190 156 Z" fill="#e5d0af" stroke="#5a351c" strokeWidth="2.2" />
          <path d="M176 191 L190 191 L190 199 Q183 203 176 199 Z" fill="#4f301b" />

          {/* Plump Cozy Body */}
          <path
            d="M72 126 C70 92, 108 82, 152 84 C194 86, 212 104, 206 142 C202 164, 178 172, 138 172 C98 172, 74 158, 72 126 Z"
            fill="url(#bc-coat)"
            stroke="#5a351c"
            strokeWidth="2.4"
          />

          {/* Soft pink udder tucked sweetly underneath */}
          <path
            d="M112 166 C112 180, 146 180, 148 166 Z"
            fill="#f7c4b8"
            stroke="#945a4d"
            strokeWidth="1.8"
          />

          {/* Hand-painted Cocoa Dairy Spots */}
          <path
            d="M84 108 C96 96, 122 98, 126 116 C129 130, 114 146, 98 142 C82 138, 74 122, 84 108 Z"
            fill="url(#bc-spot)"
          />
          <path
            d="M152 92 C168 88, 190 96, 192 114 C194 128, 178 134, 166 126 C152 116, 140 96, 152 92 Z"
            fill="url(#bc-spot)"
          />
          <ellipse cx="144" cy="146" rx="13" ry="9" fill="url(#bc-spot)" opacity="0.92" />

          {/* Warm sunlit highlight along Buttercup's back */}
          <path
            d="M98 91 Q140 85 180 93"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Front Legs */}
          <path d="M100 160 L98 202 Q106 207 114 202 L116 160 Z" fill="url(#bc-coat)" stroke="#5a351c" strokeWidth="2.2" />
          <path d="M98 195 L114 195 L114 203 Q106 207 98 203 Z" fill="#4f301b" />
          <path d="M158 158 L160 202 Q168 207 176 202 L176 158 Z" fill="url(#bc-coat)" stroke="#5a351c" strokeWidth="2.2" />
          <path d="M160 195 L176 195 L176 203 Q168 207 160 203 Z" fill="#4f301b" />

          {/* Sage Gingham-Ribbon Collar & Golden Cowbell */}
          <path
            d="M174 114 Q194 134 210 116"
            fill="none"
            stroke="#4d7c59"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M176 114 Q194 132 208 116"
            fill="none"
            stroke="#a7c9ad"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <g className="anim-farm-sway" style={{ transformOrigin: '196px 128px' }}>
            <path
              d="M189 128 L203 128 L206 144 Q196 149 186 144 Z"
              fill="url(#bc-bell)"
              stroke="#713f12"
              strokeWidth="1.8"
            />
            <circle cx="196" cy="146" r="3" fill="#713f12" />
            <line x1="193" y1="132" x2="192" y2="141" stroke="#fef9c3" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* BUTTERCUP'S EXPRESSIVE HEAD */}
          <g transform="translate(172, 46)">
            {/* Left & Right Gently Perking Ears */}
            <g className="anim-farm-ear">
              <ellipse cx="4" cy="24" rx="17" ry="9" transform="rotate(-22 4 24)" fill="url(#bc-coat)" stroke="#5a351c" strokeWidth="2.2" />
              <ellipse cx="4" cy="25" rx="10" ry="4.5" transform="rotate(-22 4 25)" fill="#f3b7a2" />
            </g>
            <g className="anim-farm-ear-r">
              <ellipse cx="64" cy="24" rx="17" ry="9" transform="rotate(22 64 24)" fill="url(#bc-spot)" stroke="#462714" strokeWidth="2.2" />
              <ellipse cx="64" cy="25" rx="10" ry="4.5" transform="rotate(22 64 25)" fill="#e7a692" />
            </g>

            {/* Little Curved Cream Horns */}
            <path d="M18 14 Q12 0 24 2 Q22 9 25 14 Z" fill="#f5e6c8" stroke="#7c5634" strokeWidth="1.8" />
            <path d="M50 14 Q56 0 44 2 Q46 9 43 14 Z" fill="#f5e6c8" stroke="#7c5634" strokeWidth="1.8" />

            {/* Rounded Storybook Head */}
            <path
              d="M12 24 C12 8, 56 8, 56 24 C58 44, 54 62, 34 64 C14 62, 10 44, 12 24 Z"
              fill="url(#bc-coat)"
              stroke="#5a351c"
              strokeWidth="2.4"
            />
            {/* Cocoa Forehead Patch over Right Eye */}
            <path
              d="M36 12 C48 12, 56 19, 55 34 C46 39, 36 33, 35 22 C34 16, 35 13, 36 12 Z"
              fill="url(#bc-spot)"
            />
            {/* Fluffy Forelock Hair Tuft + Tiny Golden Buttercup Blossom! */}
            <path d="M27 11 Q34 2 41 11 Q36 14 34 11 Q30 14 27 11 Z" fill="#5e371f" />
            <g transform="translate(23, 12)">
              <circle cx="0" cy="-4" r="3" fill="#fde047" />
              <circle cx="4" cy="-1" r="3" fill="#fde047" />
              <circle cx="2.5" cy="3.5" r="3" fill="#fde047" />
              <circle cx="-2.5" cy="3.5" r="3" fill="#fde047" />
              <circle cx="-4" cy="-1" r="3" fill="#fde047" />
              <circle cx="0" cy="0" r="2.2" fill="#d97706" />
            </g>

            {/* BLINKING EXPRESSIVE EYES */}
            <g className="anim-farm-blink">
              {/* Left eye */}
              <ellipse cx="22" cy="32" rx="4.5" ry="5.5" fill="#2c180b" />
              <circle cx="20.7" cy="30" r="1.7" fill="#ffffff" />
              <circle cx="23.5" cy="34" r="0.9" fill="#ffffff" opacity="0.7" />
              {/* Eyelashes */}
              <path d="M16 28 L18.5 29.5 M17 25.5 L19.5 27.5" stroke="#3b200f" strokeWidth="1.3" strokeLinecap="round" />

              {/* Right eye */}
              <ellipse cx="45" cy="32" rx="4.5" ry="5.5" fill="#2c180b" />
              <circle cx="43.7" cy="30" r="1.7" fill="#ffffff" />
              <circle cx="46.5" cy="34" r="0.9" fill="#ffffff" opacity="0.7" />
              <path d="M51 28 L48.5 29.5 M50 25.5 L47.5 27.5" stroke="#3b200f" strokeWidth="1.3" strokeLinecap="round" />
            </g>

            {/* Rosy Storybook Cheeks */}
            <ellipse cx="16" cy="42" rx="4.5" ry="2.6" fill="#f4978e" opacity="0.5" />
            <ellipse cx="52" cy="42" rx="4.5" ry="2.6" fill="#f4978e" opacity="0.5" />

            {/* Soft Peach Muzzle & Happy Smile */}
            <ellipse cx="34" cy="52" rx="23" ry="15" fill="url(#bc-muzzle)" stroke="#8b5542" strokeWidth="2.1" />
            <ellipse cx="24" cy="49" rx="3.2" ry="2.2" transform="rotate(-14 24 49)" fill="#7d4838" />
            <ellipse cx="44" cy="49" rx="3.2" ry="2.2" transform="rotate(14 44 49)" fill="#7d4838" />
            <path d="M27 57 Q34 62 41 57" fill="none" stroke="#6c3d2e" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* GLEAMING SILVER MILK PAIL WITH GOLDEN CREAM GLOW */}
      <g transform="translate(232, 136)">
        {/* Golden cream aura behind the pail */}
        <circle
          cx="26"
          cy="34"
          r={isMilkingPulse ? '36' : '28'}
          fill="url(#bc-cream-glow)"
          className="anim-farm-glow"
        />
        {/* Handle arch */}
        <path d="M6 22 Q26 -4 46 22" fill="none" stroke="#78716c" strokeWidth="2.8" strokeLinecap="round" />
        {/* Pail body */}
        <path d="M6 22 L11 66 Q26 72 41 66 L46 22 Z" fill="url(#bc-pail)" stroke="#57534e" strokeWidth="2.2" />
        {/* Brass band around pail */}
        <path d="M8 42 Q26 47 44 42 L43 48 Q26 53 9 48 Z" fill="url(#bc-bell)" stroke="#854d0e" strokeWidth="1.2" />
        {/* Rim & creamy fresh milk inside */}
        <ellipse cx="26" cy="22" rx="20" ry="6.5" fill="#d6d3d1" stroke="#57534e" strokeWidth="2" />
        <ellipse cx="26" cy={pailFillY - 134} rx="17" ry="5" fill="#fffdf0" stroke="#f5d98a" strokeWidth="1.3" />
        {/* Specular shine */}
        <line x1="15" y1="30" x2="17" y2="60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>

      {/* Sunlit Meadow Buttercups & Clover Tuft in Foreground */}
      <g>
        <path d="M24 214 Q28 198 34 212 M34 215 Q38 194 44 214" stroke="#456e2c" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="32" cy="197" r="4.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
        <circle cx="32" cy="197" r="1.7" fill="#d97706" />
        <circle cx="48" cy="206" r="3.8" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
        <circle cx="290" cy="210" r="4" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
        <circle cx="290" cy="210" r="1.5" fill="#d97706" />
      </g>

      {/* Floating Golden Sparkles */}
      <g fill="#f59e0b" pointerEvents="none">
        <path className="anim-farm-sparkle" d="M262 122 L264 128 L270 130 L264 132 L262 138 L260 132 L254 130 L260 128 Z" />
        <path className="anim-farm-sparkle-delay-1" d="M62 66 L63.5 71 L68.5 72.5 L63.5 74 L62 79 L60.5 74 L55.5 72.5 L60.5 71 Z" fill="#fbbf24" />
        <path className="anim-farm-sparkle-delay-2" d="M286 72 L287.5 76.5 L292 78 L287.5 79.5 L286 84 L284.5 79.5 L280 78 L284.5 76.5 Z" fill="#fde047" />
        <circle className="anim-farm-sparkle-delay-1" cx="242" cy="116" r="2.5" fill="#fef08a" />
      </g>
    </svg>
  );
};

/**
 * Lush, hand-painted storybook illustration of Daisy the Goat
 * in a sunlit herb & daisy meadow with blinking eyes, wagging tail,
 * floral daisy wreath, golden milk glow, and floating sparkles.
 */
export const DaisyGoatIllustration: React.FC<AnimalIllustrationProps> = ({
  isMilkingPulse = false,
  milkCount = 0,
}) => {
  const crockCreamOpacity = Math.min(1, 0.55 + milkCount * 0.12);

  return (
    <svg
      viewBox="0 0 320 240"
      role="img"
      aria-label="Daisy the sweet dairy goat blinking gently and wagging her tail in a sunlit herb meadow beside a ceramic milk crock"
      className="w-full h-full object-cover select-none"
    >
      <defs>
        <linearGradient id="dg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2cf" />
          <stop offset="55%" stopColor="#fce4b8" />
          <stop offset="100%" stopColor="#d9e8c3" />
        </linearGradient>
        <linearGradient id="dg-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ec582" />
          <stop offset="100%" stopColor="#6f9c54" />
        </linearGradient>
        <linearGradient id="dg-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8ab86b" />
          <stop offset="100%" stopColor="#588540" />
        </linearGradient>
        <linearGradient id="dg-sunray" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff9db" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fff9db" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="dg-coat" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#fdf6e7" />
          <stop offset="100%" stopColor="#eadbc0" />
        </linearGradient>
        <linearGradient id="dg-caramel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d99a5b" />
          <stop offset="100%" stopColor="#b07034" />
        </linearGradient>
        <linearGradient id="dg-crock" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ede3d2" />
          <stop offset="40%" stopColor="#fffcf5" />
          <stop offset="100%" stopColor="#d5c3a8" />
        </linearGradient>
        <radialGradient id="dg-cream-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#fde68a" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <filter id="dg-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#3d230d" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Sunlit Clover & Herb Meadow Background */}
      <rect width="320" height="240" fill="url(#dg-sky)" />
      <polygon points="320,0 185,0 60,240 245,240" fill="url(#dg-sunray)" />

      {/* Rolling hills & herb patch */}
      <path d="M0 132 Q95 112 185 138 Q265 154 320 128 L320 240 L0 240 Z" fill="url(#dg-hill)" />
      <path d="M0 162 Q115 144 215 162 Q278 172 320 158 L320 240 L0 240 Z" fill="url(#dg-meadow)" />

      {/* Cozy stone garden wall / wooden rail */}
      <g stroke="#6c411d" strokeWidth="1.5" opacity="0.8">
        <rect x="20" y="114" width="10" height="44" rx="3" fill="#a86d38" />
        <rect x="288" y="112" width="10" height="46" rx="3" fill="#a86d38" />
        <rect x="4" y="124" width="312" height="5.5" rx="2" fill="#c28549" />
        <rect x="4" y="139" width="312" height="5.5" rx="2" fill="#b4763c" />
      </g>

      {/* Ground shadows */}
      <ellipse cx="174" cy="204" rx="76" ry="13" fill="#365122" opacity="0.34" />
      <ellipse cx="64" cy="205" rx="28" ry="8" fill="#365122" opacity="0.32" />

      {/* CREAM STONEWARE GOAT MILK CROCK ON THE LEFT WITH GOLDEN GLOW */}
      <g transform="translate(36, 138)">
        <circle
          cx="28"
          cy="34"
          r={isMilkingPulse ? '36' : '28'}
          fill="url(#dg-cream-glow)"
          className="anim-farm-glow"
        />
        {/* Stoneware jug handle */}
        <path d="M46 28 Q58 28 56 42 Q54 54 44 52" fill="none" stroke="#9d6d43" strokeWidth="4" strokeLinecap="round" />
        {/* Crock body */}
        <path d="M12 20 Q4 44 10 64 Q28 71 46 64 Q52 44 44 20 Z" fill="url(#dg-crock)" stroke="#6d4728" strokeWidth="2.2" />
        {/* Warm glazed sage farmhouse stripe */}
        <path d="M8 46 Q28 52 48 46 L47 54 Q28 60 9 54 Z" fill="#6f9c78" opacity="0.85" />
        {/* Rim & snowy-sweet goat milk */}
        <ellipse cx="28" cy="20" rx="17" ry="5.5" fill="#e6dcc8" stroke="#6d4728" strokeWidth="2" />
        <ellipse cx="28" cy="20" rx="13" ry="3.8" fill="#ffffff" opacity={crockCreamOpacity} />
        <line x1="17" y1="28" x2="15" y2="56" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.82" />
      </g>

      {/* DAISY THE GOAT (gentle breathing + playful tap bounce) */}
      <g
        filter="url(#dg-soft-shadow)"
        style={{
          transform: isMilkingPulse ? 'translateY(-5px) scale(1.02)' : 'translateY(0px) scale(1)',
          transformOrigin: '180px 170px',
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <g className="anim-farm-breathe">
          {/* Perky Wagging Goat Tail */}
          <g className="anim-farm-goat-tail">
            <path
              d="M236 128 C252 114, 260 120, 250 134 C244 140, 236 138, 236 128 Z"
              fill="url(#dg-coat)"
              stroke="#6b4628"
              strokeWidth="2.2"
            />
          </g>

          {/* Back Legs */}
          <path d="M142 156 L138 198 Q144 202 150 198 L153 156 Z" fill="#e6d6bc" stroke="#6b4628" strokeWidth="2.1" />
          <path d="M138 192 L150 192 L150 199 Q144 202 138 199 Z" fill="#5e3c23" />
          <path d="M214 156 L216 198 Q222 202 228 198 L227 156 Z" fill="#e6d6bc" stroke="#6b4628" strokeWidth="2.1" />
          <path d="M216 192 L228 192 L228 199 Q222 202 216 199 Z" fill="#5e3c23" />

          {/* Fluffy Creamy Goat Body */}
          <path
            d="M126 128 C124 98, 154 90, 190 92 C226 94, 244 110, 240 142 C236 164, 212 170, 178 170 C144 170, 128 156, 126 128 Z"
            fill="url(#dg-coat)"
            stroke="#6b4628"
            strokeWidth="2.3"
          />

          {/* Soft Warm Caramel Saddle Patch */}
          <path
            d="M168 93 C190 91, 214 99, 216 118 C218 134, 198 140, 182 132 C166 124, 156 98, 168 93 Z"
            fill="url(#dg-caramel)"
            opacity="0.88"
          />

          {/* Sunlit cream sheen on Daisy's back */}
          <path d="M150 98 Q186 93 218 102" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />

          {/* Front Legs */}
          <path d="M152 158 L150 201 Q156 205 162 201 L164 158 Z" fill="url(#dg-coat)" stroke="#6b4628" strokeWidth="2.1" />
          <path d="M150 195 L162 195 L162 202 Q156 205 150 202 Z" fill="#5e3c23" />
          <path d="M198 158 L200 201 Q206 205 212 201 L212 158 Z" fill="url(#dg-coat)" stroke="#6b4628" strokeWidth="2.1" />
          <path d="M200 195 L212 195 L212 202 Q206 205 200 202 Z" fill="#5e3c23" />

          {/* Cozy Terracotta Ribbon Collar & Tiny Golden Bell */}
          <path d="M124 114 Q138 130 156 114" fill="none" stroke="#c46d52" strokeWidth="6" strokeLinecap="round" />
          <circle cx="139" cy="128" r="6" fill="#eab308" stroke="#713f12" strokeWidth="1.6" />
          <circle cx="137.5" cy="126.5" r="1.8" fill="#fef9c3" />

          {/* DAISY'S SWEET HEAD & FLOWER CROWN */}
          <g transform="translate(88, 46)">
            {/* Soft Drooping Goat Ears (gently perking) */}
            <g className="anim-farm-ear">
              <ellipse cx="14" cy="30" rx="16" ry="7.5" transform="rotate(-32 14 30)" fill="url(#dg-caramel)" stroke="#6b4628" strokeWidth="2" />
            </g>
            <g className="anim-farm-ear-r">
              <ellipse cx="64" cy="30" rx="16" ry="7.5" transform="rotate(32 64 30)" fill="url(#dg-caramel)" stroke="#6b4628" strokeWidth="2" />
            </g>

            {/* Delicate Swept-Back Goat Horns */}
            <path d="M27 16 Q22 -2 34 2 Q34 10 34 16 Z" fill="#e7d2b0" stroke="#7c5634" strokeWidth="1.8" />
            <path d="M51 16 Q56 -2 44 2 Q44 10 44 16 Z" fill="#e7d2b0" stroke="#7c5634" strokeWidth="1.8" />

            {/* Graceful Cream Goat Face */}
            <path
              d="M18 24 C18 10, 60 10, 60 24 C60 44, 52 62, 39 66 C26 62, 18 44, 18 24 Z"
              fill="url(#dg-coat)"
              stroke="#6b4628"
              strokeWidth="2.3"
            />
            {/* Sweet Fluffy Chin Beard */}
            <path d="M33 64 Q39 76 45 64 Q41 69 39 66 Q37 69 33 64 Z" fill="#f7eedd" stroke="#8b6542" strokeWidth="1.6" />

            {/* Woven Daisy Wildflower Crown on her forehead! */}
            <path d="M21 19 Q39 11 57 19" fill="none" stroke="#4d7c59" strokeWidth="3.5" strokeLinecap="round" />
            <g transform="translate(27, 16)">
              <circle cx="0" cy="-3.5" r="2.6" fill="#ffffff" />
              <circle cx="3.5" cy="0" r="2.6" fill="#ffffff" />
              <circle cx="0" cy="3.5" r="2.6" fill="#ffffff" />
              <circle cx="-3.5" cy="0" r="2.6" fill="#ffffff" />
              <circle cx="0" cy="0" r="2.2" fill="#f59e0b" />
            </g>
            <g transform="translate(39, 13)">
              <circle cx="0" cy="-4" r="3" fill="#ffffff" />
              <circle cx="4" cy="0" r="3" fill="#ffffff" />
              <circle cx="0" cy="4" r="3" fill="#ffffff" />
              <circle cx="-4" cy="0" r="3" fill="#ffffff" />
              <circle cx="0" cy="0" r="2.4" fill="#eab308" />
            </g>
            <g transform="translate(51, 16)">
              <circle cx="0" cy="-3.5" r="2.6" fill="#ffffff" />
              <circle cx="3.5" cy="0" r="2.6" fill="#ffffff" />
              <circle cx="0" cy="3.5" r="2.6" fill="#ffffff" />
              <circle cx="-3.5" cy="0" r="2.6" fill="#ffffff" />
              <circle cx="0" cy="0" r="2.2" fill="#f59e0b" />
            </g>

            {/* BLINKING EXPRESSIVE GOAT EYES (staggered timing) */}
            <g className="anim-farm-blink-alt">
              <ellipse cx="29" cy="34" rx="4.2" ry="5" fill="#2c180b" />
              <circle cx="27.8" cy="32.2" r="1.6" fill="#ffffff" />
              <ellipse cx="49" cy="34" rx="4.2" ry="5" fill="#2c180b" />
              <circle cx="47.8" cy="32.2" r="1.6" fill="#ffffff" />
            </g>

            {/* Rosy Cheeks, Little Pink Nose & Gentle Smile */}
            <ellipse cx="23" cy="43" rx="4" ry="2.4" fill="#f4978e" opacity="0.48" />
            <ellipse cx="55" cy="43" rx="4" ry="2.4" fill="#f4978e" opacity="0.48" />
            <path d="M34 48 Q39 45 44 48 Q39 54 34 48 Z" fill="#e69d8b" />
            <path d="M33 56 Q39 60 45 56" fill="none" stroke="#6b4628" strokeWidth="1.9" strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* Sunlit Meadow Herbs & Daisies in Foreground */}
      <g>
        <path d="M266 216 Q272 196 278 214 M276 216 Q284 198 290 214" stroke="#3f6e33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <g transform="translate(274, 197)">
          <circle cx="0" cy="-3.5" r="2.8" fill="#ffffff" />
          <circle cx="3.5" cy="0" r="2.8" fill="#ffffff" />
          <circle cx="0" cy="3.5" r="2.8" fill="#ffffff" />
          <circle cx="-3.5" cy="0" r="2.8" fill="#ffffff" />
          <circle cx="0" cy="0" r="2.2" fill="#eab308" />
        </g>
        <g transform="translate(22, 206)">
          <circle cx="0" cy="-3" r="2.4" fill="#ffffff" />
          <circle cx="3" cy="0" r="2.4" fill="#ffffff" />
          <circle cx="0" cy="3" r="2.4" fill="#ffffff" />
          <circle cx="-3" cy="0" r="2.4" fill="#ffffff" />
          <circle cx="0" cy="0" r="1.9" fill="#f59e0b" />
        </g>
      </g>

      {/* Floating Golden Sparkles */}
      <g fill="#f59e0b" pointerEvents="none">
        <path className="anim-farm-sparkle" d="M58 122 L60 128 L66 130 L60 132 L58 138 L56 132 L50 130 L56 128 Z" />
        <path className="anim-farm-sparkle-delay-1" d="M254 64 L255.5 69 L260.5 70.5 L255.5 72 L254 77 L252.5 72 L247.5 70.5 L252.5 69 Z" fill="#fde047" />
        <path className="anim-farm-sparkle-delay-2" d="M120 34 L121.5 38.5 L126 40 L121.5 41.5 L120 46 L118.5 41.5 L114 40 L118.5 38.5 Z" fill="#fbbf24" />
        <circle className="anim-farm-sparkle-delay-2" cx="84" cy="118" r="2.4" fill="#fef08a" />
      </g>
    </svg>
  );
};
