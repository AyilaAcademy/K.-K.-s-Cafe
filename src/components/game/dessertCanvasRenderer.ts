// Bespoke 2D Canvas Dessert & Scratch-Baking Renderer for Little Treat Crafter

export type TreatKind = 'donut' | 'cupcake' | 'cookie' | 'cake';

export type ToppingVisual =
  | 'pink-glaze'
  | 'choco-glaze'
  | 'rainbow-sprinkles'
  | 'pink-frosting'
  | 'crown-cherry'
  | 'holly-berries'
  | 'choco-chips'
  | 'vanilla-icing'
  | 'birthday-candles'
  | 'fresh-strawberries'
  | 'choco-ganache';

export interface RenderFallingItem {
  x: number;
  y: number;
  radius: number;
  rotation: number;
  stepType?: string;
  emoji: string;
  shortLabel: string;
  color: string;
  isHazard?: boolean;
  isGolden?: boolean;
  isMystery?: boolean;
}

/**
 * Draw the porcelain bakery cake stand / platter that the player slides left & right.
 */
export function drawCakeStand(
  ctx: CanvasRenderingContext2D,
  playerWidth: number,
  isHolidayTheme: boolean
) {
  const halfW = playerWidth / 2;

  // Soft cast shadow on counter
  ctx.fillStyle = 'rgba(59, 32, 20, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 22, halfW + 10, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal foot
  const footGrad = ctx.createLinearGradient(-28, 8, 28, 22);
  footGrad.addColorStop(0, '#f8fafc');
  footGrad.addColorStop(0.5, '#e2e8f0');
  footGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = footGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 8);
  ctx.lineTo(24, 8);
  ctx.lineTo(34, 20);
  ctx.lineTo(-34, 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isHolidayTheme ? '#0f766e' : '#d97706';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Main porcelain platter body
  const platterGrad = ctx.createLinearGradient(0, -10, 0, 12);
  platterGrad.addColorStop(0, '#ffffff');
  platterGrad.addColorStop(0.55, '#f8fafc');
  platterGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = platterGrad;
  ctx.strokeStyle = isHolidayTheme ? '#0d4a36' : '#db2777';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-halfW, -8, playerWidth, 18, 9);
  ctx.fill();
  ctx.stroke();

  // Scalloped decorative trim dots along platter edge
  ctx.fillStyle = isHolidayTheme ? '#fbbf24' : '#f472b6';
  const dotCount = 7;
  for (let i = 0; i < dotCount; i++) {
    const t = (i + 0.5) / dotCount;
    const dx = -halfW + 14 + t * (playerWidth - 28);
    ctx.beginPath();
    ctx.arc(dx, 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold top rim glint
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-halfW + 12, -8);
  ctx.lineTo(halfW - 12, -8);
  ctx.stroke();
}

/**
 * Draw a realistic bakery dessert directly on the cake stand platform.
 * Origin (0, 0) is the center of the platter; top surface of platter is y = -8.
 * @param appliedTopping null before topping lands, or the ToppingVisual once caught
 * @param landingProgress 0..1 bounce progress as the topping settles onto the treat
 */
export function drawRealDessertOnPlatform(
  ctx: CanvasRenderingContext2D,
  treatKind: TreatKind,
  appliedTopping: ToppingVisual | null,
  landingProgress: number,
  isHolidayTheme: boolean,
  timestamp: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(0, -8);
  ctx.scale(scale, scale);

  // Compute gentle bounce when topping just landed
  const bounceY =
    appliedTopping && landingProgress < 1
      ? -Math.sin(landingProgress * Math.PI) * 18 * (1 - landingProgress)
      : 0;
  const toppingSquashX =
    appliedTopping && landingProgress < 1
      ? 1 + Math.sin(landingProgress * Math.PI) * 0.16 * (1 - landingProgress)
      : 1;
  const toppingSquashY =
    appliedTopping && landingProgress < 1
      ? 1 - Math.sin(landingProgress * Math.PI) * 0.14 * (1 - landingProgress)
      : 1;

  if (treatKind === 'donut') {
    drawDonut(ctx, appliedTopping, bounceY, toppingSquashX, toppingSquashY);
  } else if (treatKind === 'cupcake') {
    drawCupcake(ctx, appliedTopping, bounceY, toppingSquashX, toppingSquashY, isHolidayTheme);
  } else if (treatKind === 'cookie') {
    drawCookie(ctx, appliedTopping, bounceY, toppingSquashX, toppingSquashY);
  } else {
    drawCake(ctx, appliedTopping, bounceY, toppingSquashX, toppingSquashY, timestamp);
  }

  ctx.restore();
}

