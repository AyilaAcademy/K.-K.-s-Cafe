export type PastryTemplateId =
  | 'donut'
  | 'cupcake'
  | 'cookie'
  | 'croissant'
  | 'cake'
  | 'pie'
  | 'icecream'
  | 'cakepop'
  | 'freehand';

export interface PastryTemplate {
  id: PastryTemplateId;
  name: string;
  emoji: string;
  tagline: string;
  accentColor: string;
  /** Draws the warm baked crust / sponge / plate underneath user paint */
  drawBase: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Defines the clipping silhouette path when "Keep Inside Treat" is enabled */
  defineClipPath: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Draws crisp storybook dark-cocoa outlines & details on top of user paint */
  drawOutline: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

export interface IcingColor {
  id: string;
  name: string;
  hex: string;
  vipUnlockId?: string;
}

export interface PastryStamp {
  id: string;
  label: string;
  emoji: string;
  vipUnlockId?: string;
}

export interface StudioUnlockItem {
  id: string;
  name: string;
  emoji: string;
  costStars: number;
  description: string;
  kind: 'brush' | 'colors' | 'stamps';
}

export const STUDIO_UNLOCKS: StudioUnlockItem[] = [
  {
    id: 'galaxy-brush',
    name: 'Galaxy Starlight Brush',
    emoji: '🌌',
    costStars: 3,
    description: 'Swirls cosmic violet, cyan & stardust sparkles as you paint!',
    kind: 'brush',
  },
  {
    id: 'royal-stickers',
    name: 'Royal Crown & Unicorn Stickers',
    emoji: '👑',
    costStars: 4,
    description: 'Unlocks Golden Crown, Unicorn, Shooting Star & Bow stamps!',
    kind: 'stamps',
  },
  {
    id: 'neon-icing',
    name: 'Pop-Star Neon Icing Pack',
    emoji: '⚡',
    costStars: 5,
    description: 'Unlocks Electric Lime, Cyber Cyan, Cotton Candy & Solar Gold!',
    kind: 'colors',
  },
];

export const ICING_COLORS: IcingColor[] = [
  { id: 'strawberry', name: 'Strawberry Pink', hex: '#ff4785' },
  { id: 'bubblegum', name: 'Bubblegum Pop', hex: '#f472b6' },
  { id: 'cherry', name: 'Cherry Glaze', hex: '#ef4444' },
  { id: 'tangerine', name: 'Tangerine Zest', hex: '#fb923c' },
  { id: 'lemon', name: 'Lemon Butter', hex: '#facc15' },
  { id: 'mint', name: 'Mint Chip', hex: '#22c55e' },
  { id: 'sky', name: 'Sky Blue Raspberry', hex: '#38bdf8' },
  { id: 'blueberry', name: 'Blueberry Burst', hex: '#3b82f6' },
  { id: 'grape', name: 'Grape Soda', hex: '#a855f7' },
  { id: 'cocoa', name: 'Fudge Chocolate', hex: '#6b3a1e' },
  { id: 'vanilla', name: 'Vanilla Whip', hex: '#fffdf7' },
  { id: 'licorice', name: 'Espresso Ink', hex: '#291a14' },
  // VIP Neon Icing Unlocks
  { id: 'vip-cyan', name: 'Cyber Cyan', hex: '#06f5d6', vipUnlockId: 'neon-icing' },
  { id: 'vip-lime', name: 'Electric Lime', hex: '#a3e635', vipUnlockId: 'neon-icing' },
  { id: 'vip-magenta', name: 'Hyper Berry', hex: '#e879f9', vipUnlockId: 'neon-icing' },
  { id: 'vip-gold', name: 'Solar Gold', hex: '#fbbf24', vipUnlockId: 'neon-icing' },
];

export const PASTRY_STAMPS: PastryStamp[] = [
  { id: 'sprinkles', label: 'Sparkles', emoji: '✨' },
  { id: 'strawberry', label: 'Strawberry', emoji: '🍓' },
  { id: 'cherry', label: 'Cherry', emoji: '🍒' },
  { id: 'blueberry', label: 'Blueberry', emoji: '🫐' },
  { id: 'star', label: 'Gold Star', emoji: '⭐' },
  { id: 'heart', label: 'Candy Heart', emoji: '💖' },
  { id: 'flower', label: 'Sugar Daisy', emoji: '🌸' },
  { id: 'chocolate', label: 'Choco Swirl', emoji: '🍫' },
  { id: 'lollipop', label: 'Lollipop', emoji: '🍭' },
  { id: 'candy', label: 'Candy Drop', emoji: '🍬' },
  { id: 'honey', label: 'Honey Drop', emoji: '🍯' },
  { id: 'cupcake', label: 'Mini Treat', emoji: '🧁' },
  { id: 'candle', label: 'Birthday Candle', emoji: '🕯️' },
  { id: 'cookie', label: 'Cookie', emoji: '🍪' },
  { id: 'sundae', label: 'Ice Cream', emoji: '🍨' },
  { id: 'slice', label: 'Cake Slice', emoji: '🍰' },
  // VIP Sticker Unlocks
  { id: 'vip-crown', label: 'Gold Crown', emoji: '👑', vipUnlockId: 'royal-stickers' },
  { id: 'vip-unicorn', label: 'Unicorn', emoji: '🦄', vipUnlockId: 'royal-stickers' },
  { id: 'vip-rainbow', label: 'Rainbow', emoji: '🌈', vipUnlockId: 'royal-stickers' },
  { id: 'vip-ribbon', label: 'Candy Bow', emoji: '🎀', vipUnlockId: 'royal-stickers' },
];

export function drawOptionalCakeCandle(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.5;
  ctx.save();
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#5a2d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - 7, h * 0.16, 14, h * 0.09, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.13, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function getArtistRank(stars: number): { title: string; emoji: string; nextAt: number | null } {
  if (stars >= 25) return { title: 'Grand Pastry Legend', emoji: '👑', nextAt: null };
  if (stars >= 14) return { title: 'Rainbow Glaze Master', emoji: '🌈', nextAt: 25 };
  if (stars >= 6) return { title: 'Sprinkle Superstar', emoji: '🌟', nextAt: 14 };
  return { title: 'Junior Treat Artist', emoji: '🎨', nextAt: 6 };
}

function drawPastelBakeryMat(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Soft sunlit bakery parchment mat + subtle polka-dot rim
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(1, '#fef4e4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft plate shadow under pastry
  ctx.save();
  ctx.fillStyle = 'rgba(180, 125, 70, 0.12)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.84, w * 0.34, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const PASTRY_TEMPLATES: PastryTemplate[] = [
  {
    id: 'donut',
    name: 'Glazed Donut',
    emoji: '🍩',
    tagline: 'Ring of dough ready for colorful icing & sprinkles!',
    accentColor: '#ff4785',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      const cy = h * 0.49;
      const outerR = Math.min(w, h) * 0.36;
      const innerR = outerR * 0.35;

      // Golden baked donut dough with hole
      ctx.save();
      const doughGrad = ctx.createRadialGradient(cx - 20, cy - 25, innerR, cx, cy, outerR);
      doughGrad.addColorStop(0, '#f9d28a');
      doughGrad.addColorStop(0.7, '#e5a852');
      doughGrad.addColorStop(1, '#c8802f');
      ctx.fillStyle = doughGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2, false);
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.49;
      const outerR = Math.min(w, h) * 0.36;
      const innerR = outerR * 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2, false);
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.49;
      const outerR = Math.min(w, h) * 0.36;
      const innerR = outerR * 0.35;

      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.stroke();

      // Wavy icing glaze guide ring
      ctx.strokeStyle = 'rgba(90, 45, 18, 0.38)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.15) {
        const wave = outerR * 0.84 + Math.sin(a * 8) * (outerR * 0.06);
        const px = cx + Math.cos(a) * wave;
        const py = cy + Math.sin(a) * wave;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'cupcake',
    name: 'Swirl Cupcake',
    emoji: '🧁',
    tagline: 'Tall frosting clouds & fluted bakery wrapper!',
    accentColor: '#a855f7',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;

      // Cream frosting cloud base
      ctx.save();
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.27, h * 0.52);
      ctx.quadraticCurveTo(cx - w * 0.31, h * 0.36, cx - w * 0.18, h * 0.33);
      ctx.quadraticCurveTo(cx - w * 0.21, h * 0.21, cx - w * 0.06, h * 0.21);
      ctx.quadraticCurveTo(cx, h * 0.12, cx + w * 0.07, h * 0.21);
      ctx.quadraticCurveTo(cx + w * 0.22, h * 0.22, cx + w * 0.18, h * 0.34);
      ctx.quadraticCurveTo(cx + w * 0.31, h * 0.37, cx + w * 0.27, h * 0.52);
      ctx.closePath();
      ctx.fill();

      // Warm golden-peach cupcake wrapper base
      const wrapGrad = ctx.createLinearGradient(0, h * 0.52, 0, h * 0.82);
      wrapGrad.addColorStop(0, '#fde6c4');
      wrapGrad.addColorStop(1, '#f3c387');
      ctx.fillStyle = wrapGrad;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.25, h * 0.52);
      ctx.lineTo(cx - w * 0.18, h * 0.81);
      ctx.quadraticCurveTo(cx, h * 0.84, cx + w * 0.18, h * 0.81);
      ctx.lineTo(cx + w * 0.25, h * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.27, h * 0.52);
      ctx.quadraticCurveTo(cx - w * 0.31, h * 0.36, cx - w * 0.18, h * 0.33);
      ctx.quadraticCurveTo(cx - w * 0.21, h * 0.21, cx - w * 0.06, h * 0.21);
      ctx.quadraticCurveTo(cx, h * 0.12, cx + w * 0.07, h * 0.21);
      ctx.quadraticCurveTo(cx + w * 0.22, h * 0.22, cx + w * 0.18, h * 0.34);
      ctx.quadraticCurveTo(cx + w * 0.31, h * 0.37, cx + w * 0.27, h * 0.52);
      ctx.lineTo(cx + w * 0.25, h * 0.52);
      ctx.lineTo(cx + w * 0.18, h * 0.81);
      ctx.quadraticCurveTo(cx, h * 0.84, cx - w * 0.18, h * 0.81);
      ctx.lineTo(cx - w * 0.25, h * 0.52);
      ctx.closePath();
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Frosting outline
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.27, h * 0.52);
      ctx.quadraticCurveTo(cx - w * 0.31, h * 0.36, cx - w * 0.18, h * 0.33);
      ctx.quadraticCurveTo(cx - w * 0.21, h * 0.21, cx - w * 0.06, h * 0.21);
      ctx.quadraticCurveTo(cx, h * 0.12, cx + w * 0.07, h * 0.21);
      ctx.quadraticCurveTo(cx + w * 0.22, h * 0.22, cx + w * 0.18, h * 0.34);
      ctx.quadraticCurveTo(cx + w * 0.31, h * 0.37, cx + w * 0.27, h * 0.52);
      ctx.quadraticCurveTo(cx, h * 0.56, cx - w * 0.27, h * 0.52);
      ctx.stroke();

      // Swirl creases
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.18, h * 0.35);
      ctx.quadraticCurveTo(cx, h * 0.42, cx + w * 0.18, h * 0.35);
      ctx.moveTo(cx - w * 0.11, h * 0.24);
      ctx.quadraticCurveTo(cx, h * 0.29, cx + w * 0.11, h * 0.24);
      ctx.stroke();

      // Cupcake wrapper outline & pleats
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.25, h * 0.52);
      ctx.lineTo(cx - w * 0.18, h * 0.81);
      ctx.quadraticCurveTo(cx, h * 0.84, cx + w * 0.18, h * 0.81);
      ctx.lineTo(cx + w * 0.25, h * 0.52);
      ctx.stroke();

      ctx.lineWidth = 2.2;
      [-0.14, -0.05, 0.05, 0.14].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(cx + w * offset * 1.25, h * 0.54);
        ctx.lineTo(cx + w * offset * 0.9, h * 0.81);
        ctx.stroke();
      });
      ctx.restore();
    },
  },
  {
    id: 'cake',
    name: 'Party Layer Cake',
    emoji: '🎂',
    tagline: 'Two dreamy cake tiers with frosting drips!',
    accentColor: '#38bdf8',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      ctx.save();
      // Pedestal plate
      ctx.fillStyle = '#f3e7d3';
      ctx.fillRect(cx - w * 0.33, h * 0.77, w * 0.66, h * 0.045);

      // Vanilla sponge tiers
      const tierGrad = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.77);
      tierGrad.addColorStop(0, '#fffaf0');
      tierGrad.addColorStop(1, '#f7dfb8');
      ctx.fillStyle = tierGrad;

      // Bottom tier
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.28, h * 0.49, w * 0.56, h * 0.28, 12);
      ctx.fill();

      // Top tier
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.19, h * 0.25, w * 0.38, h * 0.24, 12);
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.28, h * 0.49, w * 0.56, h * 0.28, 12);
      ctx.roundRect(cx - w * 0.19, h * 0.25, w * 0.38, h * 0.24, 12);
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4;

      // Pedestal
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.33, h * 0.77, w * 0.66, h * 0.045, 10);
      ctx.stroke();

      // Bottom tier
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.28, h * 0.49, w * 0.56, h * 0.28, 12);
      ctx.stroke();

      // Top tier
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.19, h * 0.25, w * 0.38, h * 0.24, 12);
      ctx.stroke();

      // Scalloped drip lines on both tiers
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = cx - w * 0.19; x <= cx + w * 0.19; x += 22) {
        ctx.quadraticCurveTo(x + 11, h * 0.35, Math.min(cx + w * 0.19, x + 22), h * 0.31);
      }
      ctx.stroke();

      ctx.beginPath();
      for (let x = cx - w * 0.28; x <= cx + w * 0.28; x += 26) {
        ctx.quadraticCurveTo(x + 13, h * 0.6, Math.min(cx + w * 0.28, x + 26), h * 0.55);
      }
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'cookie',
    name: 'Star Sugar Cookie',
    emoji: '🍪',
    tagline: 'Scalloped butter cookie ready for royal icing!',
    accentColor: '#fb923c',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const points = 12;
      const rOuter = Math.min(w, h) * 0.36;
      const rInner = rOuter * 0.87;

      ctx.save();
      const grad = ctx.createRadialGradient(cx - 25, cy - 25, 20, cx, cy, rOuter);
      grad.addColorStop(0, '#f7d594');
      grad.addColorStop(1, '#d89643');
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points;
        const r = i % 2 === 0 ? rOuter : rInner;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const points = 12;
      const rOuter = Math.min(w, h) * 0.36;
      const rInner = rOuter * 0.87;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points;
        const r = i % 2 === 0 ? rOuter : rInner;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const points = 12;
      const rOuter = Math.min(w, h) * 0.36;
      const rInner = rOuter * 0.87;

      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points;
        const r = i % 2 === 0 ? rOuter : rInner;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Inner star icing guide
      ctx.strokeStyle = 'rgba(90, 45, 18, 0.3)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? rOuter * 0.56 : rOuter * 0.26;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'croissant',
    name: 'Butter Croissant',
    emoji: '🥐',
    tagline: 'Flaky pastry crescent for chocolate & berry glaze!',
    accentColor: '#eab308',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      const cy = h * 0.52;
      ctx.save();
      const grad = ctx.createLinearGradient(cx - 120, cy - 80, cx + 120, cy + 80);
      grad.addColorStop(0, '#fce094');
      grad.addColorStop(0.5, '#e8a845');
      grad.addColorStop(1, '#c97b25');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.25, cy - h * 0.24, cx, cy - h * 0.24);
      ctx.quadraticCurveTo(cx + w * 0.25, cy - h * 0.24, cx + w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx + w * 0.21, cy + h * 0.22, cx + w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx, cy + h * 0.04, cx - w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx - w * 0.21, cy + h * 0.22, cx - w * 0.34, cy + h * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.52;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.25, cy - h * 0.24, cx, cy - h * 0.24);
      ctx.quadraticCurveTo(cx + w * 0.25, cy - h * 0.24, cx + w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx + w * 0.21, cy + h * 0.22, cx + w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx, cy + h * 0.04, cx - w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx - w * 0.21, cy + h * 0.22, cx - w * 0.34, cy + h * 0.14);
      ctx.closePath();
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.52;
      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.25, cy - h * 0.24, cx, cy - h * 0.24);
      ctx.quadraticCurveTo(cx + w * 0.25, cy - h * 0.24, cx + w * 0.34, cy + h * 0.14);
      ctx.quadraticCurveTo(cx + w * 0.21, cy + h * 0.22, cx + w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx, cy + h * 0.04, cx - w * 0.15, cy + h * 0.08);
      ctx.quadraticCurveTo(cx - w * 0.21, cy + h * 0.22, cx - w * 0.34, cy + h * 0.14);
      ctx.closePath();
      ctx.stroke();

      // Flaky crescent ridges
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.1, cy - h * 0.22);
      ctx.quadraticCurveTo(cx - w * 0.08, cy - h * 0.06, cx - w * 0.14, cy + h * 0.08);
      ctx.moveTo(cx + w * 0.1, cy - h * 0.22);
      ctx.quadraticCurveTo(cx + w * 0.08, cy - h * 0.06, cx + w * 0.14, cy + h * 0.08);
      ctx.moveTo(cx - w * 0.21, cy - h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.2, cy + h * 0.01, cx - w * 0.25, cy + h * 0.15);
      ctx.moveTo(cx + w * 0.21, cy - h * 0.14);
      ctx.quadraticCurveTo(cx + w * 0.2, cy + h * 0.01, cx + w * 0.25, cy + h * 0.15);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'pie',
    name: 'Lattice Berry Pie',
    emoji: '🥧',
    tagline: 'Crisp crimped pie crust & sweet filling to paint!',
    accentColor: '#ef4444',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.36;

      ctx.save();
      // Scalloped crust rim
      ctx.fillStyle = '#e7b060';
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI * 2) / 32;
        const rad = i % 2 === 0 ? r : r * 0.92;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Inner filling circle
      ctx.fillStyle = '#fff5ea';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.36;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.36;

      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI * 2) / 32;
        const rad = i % 2 === 0 ? r : r * 0.92;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
      ctx.stroke();

      // Lattice strips guide
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(90, 45, 18, 0.55)';
      [-0.4, 0, 0.4].forEach((off) => {
        const span = Math.sqrt(Math.max(0, 0.64 - off * off)) * r;
        ctx.beginPath();
        ctx.moveTo(cx + off * r, cy - span);
        ctx.lineTo(cx + off * r, cy + span);
        ctx.moveTo(cx - span, cy + off * r);
        ctx.lineTo(cx + span, cy + off * r);
        ctx.stroke();
      });
      ctx.restore();
    },
  },
  {
    id: 'icecream',
    name: 'Triple Scoop Cone',
    emoji: '🍦',
    tagline: 'Swirly ice cream scoops atop a crispy waffle cone!',
    accentColor: '#22c55e',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      const coneTopY = h * 0.49;

      ctx.save();
      // Three frosty scoop blanks cleanly resting above the cone rim
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, coneTopY);
      ctx.clip();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.arc(cx - w * 0.08, h * 0.42, w * 0.12, 0, Math.PI * 2);
      ctx.arc(cx + w * 0.08, h * 0.42, w * 0.12, 0, Math.PI * 2);
      ctx.arc(cx, h * 0.27, w * 0.125, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Waffle cone
      ctx.fillStyle = '#e7af60';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.16, coneTopY);
      ctx.lineTo(cx + w * 0.16, coneTopY);
      ctx.lineTo(cx, h * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      const lx = cx - w * 0.08;
      const rx = cx + w * 0.08;
      const sy = h * 0.42;
      const sr = w * 0.12;
      const coneTopY = h * 0.49;
      const coneAngleOffset = Math.asin(Math.min(0.99, Math.max(-0.99, (coneTopY - sy) / sr)));
      const coneJoinL = Math.PI - coneAngleOffset;
      const coneJoinR = Math.PI * 2 + coneAngleOffset;

      ctx.beginPath();
      // Waffle cone (clockwise)
      ctx.moveTo(cx - w * 0.16, coneTopY);
      ctx.lineTo(cx + w * 0.16, coneTopY);
      ctx.lineTo(cx, h * 0.85);
      ctx.closePath();

      // Left scoop cap above cone rim (clockwise)
      ctx.moveTo(lx - sr * Math.cos(coneAngleOffset), coneTopY);
      ctx.arc(lx, sy, sr, coneJoinL, coneJoinR, false);
      ctx.closePath();

      // Right scoop cap above cone rim (clockwise)
      ctx.moveTo(rx - sr * Math.cos(coneAngleOffset), coneTopY);
      ctx.arc(rx, sy, sr, coneJoinL, coneJoinR, false);
      ctx.closePath();

      // Top scoop (clockwise)
      ctx.moveTo(cx + w * 0.125, h * 0.27);
      ctx.arc(cx, h * 0.27, w * 0.125, 0, Math.PI * 2, false);
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const lx = cx - w * 0.08;
      const rx = cx + w * 0.08;
      const sy = h * 0.42;
      const sr = w * 0.12;
      const ty = h * 0.27;
      const tr = w * 0.125;
      const coneTopY = h * 0.49;

      const dyCone = coneTopY - sy;
      const coneAngleOffset = Math.asin(Math.min(0.99, Math.max(-0.99, dyCone / sr)));
      const xLeftBottom = lx - sr * Math.cos(coneAngleOffset);
      const xRightBottom = rx + sr * Math.cos(coneAngleOffset);

      const dxL = cx - lx;
      const dyL = ty - sy;
      const distL = Math.hypot(dxL, dyL);
      const alphaL = Math.acos((sr * sr + distL * distL - tr * tr) / (2 * sr * distL));
      const topJoinL = Math.atan2(dyL, dxL) - alphaL;
      const coneJoinL = Math.PI - coneAngleOffset;

      const dxR = cx - rx;
      const dyR = ty - sy;
      const distR = Math.hypot(dxR, dyR);
      const alphaR = Math.acos((sr * sr + distR * distR - tr * tr) / (2 * sr * distR));
      const topJoinR = Math.atan2(dyR, dxR) + alphaR;
      const coneJoinR = coneAngleOffset;

      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Left scoop outer arc (behind top scoop)
      ctx.beginPath();
      ctx.arc(lx, sy, sr, coneJoinL, topJoinL + Math.PI * 2, false);
      ctx.stroke();

      // Right scoop outer arc (behind top scoop)
      ctx.beginPath();
      ctx.arc(rx, sy, sr, topJoinR, coneJoinR, false);
      ctx.stroke();

      // Clean center divider between left and right scoops
      ctx.beginPath();
      ctx.moveTo(cx, ty + tr);
      ctx.lineTo(cx, coneTopY);
      ctx.stroke();

      // Scoop shelf line resting on top of the cone
      ctx.beginPath();
      ctx.moveTo(xLeftBottom, coneTopY);
      ctx.lineTo(xRightBottom, coneTopY);
      ctx.stroke();

      // Top scoop cleanly in front
      ctx.beginPath();
      ctx.arc(cx, ty, tr, 0, Math.PI * 2);
      ctx.stroke();

      // Waffle cone sides below the scoop shelf
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.16, coneTopY);
      ctx.lineTo(cx, h * 0.85);
      ctx.lineTo(cx + w * 0.16, coneTopY);
      ctx.stroke();

      // Criss-cross waffle pattern
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(90, 45, 18, 0.45)';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.11, h * 0.58);
      ctx.lineTo(cx + w * 0.09, h * 0.65);
      ctx.moveTo(cx - w * 0.06, h * 0.71);
      ctx.lineTo(cx + w * 0.05, h * 0.75);
      ctx.moveTo(cx + w * 0.11, h * 0.58);
      ctx.lineTo(cx - w * 0.09, h * 0.65);
      ctx.moveTo(cx + w * 0.06, h * 0.71);
      ctx.lineTo(cx - w * 0.05, h * 0.75);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'cakepop',
    name: 'Swirl Cake Pop',
    emoji: '🍭',
    tagline: 'Giant candy-coated cake pop with satin ribbon bow!',
    accentColor: '#f472b6',
    drawBase: (ctx, w, h) => {
      drawPastelBakeryMat(ctx, w, h);
      const cx = w * 0.5;
      ctx.save();
      // Paper lollipop stick
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(cx - 8, h * 0.55, 16, h * 0.3);

      // Plump cake pop sphere
      ctx.fillStyle = '#fff7ec';
      ctx.beginPath();
      ctx.arc(cx, h * 0.38, Math.min(w, h) * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    defineClipPath: (ctx, w, h) => {
      const cx = w * 0.5;
      ctx.beginPath();
      ctx.arc(cx, h * 0.38, Math.min(w, h) * 0.25, 0, Math.PI * 2);
      ctx.rect(cx - 8, h * 0.55, 16, h * 0.3);
    },
    drawOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const r = Math.min(w, h) * 0.25;
      ctx.save();
      ctx.strokeStyle = '#5a2d12';
      ctx.lineWidth = 4.2;

      // Stick
      ctx.beginPath();
      ctx.roundRect(cx - 8, h * 0.55, 16, h * 0.3, 6);
      ctx.stroke();

      // Cake sphere
      ctx.beginPath();
      ctx.arc(cx, h * 0.38, r, 0, Math.PI * 2);
      ctx.stroke();

      // Cute bow on stick
      ctx.fillStyle = '#ff6aa2';
      ctx.beginPath();
      ctx.moveTo(cx, h * 0.64);
      ctx.lineTo(cx - 32, h * 0.59);
      ctx.lineTo(cx - 32, h * 0.69);
      ctx.closePath();
      ctx.moveTo(cx, h * 0.64);
      ctx.lineTo(cx + 32, h * 0.59);
      ctx.lineTo(cx + 32, h * 0.69);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, h * 0.64, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  },
];

export const BLANK_CANVAS_TEMPLATE: PastryTemplate = {
  id: 'freehand',
  name: 'Blank Canvas',
  emoji: '✏️',
  tagline: 'Wide-open blank sheet for freehand painting or practicing pastry shapes!',
  accentColor: '#38bdf8',
  drawBase: (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  },
  defineClipPath: (ctx, w, h) => {
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
  },
  drawOutline: () => {
    // Pure blank canvas — optional tracing guide is rendered softly beneath paint layer
  },
};