function drawDonut(
  ctx: CanvasRenderingContext2D,
  topping: ToppingVisual | null,
  bounceY: number,
  sx: number,
  sy: number
) {
  // Subtle contact shadow on plate
  ctx.fillStyle = 'rgba(92, 44, 24, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, -2, 54, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plump golden-brown brioche donut ring (3D side-angled torus)
  const doughGrad = ctx.createRadialGradient(-14, -46, 8, 0, -34, 58);
  doughGrad.addColorStop(0, '#fde68a');
  doughGrad.addColorStop(0.55, '#e59a45');
  doughGrad.addColorStop(1, '#b45309');

  ctx.save();
  // Outer donut body
  ctx.fillStyle = doughGrad;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -32, 52, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm light fried line around middle
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -26, 48, 22, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // If sprinkle donut has pre-baked chocolate base before rainbow sprinkles
  const showBaseChocoGlaze = topping === 'rainbow-sprinkles';
  if (showBaseChocoGlaze) {
    drawDonutGlazeLayer(ctx, '#4a2113', '#7c3f26', false);
  }

  // Center donut hole (shows soft bakery background color through it)
  ctx.fillStyle = '#faf7f2';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -34, 17, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Applied Topping!
  if (topping) {
    ctx.save();
    ctx.translate(0, bounceY);
    ctx.scale(sx, sy);

    if (topping === 'pink-glaze') {
      drawDonutGlazeLayer(ctx, '#ec4899', '#f9a8d4', true);
      // Re-punch center hole neatly
      ctx.fillStyle = '#faf7f2';
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -34, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (topping === 'choco-glaze') {
      drawDonutGlazeLayer(ctx, '#3b1d11', '#6b3a24', true);
      ctx.fillStyle = '#faf7f2';
      ctx.strokeStyle = '#291208';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -34, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (topping === 'rainbow-sprinkles') {
      drawDonutSprinkles(ctx);
    }

    ctx.restore();
  }
}

function drawDonutGlazeLayer(
  ctx: CanvasRenderingContext2D,
  baseColor: string,
  highlightColor: string,
  withMiniSprinkles: boolean
) {
  // Glossy scalloped glaze covering upper donut surface
  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.ellipse(0, -36, 48, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wavy glaze drips along front edge
  const drips = [
    { x: -34, y: -23, r: 8 },
    { x: -18, y: -17, r: 9 },
    { x: 0, y: -15, r: 8.5 },
    { x: 18, y: -18, r: 9 },
    { x: 34, y: -23, r: 7.5 },
  ];
  drips.forEach((d) => {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Glossy highlight arc
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(0, -39, 36, 15, 0, Math.PI * 1.12, Math.PI * 1.65);
  ctx.stroke();

  if (withMiniSprinkles) {
    drawDonutSprinkles(ctx);
  }
}

function drawDonutSprinkles(ctx: CanvasRenderingContext2D) {
  const sprinkles = [
    { x: -30, y: -42, a: 0.4, c: '#fbbf24' },
    { x: -18, y: -50, a: -0.5, c: '#38bdf8' },
    { x: -4, y: -52, a: 0.2, c: '#ffffff' },
    { x: 14, y: -50, a: 0.7, c: '#34d399' },
    { x: 28, y: -42, a: -0.3, c: '#f472b6' },
    { x: -33, y: -30, a: -0.6, c: '#a78bfa' },
    { x: 31, y: -29, a: 0.5, c: '#fbbf24' },
    { x: -16, y: -20, a: 0.3, c: '#ffffff' },
    { x: 15, y: -20, a: -0.4, c: '#38bdf8' },
    { x: 0, y: -18, a: 0.6, c: '#f43f5e' },
  ];
  sprinkles.forEach((s) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.a);
    ctx.fillStyle = s.c;
    ctx.beginPath();
    ctx.roundRect(-5, -2.1, 10, 4.2, 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawCupcake(
  ctx: CanvasRenderingContext2D,
  topping: ToppingVisual | null,
  bounceY: number,
  sx: number,
  sy: number,
  isHolidayTheme: boolean
) {
  // Shadow
  ctx.fillStyle = 'rgba(59, 32, 20, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, -1, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden baked sponge dome peeking out of liner
  const cakeGrad = ctx.createRadialGradient(-8, -50, 5, 0, -42, 42);
  cakeGrad.addColorStop(0, '#fde68a');
  cakeGrad.addColorStop(0.7, '#d97706');
  cakeGrad.addColorStop(1, '#92400e');
  ctx.fillStyle = cakeGrad;
  ctx.beginPath();
  ctx.ellipse(0, -38, 41, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Fluted pleated cupcake wrapper (pink/gold or holiday crimson/emerald)
  const linerGrad = ctx.createLinearGradient(-40, -38, 40, -38);
  if (isHolidayTheme) {
    linerGrad.addColorStop(0, '#9f1239');
    linerGrad.addColorStop(0.5, '#e11d48');
    linerGrad.addColorStop(1, '#881337');
  } else {
    linerGrad.addColorStop(0, '#db2777');
    linerGrad.addColorStop(0.5, '#f472b6');
    linerGrad.addColorStop(1, '#be185d');
  }
  ctx.fillStyle = linerGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -38);
  ctx.lineTo(40, -38);
  ctx.lineTo(30, -2);
  ctx.lineTo(-30, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isHolidayTheme ? '#881337' : '#9d174d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Vertical pleated ribs on cupcake liner
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10, -37);
    ctx.lineTo(i * 7.5, -3);
    ctx.stroke();
  }

  // If the order is specifically for the Cherry topping, draw pre-piped frosting waiting for the cherry!
  const needsPreFrosting = topping === 'crown-cherry' || topping === 'holly-berries';
  if (needsPreFrosting) {
    drawCupcakeFrostingSwirl(ctx, '#f9a8d4', '#ec4899');
  }

  // Applied topping!
  if (topping) {
    ctx.save();
    ctx.translate(0, bounceY);
    ctx.scale(sx, sy);

    if (topping === 'pink-frosting') {
      drawCupcakeFrostingSwirl(ctx, '#f9a8d4', '#ec4899');
      // Add celebratory star sparkles on swirl
      ctx.fillStyle = '#fef08a';
      [
        { x: -18, y: -56 },
        { x: 16, y: -62 },
        { x: 2, y: -74 },
      ].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (topping === 'crown-cherry') {
      // Glossy ruby cherry sitting right at peak of swirl!
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, -93);
      ctx.quadraticCurveTo(10, -108, 19, -104);
      ctx.stroke();

      const cherryGrad = ctx.createRadialGradient(-4, -93, 2, 0, -88, 13);
      cherryGrad.addColorStop(0, '#fda4af');
      cherryGrad.addColorStop(0.35, '#e11d48');
      cherryGrad.addColorStop(1, '#881337');
      ctx.fillStyle = cherryGrad;
      ctx.beginPath();
      ctx.arc(0, -88, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cherry glossy highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-4, -92, 3.2, 2, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (topping === 'holly-berries') {
      // Two evergreen holly leaves + 3 red sugar berries
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.ellipse(-12, -88, 11, 5.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(12, -88, 11, 5.5, 0.4, 0, Math.PI * 2);
      ctx.fill();

      [
        { x: -5, y: -86 },
        { x: 5, y: -86 },
        { x: 0, y: -92 },
      ].forEach((b) => {
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(b.x - 1.5, b.y - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }
}

function drawCupcakeFrostingSwirl(
  ctx: CanvasRenderingContext2D,
  lightColor: string,
  darkColor: string
) {
  const swirlGrad = ctx.createLinearGradient(-38, -82, 38, -36);
  swirlGrad.addColorStop(0, '#fff1f2');
  swirlGrad.addColorStop(0.4, lightColor);
  swirlGrad.addColorStop(1, darkColor);

  ctx.fillStyle = swirlGrad;
  ctx.strokeStyle = darkColor;
  ctx.lineWidth = 2;

  // Bottom tier of piped swirl
  ctx.beginPath();
  ctx.roundRect(-41, -56, 82, 20, 10);
  ctx.fill();
  ctx.stroke();

  // Middle tier of piped swirl
  ctx.beginPath();
  ctx.roundRect(-30, -71, 60, 18, 9);
  ctx.fill();
  ctx.stroke();

  // Top peak swirl
  ctx.beginPath();
  ctx.moveTo(-18, -70);
  ctx.quadraticCurveTo(-8, -90, 2, -88);
  ctx.quadraticCurveTo(16, -84, 18, -70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft sheen lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -48);
  ctx.quadraticCurveTo(-8, -52, 8, -48);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -63);
  ctx.quadraticCurveTo(0, -67, 10, -63);
  ctx.stroke();
}

function drawCookie(
  ctx: CanvasRenderingContext2D,
  topping: ToppingVisual | null,
  bounceY: number,
  sx: number,
  sy: number
) {
  // Shadow
  ctx.fillStyle = 'rgba(92, 44, 24, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, -2, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thick warm golden baked cookie base (3D side + top face)
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(0, -14, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  const cookieGrad = ctx.createRadialGradient(-12, -30, 6, 0, -22, 56);
  cookieGrad.addColorStop(0, '#fde68a');
  cookieGrad.addColorStop(0.65, '#d97706');
  cookieGrad.addColorStop(1, '#9a3412');
  ctx.fillStyle = cookieGrad;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -22, 52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle baked crumb dimples
  ctx.fillStyle = 'rgba(146, 64, 14, 0.22)';
  [
    { x: -24, y: -24, r: 3 },
    { x: 22, y: -26, r: 2.5 },
    { x: -4, y: -15, r: 2.8 },
    { x: 10, y: -32, r: 2.2 },
  ].forEach((d) => {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });

  if (topping) {
    ctx.save();
    ctx.translate(0, bounceY);
    ctx.scale(sx, sy);

    if (topping === 'choco-chips') {
      // Rich dark teardrop chocolate chips embedded across the cookie
      const chips = [
        { x: -28, y: -25 },
        { x: -10, y: -32 },
        { x: 12, y: -31 },
        { x: 29, y: -23 },
        { x: -16, y: -15 },
        { x: 4, y: -17 },
        { x: 21, y: -14 },
        { x: 0, y: -24 },
      ];
      chips.forEach((c) => {
        ctx.fillStyle = '#3b1d11';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 7);
        ctx.quadraticCurveTo(c.x + 7, c.y + 1, c.x + 5, c.y + 4);
        ctx.quadraticCurveTo(c.x, c.y + 6, c.x - 5, c.y + 4);
        ctx.quadraticCurveTo(c.x - 7, c.y + 1, c.x, c.y - 7);
        ctx.fill();

        // Shiny melty glint
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(c.x - 1.5, c.y - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (topping === 'vanilla-icing' || topping === 'rainbow-sprinkles') {
      // Glossy pastel sugar-cookie icing top
      ctx.fillStyle = '#fff5f7';
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -24, 43, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Colorful sugar dots & stars
      const dots = [
        { x: -22, y: -25, c: '#ec4899' },
        { x: -8, y: -31, c: '#f59e0b' },
        { x: 10, y: -30, c: '#38bdf8' },
        { x: 24, y: -24, c: '#10b981' },
        { x: -12, y: -18, c: '#a855f7' },
        { x: 12, y: -18, c: '#f43f5e' },
        { x: 0, y: -23, c: '#fbbf24' },
      ];
      dots.forEach((d) => {
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }
}

function drawCake(
  ctx: CanvasRenderingContext2D,
  topping: ToppingVisual | null,
  bounceY: number,
  sx: number,
  sy: number,
  timestamp: number,
  includeIcing = true,
  icingColor: 'vanilla' | 'chocolate' = 'vanilla'
) {
  // Shadow
  ctx.fillStyle = 'rgba(59, 32, 20, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, -1, 54, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bottom sponge layer
  const spongeGrad = ctx.createLinearGradient(-48, -54, 48, -54);
  spongeGrad.addColorStop(0, '#fcd34d');
  spongeGrad.addColorStop(0.5, '#fef3c7');
  spongeGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = spongeGrad;
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-48, -54, 96, 52, [10, 10, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Middle strawberry cream filling stripe
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(-47, -33, 94, 9);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(-47, -26, 94, 3);

  if (includeIcing) {
    // Smooth cream or chocolate top frosting cap
    const capFill = icingColor === 'chocolate' ? '#4a2113' : '#fff5f7';
    const capStroke = icingColor === 'chocolate' ? '#291208' : '#f472b6';
    ctx.fillStyle = capFill;
    ctx.strokeStyle = capStroke;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -54, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scalloped cream drips around rim
    ctx.fillStyle = capFill;
    [-36, -22, -8, 6, 20, 34].forEach((dx, idx) => {
      const h = idx % 2 === 0 ? 11 : 7;
      ctx.beginPath();
      ctx.arc(dx, -50 + h * 0.4, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Bare baked golden sponge top oval waiting for icing!
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -54, 48, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (topping) {
    ctx.save();
    ctx.translate(0, bounceY);
    ctx.scale(sx, sy);

    if (topping === 'birthday-candles') {
      // Three festive striped birthday candles with flickering warm flames!
      const candles = [
        { x: -22, y: -57, color: '#ec4899', h: 28 },
        { x: 0, y: -60, color: '#38bdf8', h: 32 },
        { x: 22, y: -57, color: '#a855f7', h: 28 },
      ];
      candles.forEach((c, idx) => {
        ctx.fillStyle = c.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(c.x - 4.5, c.y - c.h, 9, c.h, 3);
        ctx.fill();
        ctx.stroke();

        // Diagonal stripe
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(c.x - 4, c.y - c.h + 8);
        ctx.lineTo(c.x + 4, c.y - c.h + 13);
        ctx.moveTo(c.x - 4, c.y - c.h + 18);
        ctx.lineTo(c.x + 4, c.y - c.h + 23);
        ctx.stroke();

        // Flickering candle flame
        const flicker = Math.sin(timestamp * 0.015 + idx * 1.7) * 1.6;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.beginPath();
        ctx.arc(c.x + flicker * 0.3, c.y - c.h - 9, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - c.h - 17);
        ctx.quadraticCurveTo(c.x + 6 + flicker * 0.4, c.y - c.h - 6, c.x, c.y - c.h - 2);
        ctx.quadraticCurveTo(c.x - 6 + flicker * 0.4, c.y - c.h - 6, c.x, c.y - c.h - 17);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(c.x, c.y - c.h - 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (topping === 'fresh-strawberries') {
      // Three plump ruby strawberries with green crowns arranged across top
      const berries = [
        { x: -24, y: -58 },
        { x: 0, y: -62 },
        { x: 24, y: -58 },
      ];
      berries.forEach((b) => {
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - 16);
        ctx.quadraticCurveTo(b.x + 12, b.y - 10, b.x + 8, b.y + 2);
        ctx.quadraticCurveTo(b.x, b.y + 6, b.x - 8, b.y + 2);
        ctx.quadraticCurveTo(b.x - 12, b.y - 10, b.x, b.y - 16);
        ctx.fill();
        ctx.stroke();

        // Tiny gold seeds
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(b.x - 3, b.y - 6, 2, 2);
        ctx.fillRect(b.x + 2, b.y - 4, 2, 2);
        ctx.fillRect(b.x - 1, b.y - 1, 2, 2);

        // Green leaf crown
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.ellipse(b.x - 4, b.y - 15, 5, 2.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(b.x + 4, b.y - 15, 5, 2.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (topping === 'choco-ganache') {
      // Rich dripping chocolate ganache glaze on cake top
      ctx.fillStyle = '#3b1d11';
      ctx.beginPath();
      ctx.ellipse(0, -55, 49, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      [-36, -20, -4, 12, 28, 40].forEach((dx, idx) => {
        const dripLen = idx % 2 === 0 ? 18 : 11;
        ctx.beginPath();
        ctx.roundRect(dx - 4.5, -52, 9, dripLen, 4.5);
        ctx.fill();
      });

      // Gold chocolate curls
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      [-18, 0, 18].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, -57, 5, 0, Math.PI * 1.4);
        ctx.stroke();
      });
    }

    ctx.restore();
  }
}

/**
 * Draw the 3-Combo Layered Build Station directly on the cake stand!
 * Stages:
 * 0 = Waiting for Base Treat (dotted silhouette guide: Cake / Cupcake / Donut / Cookie)
 * 1 = Base Treat landed on stand (bare baked cake/cupcake/donut/cookie, waiting for Icing!)
 * 2 = Icing / Frosting / Glaze applied on top (waiting for Decorations!)
 * 3 = Decorations landed — Complete 3-Combo Masterpiece with celebratory glow!
 */
export function drawComboBuildStation(
  ctx: CanvasRenderingContext2D,
  stage: number,
  treatKind: TreatKind,
  finalTopping: ToppingVisual,
  landingProgress: number,
  isHolidayTheme: boolean,
  timestamp: number,
  scale = 1.04
) {
  // Stage 0: Dotted invitation silhouette waiting for Step 1 (Base Treat)
  if (stage === 0) {
    ctx.save();
    ctx.translate(0, -8);
    ctx.strokeStyle = isHolidayTheme ? 'rgba(13, 74, 54, 0.4)' : 'rgba(219, 39, 119, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);

    if (treatKind === 'cake') {
      ctx.beginPath();
      ctx.roundRect(-46, -54, 92, 50, 10);
      ctx.stroke();
    } else if (treatKind === 'cupcake') {
      ctx.beginPath();
      ctx.moveTo(-36, -38);
      ctx.lineTo(36, -38);
      ctx.lineTo(26, -2);
      ctx.lineTo(-26, -2);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, -26, 48, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const baseLabel =
      treatKind === 'cake'
        ? 'Catch 🍰 Cake!'
        : treatKind === 'cupcake'
        ? 'Catch 🧁 Cupcake!'
        : treatKind === 'donut'
        ? 'Catch 🍩 Donut!'
        : 'Catch 🍪 Cookie!';
    ctx.fillStyle = isHolidayTheme ? 'rgba(13, 74, 54, 0.68)' : 'rgba(157, 23, 77, 0.68)';
    ctx.font = '800 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(baseLabel, 0, -24);
    ctx.restore();
    return;
  }

  // Stage 3+: Complete 3-Combo Masterpiece with shimmering golden halo!
  if (stage >= 3) {
    ctx.save();
    const glowPulse = 0.28 + Math.sin(timestamp * 0.012) * 0.1;
    const haloGrad = ctx.createRadialGradient(0, -52, 10, 0, -52, 82);
    haloGrad.addColorStop(0, `rgba(251, 191, 36, ${glowPulse.toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(0, -52, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRealDessertOnPlatform(
      ctx,
      treatKind,
      finalTopping,
      landingProgress,
      isHolidayTheme,
      timestamp,
      scale
    );
    return;
  }

  ctx.save();
  ctx.translate(0, -8);
  ctx.scale(scale, scale);

  const bounceY =
    landingProgress < 1
      ? -Math.sin(landingProgress * Math.PI) * 16 * (1 - landingProgress)
      : 0;
  const sx =
    landingProgress < 1
      ? 1 + Math.sin(landingProgress * Math.PI) * 0.14 * (1 - landingProgress)
      : 1;
  const sy =
    landingProgress < 1
      ? 1 - Math.sin(landingProgress * Math.PI) * 0.12 * (1 - landingProgress)
      : 1;

  if (stage === 1) {
    // Stage 1: Base Treat Only (bare, waiting for Icing / Frosting / Glaze!)
    ctx.translate(0, bounceY);
    ctx.scale(sx, sy);
    if (treatKind === 'cake') {
      drawCake(ctx, null, 0, 1, 1, timestamp, false);
    } else if (treatKind === 'cupcake') {
      drawCupcake(ctx, null, 0, 1, 1, isHolidayTheme);
    } else if (treatKind === 'donut') {
      drawDonut(ctx, null, 0, 1, 1);
    } else {
      drawCookie(ctx, null, 0, 1, 1);
    }
  } else if (stage === 2) {
    // Stage 2: Base Treat + Fresh Icing / Frosting / Glaze Layer (waiting for Decorations!)
    if (treatKind === 'cake') {
      const icingStyle = finalTopping === 'choco-ganache' ? 'chocolate' : 'vanilla';
      drawCake(ctx, null, 0, 1, 1, timestamp, true, icingStyle);
    } else if (treatKind === 'cupcake') {
      drawCupcake(ctx, 'pink-frosting', bounceY, sx, sy, isHolidayTheme);
    } else if (treatKind === 'donut') {
      const glazeVisual: ToppingVisual =
        finalTopping === 'choco-glaze' ? 'choco-glaze' : 'pink-glaze';
      drawDonut(ctx, glazeVisual, bounceY, sx, sy);
    } else {
      drawCookie(ctx, 'vanilla-icing', bounceY, sx, sy);
    }
  }

  ctx.restore();
}

/**
 * Draw an expanding golden shockwave ring around the cake stand when a 3-Combo Surprise triggers!
 */
export function drawComboShockwaveRing(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  progress: number
) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  const radius = 38 + progress * 170;
  const alpha = Math.max(0, (1 - progress) * 0.85);
  ctx.strokeStyle = `rgba(245, 158, 11, ${alpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(1.5, (1 - progress) * 10);
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  const innerRadius = 24 + progress * 125;
  ctx.strokeStyle = `rgba(236, 72, 153, ${(alpha * 0.7).toFixed(3)})`;
  ctx.lineWidth = Math.max(1, (1 - progress) * 5);
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw the Hard Mode Scratch-Baking Station directly on the cake stand!
 * Stages:
 * 0 = Waiting for Mixing Bowl (shows dotted guide outline)
 * 1 = Mixing Bowl on tray
 * 2 = Flour added into bowl
 * 3 = Water poured into bowl
 * 4 = Wooden Spoon placed in bowl
 * 5 = Mixed! Swirling creamy batter inside bowl (ready to Put in Pan / Shape on Tray!)
 * 6 = Prep Pan / Tray! Raw batter poured into baking pan/cupcake tin/cookie sheet, or shaped donut dough on tray!
 * 7 = Baked in Oven (cupcake/cake/cookie) or Fried Golden (donut)! Warm bare treat with gentle rising steam wisps!
 * 8 = Completed real finished dessert with signature topping
 */
export function drawHardModeScratchStation(
  ctx: CanvasRenderingContext2D,
  stage: number,
  treatKind: TreatKind,
  finalTopping: ToppingVisual,
  landingProgress: number,
  isHolidayTheme: boolean,
  timestamp: number
) {
  // Stage 8+: Show the finished real dessert with its signature topping!
  if (stage >= 8) {
    drawRealDessertOnPlatform(
      ctx,
      treatKind,
      finalTopping,
      landingProgress,
      isHolidayTheme,
      timestamp,
      1.05
    );
    return;
  }

  // Stage 7: Freshly Baked in Oven (Cupcake/Cake/Cookie) or Fried Golden (Donut) — warm bare treat ready for topping!
  if (stage === 7) {
    // Subtle warm oven/fryer golden halo behind the freshly cooked treat
    ctx.save();
    const warmGlow = ctx.createRadialGradient(0, -42, 8, 0, -42, 74);
    warmGlow.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
    warmGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = warmGlow;
    ctx.beginPath();
    ctx.arc(0, -42, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRealDessertOnPlatform(
      ctx,
      treatKind,
      null,
      landingProgress,
      isHolidayTheme,
      timestamp,
      1.05
    );

    // Gentle rising warm steam wisps so kids see it just came out of the oven/fryer!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    const steamTopY = treatKind === 'cake' ? -104 : treatKind === 'cupcake' ? -92 : -68;
    [-22, 0, 22].forEach((offsetX, idx) => {
      const phase = (timestamp * 0.0022 + idx * 0.37) % 1;
      const alpha = Math.sin(phase * Math.PI) * 0.65;
      const rise = phase * 22;
      const sway = Math.sin(timestamp * 0.005 + idx * 1.9) * 5;
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(offsetX, steamTopY - rise);
      ctx.quadraticCurveTo(
        offsetX + sway,
        steamTopY - rise - 10,
        offsetX - sway * 0.6,
        steamTopY - rise - 20
      );
      ctx.stroke();
    });
    ctx.restore();
    return;
  }

  // Stage 6: Prep in Pan / Baking Sheet / Donut Tray — raw batter or shaped dough ready for the Oven or Fryer!
  if (stage === 6) {
    ctx.save();
    const panBounce =
      landingProgress < 1 ? Math.sin(landingProgress * Math.PI) * 7 * (1 - landingProgress) : 0;
    ctx.translate(0, -8 - panBounce * 0.4);

    if (treatKind === 'cake') {
      // Round metallic cake baking pan filled with smooth creamy cake batter
      const panGrad = ctx.createLinearGradient(-56, -40, 56, -4);
      panGrad.addColorStop(0, '#94a3b8');
      panGrad.addColorStop(0.4, '#e2e8f0');
      panGrad.addColorStop(0.85, '#64748b');
      panGrad.addColorStop(1, '#475569');

      // Pan body
      ctx.fillStyle = panGrad;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-54, -40);
      ctx.lineTo(-50, -6);
      ctx.quadraticCurveTo(0, 2, 50, -6);
      ctx.lineTo(54, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pan top rim + raw creamy batter inside
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -40, 54, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Batter sheen swirl
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, -40, 34, 6.5, 0, 0.2, 2.6);
      ctx.stroke();

      // Side pan handles
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-56, -34, 8, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(56, -34, 8, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    } else if (treatKind === 'cupcake') {
      // Metallic cupcake baking tin with pleated paper liner & raw cupcake batter
      const tinGrad = ctx.createLinearGradient(-56, -38, 56, -4);
      tinGrad.addColorStop(0, '#94a3b8');
      tinGrad.addColorStop(0.5, '#f1f5f9');
      tinGrad.addColorStop(1, '#64748b');

      // Cupcake pan flat top deck
      ctx.fillStyle = tinGrad;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-58, -38, 116, 12, 5);
      ctx.fill();
      ctx.stroke();

      // Cupcake well beneath deck
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-36, -26);
      ctx.lineTo(-28, -4);
      ctx.quadraticCurveTo(0, 2, 28, -4);
      ctx.lineTo(36, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pink cupcake liner rim + smooth raw batter mound
      ctx.fillStyle = isHolidayTheme ? '#fca5a5' : '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(0, -34, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isHolidayTheme ? '#991b1b' : '#be185d';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#fce7f3';
      ctx.beginPath();
      ctx.ellipse(0, -35, 29, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cookie Baking Sheet OR Donut Parchment Prep Tray!
      // Flat metallic baking tray
      const sheetGrad = ctx.createLinearGradient(-64, -14, 64, -2);
      sheetGrad.addColorStop(0, '#64748b');
      sheetGrad.addColorStop(0.5, '#cbd5e1');
      sheetGrad.addColorStop(1, '#475569');
      ctx.fillStyle = sheetGrad;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-64, -14, 128, 12, 4);
      ctx.fill();
      ctx.stroke();

      // Warm parchment sheet on top
      ctx.fillStyle = '#fef9ef';
      ctx.strokeStyle = '#e7d7bf';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-56, -18, 112, 7, 2);
      ctx.fill();
      ctx.stroke();

      if (treatKind === 'cookie') {
        // 3 plump raw cookie dough scoops sitting on the baking sheet
        [-30, 0, 30].forEach((dx, i) => {
          const dy = i === 1 ? -22 : -20;
          ctx.fillStyle = '#f3d1a4';
          ctx.strokeStyle = '#b47b43';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(dx, dy, i === 1 ? 15 : 12, Math.PI, 0);
          ctx.quadraticCurveTo(dx, dy + 4, dx - (i === 1 ? 15 : 12), dy);
          ctx.fill();
          ctx.stroke();
        });
      } else {
        // Donut: Pale cream raw ring-shaped donut dough resting on parchment tray ready to fry!
        ctx.fillStyle = '#fef0d5';
        ctx.strokeStyle = '#cfa26a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -28, 38, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Donut center hole punched out
        ctx.fillStyle = '#fef9ef';
        ctx.strokeStyle = '#cfa26a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, -28, 13, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(0, -8);

  // Stage 0: Dotted Mixing Bowl outline guide so player knows to grab the Bowl first!
  if (stage === 0) {
    ctx.save();
    ctx.strokeStyle = isHolidayTheme ? 'rgba(13, 74, 54, 0.35)' : 'rgba(219, 39, 119, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(-46, -42);
    ctx.quadraticCurveTo(-44, -2, 0, -2);
    ctx.quadraticCurveTo(44, -2, 46, -42);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = isHolidayTheme ? 'rgba(13, 74, 54, 0.55)' : 'rgba(157, 23, 77, 0.55)';
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Catch 🥣 Bowl!', 0, -20);
    ctx.restore();
    ctx.restore();
    return;
  }

  // Gentle settle bounce when a new step lands
  const stepBounce =
    landingProgress < 1 ? Math.sin(landingProgress * Math.PI) * 6 * (1 - landingProgress) : 0;

  // Back rim of ceramic mixing bowl
  ctx.fillStyle = '#f1f5f9';
  ctx.strokeStyle = isHolidayTheme ? '#0d4a36' : '#be185d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -44, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- Bowl Contents (Stages 2..5) ---
  if (stage === 2) {
    // Stage 2: Sifted White Flour Mound!
    const flourGrad = ctx.createRadialGradient(-6, -54, 4, 0, -44, 38);
    flourGrad.addColorStop(0, '#ffffff');
    flourGrad.addColorStop(1, '#f5f0e6');
    ctx.fillStyle = flourGrad;
    ctx.strokeStyle = '#e7e5e4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-36, -42);
    ctx.quadraticCurveTo(-18, -68 - stepBounce, 0, -66 - stepBounce);
    ctx.quadraticCurveTo(18, -68 - stepBounce, 36, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (stage === 3 || stage === 4) {
    // Stage 3 & 4: Flour + Sparkling Water Splash!
    ctx.fillStyle = '#faf5eb';
    ctx.beginPath();
    ctx.moveTo(-36, -42);
    ctx.quadraticCurveTo(0, -64, 36, -42);
    ctx.closePath();
    ctx.fill();

    // Translucent water shimmer pool on top
    const waterGrad = ctx.createLinearGradient(-34, -52, 34, -38);
    waterGrad.addColorStop(0, 'rgba(56, 189, 248, 0.72)');
    waterGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.85)');
    waterGrad.addColorStop(1, 'rgba(14, 165, 233, 0.72)');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.ellipse(0, -45, 39, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated water ripple ring
    const ripple = 14 + ((timestamp * 0.025) % 18);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -45, ripple, ripple * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (stage === 5) {
    // Stage 5: Smooth Whipped Creamy Batter Swirling!
    const batterColor =
      treatKind === 'cookie' ? '#f3cfa0' : treatKind === 'cupcake' ? '#fbcfe8' : '#fef08a';
    const swirlColor =
      treatKind === 'cookie' ? '#d99b52' : treatKind === 'cupcake' ? '#ec4899' : '#f59e0b';

    ctx.fillStyle = batterColor;
    ctx.beginPath();
    ctx.ellipse(0, -44, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dynamic swirling spiral ribbon inside the batter
    ctx.save();
    ctx.translate(0, -44);
    ctx.strokeStyle = swirlColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    const angle = timestamp * 0.008;
    for (let s = 0; s < 3; s++) {
      const a0 = angle + (s * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 6.5, 0, a0, a0 + 1.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- Wooden Spoon (Stages 4 & 5) ---
  if (stage === 4 || stage === 5) {
    ctx.save();
    const stirOffsetX = stage === 5 ? Math.cos(timestamp * 0.012) * 14 : 16;
    const stirTilt = stage === 5 ? Math.sin(timestamp * 0.012) * 0.28 + 0.35 : 0.45;
    ctx.translate(stirOffsetX, -48 - stepBounce * 0.5);
    ctx.rotate(stirTilt);

    // Wooden spoon handle sticking out of bowl
    const woodGrad = ctx.createLinearGradient(-5, -46, 5, 10);
    woodGrad.addColorStop(0, '#d97706');
    woodGrad.addColorStop(0.5, '#b45309');
    woodGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-4.5, -44, 9, 50, 4.5);
    ctx.fill();
    ctx.stroke();

    // Spoon highlight line
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-1.5, -39);
    ctx.lineTo(-1.5, -8);
    ctx.stroke();
    ctx.restore();
  }

  // --- Front Body of Ceramic Mixing Bowl (drawn OVER contents so everything sits INSIDE the bowl!) ---
  const bowlGrad = ctx.createLinearGradient(-48, -42, 48, -2);
  if (isHolidayTheme) {
    bowlGrad.addColorStop(0, '#ecfdf5');
    bowlGrad.addColorStop(0.45, '#d1fae5');
    bowlGrad.addColorStop(1, '#6ee7b7');
  } else {
    bowlGrad.addColorStop(0, '#fff5f7');
    bowlGrad.addColorStop(0.45, '#fce7f3');
    bowlGrad.addColorStop(1, '#f9a8d4');
  }

  ctx.fillStyle = bowlGrad;
  ctx.strokeStyle = isHolidayTheme ? '#0d4a36' : '#be185d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-48, -44);
  ctx.bezierCurveTo(-48, -10, -28, -2, 0, -2);
  ctx.bezierCurveTo(28, -2, 48, -10, 48, -44);
  ctx.quadraticCurveTo(0, -34, -48, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bakery stripe accent across bowl front
  ctx.strokeStyle = isHolidayTheme ? '#b91c1c' : '#db2777';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-41, -26);
  ctx.quadraticCurveTo(0, -17, 41, -26);
  ctx.stroke();

  // Glossy ceramic reflection
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -34);
  ctx.quadraticCurveTo(-30, -18, -18, -12);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a falling ingredient, topping, hazard, or bonus token cleanly on canvas
 * with a cohesive, instant-read semantic hue system:
 * - BRIGHT PULSING GREEN (+ ✓): Exact Next Grab! (Grab it!)
 * - WARM SHIMMERING GOLD (+ ★): Bonus Star / Mystery Crate! (Good to grab!)
 * - FLASHY PULSING RED (+ ✕): Hazard! (DO NOT grab — costs a heart!)
 * - MUTED NEUTRAL STONE (dimmed): Wrong step / not needed right now (skip!)
 */
export function drawFallingToken(
  ctx: CanvasRenderingContext2D,
  item: RenderFallingItem,
  isTargetItem: boolean,
  isJumbo: boolean,
  timestamp: number
) {
  const isBonus = Boolean(item.isGolden || item.isMystery);
  const isHazard = Boolean(item.isHazard);
  const isDecoy = !isTargetItem && !isBonus && !isHazard;

  // 1. OUTER SEMANTIC HALO / PULSE RING (unrotated for rock-steady clarity)
  if (isTargetItem) {
    // BRIGHT PULSING EMERALD GREEN — "GRAB THIS NOW!"
    const pulse = 1 + Math.sin(timestamp * 0.01) * 0.13;
    const glowAlpha = 0.28 + Math.sin(timestamp * 0.01) * 0.12;
    ctx.save();
    ctx.translate(item.x, item.y);

    ctx.fillStyle = `rgba(16, 185, 129, ${glowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius * pulse + 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, item.radius * pulse + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (isHazard) {
    // FLASHY PULSING RED — "DO NOT GRAB!"
    const flashWave = 0.5 + 0.5 * Math.sin(timestamp * 0.02); // Fast unmistakable warning strobe
    const pulseRadius = item.radius + 10 + flashWave * 10;
    ctx.save();
    ctx.translate(item.x, item.y);

    // Outer flashing scarlet aura
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.22 + flashWave * 0.34).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, pulseRadius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Bold flashing red outer warning ring
    ctx.strokeStyle = flashWave > 0.5 ? '#ef4444' : '#b91c1c';
    ctx.lineWidth = 3.5 + flashWave * 2;
    ctx.beginPath();
    ctx.arc(0, 0, pulseRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (isBonus) {
    // WARM SHIMMERING GOLD — "GOOD BONUS TO GRAB!"
    const shimmer = 1 + Math.sin(timestamp * 0.008) * 0.09;
    ctx.save();
    ctx.translate(item.x, item.y);

    ctx.fillStyle = 'rgba(245, 158, 11, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, item.radius * shimmer + 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius * shimmer + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. MEDALLION BODY & ICON
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);

  // Drop shadow (softer for muted decoys)
  ctx.fillStyle = isDecoy ? 'rgba(0, 0, 0, 0.06)' : 'rgba(0, 0, 0, 0.14)';
  ctx.beginPath();
  ctx.arc(2, 6, item.radius, 0, Math.PI * 2);
  ctx.fill();

  // Cohesive Medallion Fill & Border Hue
  const hazardFlash = isHazard ? 0.5 + 0.5 * Math.sin(timestamp * 0.02) : 0;
  if (isTargetItem) {
    ctx.fillStyle = '#ecfdf5';
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 5.5;
  } else if (isHazard) {
    ctx.fillStyle = hazardFlash > 0.5 ? '#fecaca' : '#fee2e2';
    ctx.strokeStyle = hazardFlash > 0.5 ? '#dc2626' : '#ef4444';
    ctx.lineWidth = 5.5;
  } else if (isBonus) {
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4.5;
  } else {
    // Calm muted stone neutral so wrong-step decoys never distract from Green / Gold / Red!
    ctx.fillStyle = 'rgba(245, 245, 244, 0.90)';
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 2.5;
  }

  ctx.beginPath();
  ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle red warning tint overlay inside hazard medallion on strobe peak
  if (isHazard) {
    ctx.fillStyle = `rgba(220, 38, 38, ${(0.08 + hazardFlash * 0.14).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius - 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soften icon contrast slightly on non-target decoys so Green / Gold / Red pop instantaneously!
  if (isDecoy) {
    ctx.globalAlpha = 0.65;
  }

  // Extra-large, bold, easy-to-see icon (custom Retro Oven & Baking Pan art for scratch steps!)
  if (item.stepType === 'scratch-bake') {
    // Bespoke Retro Bakery Oven graphic — instantly recognizable!
    const s = item.radius * 0.62;
    // Oven outer body
    const bodyGrad = ctx.createLinearGradient(-s, -s, s, s);
    bodyGrad.addColorStop(0, '#fb7185');
    bodyGrad.addColorStop(1, '#e11d48');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-s, -s * 0.92, s * 2, s * 1.84, 9);
    ctx.fill();
    ctx.stroke();

    // Control panel bar across top
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.roundRect(-s + 3, -s * 0.86, s * 2 - 6, s * 0.44, 5);
    ctx.fill();

    // 3 little oven temperature dials
    [-s * 0.48, 0, s * 0.48].forEach((kx) => {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(kx, -s * 0.64, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
    });

    // Chrome door handle
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-s * 0.66, -s * 0.34, s * 1.32, s * 0.14, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing warm oven window
    const glowGrad = ctx.createRadialGradient(0, s * 0.24, 2, 0, s * 0.24, s * 0.72);
    glowGrad.addColorStop(0, '#fef08a');
    glowGrad.addColorStop(0.55, '#fb923c');
    glowGrad.addColorStop(1, '#ea580c');
    ctx.fillStyle = glowGrad;
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-s * 0.7, -s * 0.12, s * 1.4, s * 0.82, 5);
    ctx.fill();
    ctx.stroke();

    // Baking rack line + rising warmth inside window
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.58, s * 0.44);
    ctx.lineTo(s * 0.58, s * 0.44);
    ctx.stroke();

    // Little golden cake dome baking on the rack!
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, s * 0.42, s * 0.26, Math.PI, 0);
    ctx.fill();
  } else if (item.stepType === 'scratch-pan') {
    // Bespoke Glossy Metallic Baking Pan with handles & creamy batter!
    const s = item.radius * 0.68;

    // Left & right pan handles
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-s * 0.86, 0, s * 0.22, Math.PI * 0.45, Math.PI * 1.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.86, 0, s * 0.22, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();

    // Pan metallic body
    const panGrad = ctx.createLinearGradient(-s, -s * 0.3, s, s * 0.6);
    panGrad.addColorStop(0, '#cbd5e1');
    panGrad.addColorStop(0.5, '#f8fafc');
    panGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = panGrad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-s * 0.82, -s * 0.14);
    ctx.lineTo(-s * 0.72, s * 0.48);
    ctx.quadraticCurveTo(0, s * 0.68, s * 0.72, s * 0.48);
    ctx.lineTo(s * 0.82, -s * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pan top oval with creamy golden batter inside
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.14, s * 0.82, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Creamy batter sheen highlight
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.14, s * 0.5, s * 0.13, 0, 0.3, 2.5);
    ctx.stroke();
  } else {
    const emojiFontSize = isJumbo ? 62 : 48;
    ctx.font = `${emojiFontSize}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.emoji, 0, 3);
  }

  ctx.restore();

  // 3. CRISP CORNER ACTION BADGE (unrotated, always upright — ✓ Green / ★ Gold / ✕ Red!)
  if (isTargetItem || isHazard || isBonus) {
    const badgeX = item.x + item.radius * 0.72;
    const badgeY = item.y - item.radius * 0.72;
    const badgeR = isJumbo ? 14 : 12;

    ctx.save();
    ctx.fillStyle = isTargetItem ? '#10b981' : isHazard ? '#dc2626' : '#f59e0b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isTargetItem) {
      // Crisp white checkmark ✓
      ctx.beginPath();
      ctx.moveTo(badgeX - badgeR * 0.42, badgeY + 0.5);
      ctx.lineTo(badgeX - badgeR * 0.1, badgeY + badgeR * 0.36);
      ctx.lineTo(badgeX + badgeR * 0.44, badgeY - badgeR * 0.34);
      ctx.stroke();
    } else if (isHazard) {
      // Crisp white X warning symbol ✕
      const d = badgeR * 0.38;
      ctx.beginPath();
      ctx.moveTo(badgeX - d, badgeY - d);
      ctx.lineTo(badgeX + d, badgeY + d);
      ctx.moveTo(badgeX + d, badgeY - d);
      ctx.lineTo(badgeX - d, badgeY + d);
      ctx.stroke();
    } else {
      // Crisp white mini star ★ for bonus
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(badgeR * 1.15)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', badgeX, badgeY + 1);
    }

    ctx.restore();
  }
}
