import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Undo2,
  Trash2,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  Star,
  Download,
  Check,
  Gift,
  Palette,
  ChevronDown,
  X,
} from 'lucide-react';
import {
  PASTRY_TEMPLATES,
  BLANK_CANVAS_TEMPLATE,
  ICING_COLORS,
  PASTRY_STAMPS,
  STUDIO_UNLOCKS,
  PastryTemplate,
  PastryTemplateId,
  StudioUnlockItem,
  getArtistRank,
  drawOptionalCakeCandle,
} from './pastryTemplates';
import {
  PaintingStudioState,
  PaintedTreatEntry,
  loadPaintingStudioState,
  savePaintingStudioState,
} from './paintStorage';
import { PaintToolPreview } from './PaintToolPreview';

interface PaintingPastriesViewProps {
  accountId: string;
  bakerName: string;
  bakerAvatar?: string;
}

type PaintTool = 'brush' | 'rainbow' | 'galaxy' | 'sprinkles' | 'glitter' | 'fill' | 'stamp' | 'eraser';

const CANVAS_W = 760;
const CANVAS_H = 560;

const BRUSH_SIZES = [
  { id: 'sm', label: 'Small', radius: 10, dotPx: 10 },
  { id: 'md', label: 'Medium', radius: 22, dotPx: 18 },
  { id: 'lg', label: 'Jumbo', radius: 38, dotPx: 26 },
] as const;

const CONFETTI_PIECES = [
  { left: '12%', color: '#ff4785', delay: '0ms' },
  { left: '24%', color: '#38bdf8', delay: '60ms' },
  { left: '38%', color: '#facc15', delay: '120ms' },
  { left: '52%', color: '#22c55e', delay: '40ms' },
  { left: '66%', color: '#a855f7', delay: '100ms' },
  { left: '78%', color: '#fb923c', delay: '160ms' },
  { left: '88%', color: '#ec4899', delay: '80ms' },
];

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

export const PaintingPastriesView: React.FC<PaintingPastriesViewProps> = ({
  accountId,
  bakerName,
  bakerAvatar = '👑',
}) => {
  const [studioState, setStudioState] = useState<PaintingStudioState>(() =>
    loadPaintingStudioState(accountId)
  );
  const [studioMode, setStudioMode] = useState<'pastry' | 'freehand'>('pastry');
  const [selectedPastryId, setSelectedPastryId] = useState<PastryTemplateId>('donut');
  const [practiceGuideId, setPracticeGuideId] = useState<PastryTemplateId | 'none'>('none');
  const [tool, setTool] = useState<PaintTool>('brush');
  const [selectedColor, setSelectedColor] = useState<string>(ICING_COLORS[0].hex);
  const [selectedStamp, setSelectedStamp] = useState<string>(PASTRY_STAMPS[0].emoji);
  const [brushSizeIdx, setBrushSizeIdx] = useState<number>(1);
  const [keepInsideLines, setKeepInsideLines] = useState<boolean>(true);
  const [showCakeCandle, setShowCakeCandle] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [undoCount, setUndoCount] = useState<number>(0);
  const [showVipChest, setShowVipChest] = useState<boolean>(false);
  const [treatTitle, setTreatTitle] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [showFreshMenu, setShowFreshMenu] = useState<boolean>(false);
  const [celebrateBanner, setCelebrateBanner] = useState<{
    title: string;
    starsEarned: number;
    key: number;
  } | null>(null);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);

  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundaryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const rainbowHueRef = useRef<number>(330);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const treatNameInputRef = useRef<HTMLInputElement | null>(null);
  const freshMenuRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate: PastryTemplate =
    studioMode === 'freehand'
      ? BLANK_CANVAS_TEMPLATE
      : PASTRY_TEMPLATES.find((p) => p.id === selectedPastryId) || PASTRY_TEMPLATES[0];

  const isClipActive = studioMode === 'pastry' && keepInsideLines;

  const hasGalaxyBrush = studioState.unlockedIds.includes('galaxy-brush');
  const hasRoyalStickers = studioState.unlockedIds.includes('royal-stickers');
  const hasNeonIcing = studioState.unlockedIds.includes('neon-icing');
  const rank = getArtistRank(studioState.stars);

  // Sync storage when baker switches
  useEffect(() => {
    setStudioState(loadPaintingStudioState(accountId));
  }, [accountId]);

  useEffect(() => {
    savePaintingStudioState(accountId, studioState);
  }, [accountId, studioState]);

  // Web Audio API toy-box sound effects
  const playToySound = useCallback(
    (kind: 'pop' | 'fill' | 'sparkle' | 'undo' | 'finish' | 'unlock' | 'select') => {
      if (isMuted || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const now = ctx.currentTime;

        if (kind === 'pop') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (kind === 'fill') {
          [380, 560].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            const t = now + idx * 0.05;
            osc.frequency.setValueAtTime(freq, t);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.12);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.14);
          });
        } else if (kind === 'sparkle') {
          const freqs = [880, 1174, 1567];
          const freq = freqs[Math.floor(Math.random() * freqs.length)];
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.11);
        } else if (kind === 'undo' || kind === 'select') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(kind === 'undo' ? 460 : 540, now);
          osc.frequency.exponentialRampToValueAtTime(kind === 'undo' ? 300 : 720, now + 0.08);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (kind === 'finish' || kind === 'unlock') {
          const notes =
            kind === 'finish'
              ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
              : [587.33, 739.99, 880, 1174.66];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            const t = now + idx * 0.075;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
          });
        }
      } catch {
        // Ignore optional audio errors
      }
    },
    [isMuted]
  );

  // Initialize offscreen paint layer and boundary mask layer
  useEffect(() => {
    if (!paintCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = CANVAS_W;
      c.height = CANVAS_H;
      paintCanvasRef.current = c;
    }
    if (!boundaryCanvasRef.current) {
      const b = document.createElement('canvas');
      b.width = CANVAS_W;
      b.height = CANVAS_H;
      boundaryCanvasRef.current = b;
    }
  }, []);

  // Composite display canvas = Baked Base -> Optional Practice Guide -> User Paint Layer -> Crisp Outline
  const redrawDisplay = useCallback(() => {
    const display = displayCanvasRef.current;
    const paint = paintCanvasRef.current;
    if (!display || !paint) return;
    const ctx = display.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    activeTemplate.drawBase(ctx, CANVAS_W, CANVAS_H);

    if (studioMode === 'freehand' && practiceGuideId !== 'none') {
      const guide = PASTRY_TEMPLATES.find((p) => p.id === practiceGuideId);
      if (guide) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.setLineDash([8, 6]);
        guide.drawOutline(ctx, CANVAS_W, CANVAS_H);
        ctx.restore();
      }
    }

    ctx.drawImage(paint, 0, 0);
    activeTemplate.drawOutline(ctx, CANVAS_W, CANVAS_H);
    if (studioMode === 'pastry' && activeTemplate.id === 'cake' && showCakeCandle) {
      drawOptionalCakeCandle(ctx, CANVAS_W, CANVAS_H);
    }
  }, [activeTemplate, showCakeCandle, studioMode, practiceGuideId]);

  // Reset paint layer and rebuild boundary buffer ONLY when switching pastry template
  useEffect(() => {
    const paint = paintCanvasRef.current;
    const boundary = boundaryCanvasRef.current;
    if (paint) {
      const pCtx = paint.getContext('2d');
      pCtx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }
    if (boundary) {
      const bCtx = boundary.getContext('2d');
      if (bCtx) {
        bCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        activeTemplate.drawOutline(bCtx, CANVAS_W, CANVAS_H);
      }
    }
    undoStackRef.current = [];
    setUndoCount(0);
    setCelebrateBanner(null);
  }, [activeTemplate]);

  // Re-composite whenever template or optional topper changes without wiping paint
  useEffect(() => {
    redrawDisplay();
  }, [redrawDisplay]);

  const pushUndoSnapshot = useCallback(() => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;
    const snap = pCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const nextStack = [...undoStackRef.current, snap].slice(-20);
    undoStackRef.current = nextStack;
    setUndoCount(nextStack.length);
  }, []);

  const handleUndo = () => {
    const paint = paintCanvasRef.current;
    if (!paint || undoStackRef.current.length === 0) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;
    const prevSnap = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    setUndoCount(undoStackRef.current.length);
    pCtx.putImageData(prevSnap, 0, 0);
    playToySound('undo');
    redrawDisplay();
  };

  const handleClearCanvas = () => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;
    pushUndoSnapshot();
    pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    playToySound('undo');
    redrawDisplay();
    setShowFreshMenu(false);
  };

  const handleStartFreshPastry = (pastryId: PastryTemplateId) => {
    if (pastryId === 'freehand') {
      if (studioMode === 'freehand') {
        handleClearCanvas();
      } else {
        setStudioMode('freehand');
        playToySound('select');
        setShowFreshMenu(false);
      }
      return;
    }

    if (studioMode === 'pastry' && pastryId === selectedPastryId) {
      handleClearCanvas();
      return;
    }
    setStudioMode('pastry');
    setSelectedPastryId(pastryId);
    playToySound('select');
    setShowFreshMenu(false);
  };

  useEffect(() => {
    if (!showFreshMenu) return;
    const handleOutsideClick = (e: PointerEvent) => {
      if (freshMenuRef.current && !freshMenuRef.current.contains(e.target as Node)) {
        setShowFreshMenu(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFreshMenu(false);
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showFreshMenu]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const drawSparkleCluster = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    isGalaxy: boolean
  ) => {
    const colors = isGalaxy
      ? ['#fffef0', '#38bdf8', '#c084fc', '#fde047']
      : ['#ffffff', '#fde047', '#ff77aa', '#38bdf8'];
    const count = isGalaxy ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius * 1.15;
      const sx = x + Math.cos(ang) * dist;
      const sy = y + Math.sin(ang) * dist;
      const size = 2 + Math.random() * 4.5;
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];

      if (i % 2 === 0) {
        // 4-point star sparkle
        ctx.beginPath();
        ctx.moveTo(sx, sy - size * 1.6);
        ctx.lineTo(sx + size * 0.45, sy - size * 0.45);
        ctx.lineTo(sx + size * 1.6, sy);
        ctx.lineTo(sx + size * 0.45, sy + size * 0.45);
        ctx.lineTo(sx, sy + size * 1.6);
        ctx.lineTo(sx - size * 0.45, sy + size * 0.45);
        ctx.lineTo(sx - size * 1.6, sy);
        ctx.lineTo(sx - size * 0.45, sy - size * 0.45);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const drawSprinkleCluster = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number
  ) => {
    const jimmieColors = [
      '#ff4785',
      '#38bdf8',
      '#facc15',
      '#22c55e',
      '#a855f7',
      '#fb923c',
      '#ffffff',
    ];
    const count = 5;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius * 1.15;
      const sx = x + Math.cos(ang) * dist;
      const sy = y + Math.sin(ang) * dist;
      const len = 7 + Math.random() * 5;
      const thick = 3 + Math.random() * 1.6;
      const rot = Math.random() * Math.PI;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = jimmieColors[Math.floor(Math.random() * jimmieColors.length)];
      ctx.beginPath();
      ctx.roundRect(-len / 2, -thick / 2, len, thick, thick / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(41, 26, 20, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  };

  // True scanline flood-fill constrained cleanly by pastry outline + existing paint strokes
  const floodFillAt = (startX: number, startY: number) => {
    const paint = paintCanvasRef.current;
    const boundary = boundaryCanvasRef.current;
    if (!paint || !boundary) return;

    const pCtx = paint.getContext('2d');
    const bCtx = boundary.getContext('2d');
    if (!pCtx || !bCtx) return;

    const sx = Math.floor(startX);
    const sy = Math.floor(startY);
    if (sx < 0 || sx >= CANVAS_W || sy < 0 || sy >= CANVAS_H) return;

    // Optional pastry clip check ('nonzero' preserves overlapping scoops while keeping donut hole empty)
    if (isClipActive) {
      pCtx.save();
      activeTemplate.defineClipPath(pCtx, CANVAS_W, CANVAS_H);
      const inside = pCtx.isPointInPath(sx, sy, 'nonzero');
      pCtx.restore();
      if (!inside) return;
    }

    pushUndoSnapshot();

    const pData = pCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const bData = bCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const pixels = pData.data;
    const bPixels = bData.data;

    // Mask out pixels outside the pastry if keepInsideLines is enabled
    const startIdx = (sy * CANVAS_W + sx) * 4;
    const targetR = pixels[startIdx];
    const targetG = pixels[startIdx + 1];
    const targetB = pixels[startIdx + 2];
    const targetA = pixels[startIdx + 3];

    const [fillR, fillG, fillB, fillA] = hexToRgba(selectedColor);
    if (
      Math.abs(targetR - fillR) < 10 &&
      Math.abs(targetG - fillG) < 10 &&
      Math.abs(targetB - fillB) < 10 &&
      Math.abs(targetA - fillA) < 10
    ) {
      return;
    }

    const visited = new Uint8Array(CANVAS_W * CANVAS_H);
    const stack: number[] = [sx, sy];

    const matchesTarget = (x: number, y: number): boolean => {
      const pos = y * CANVAS_W + x;
      if (visited[pos]) return false;
      const idx = pos * 4;
      // Stop at crisp dark pastry outline walls (solid dark cocoa lines)
      if (bPixels[idx + 3] > 140) return false;
      const dr = pixels[idx] - targetR;
      const dg = pixels[idx + 1] - targetG;
      const db = pixels[idx + 2] - targetB;
      const da = pixels[idx + 3] - targetA;
      return dr * dr + dg * dg + db * db + da * da < 2400;
    };

    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      if (x < 0 || x >= CANVAS_W || y < 0 || y >= CANVAS_H) continue;
      const pos = y * CANVAS_W + x;
      if (visited[pos] || !matchesTarget(x, y)) continue;

      let lx = x;
      while (lx > 0 && matchesTarget(lx - 1, y)) lx--;
      let rx = x;
      while (rx < CANVAS_W - 1 && matchesTarget(rx + 1, y)) rx++;

      let spanAbove = false;
      let spanBelow = false;

      for (let cx = lx; cx <= rx; cx++) {
        const cPos = y * CANVAS_W + cx;
        visited[cPos] = 1;
        const cIdx = cPos * 4;
        pixels[cIdx] = fillR;
        pixels[cIdx + 1] = fillG;
        pixels[cIdx + 2] = fillB;
        pixels[cIdx + 3] = fillA;

        if (y > 0) {
          const aboveOk = matchesTarget(cx, y - 1);
          if (!spanAbove && aboveOk) {
            stack.push(cx, y - 1);
            spanAbove = true;
          } else if (spanAbove && !aboveOk) {
            spanAbove = false;
          }
        }
        if (y < CANVAS_H - 1) {
          const belowOk = matchesTarget(cx, y + 1);
          if (!spanBelow && belowOk) {
            stack.push(cx, y + 1);
            spanBelow = true;
          } else if (spanBelow && !belowOk) {
            spanBelow = false;
          }
        }
      }
    }

    if (isClipActive) {
      // Clip the filled pixels cleanly inside the pastry silhouette
      const temp = document.createElement('canvas');
      temp.width = CANVAS_W;
      temp.height = CANVAS_H;
      const tCtx = temp.getContext('2d');
      if (tCtx) {
        tCtx.putImageData(pData, 0, 0);
        pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        pCtx.save();
        activeTemplate.defineClipPath(pCtx, CANVAS_W, CANVAS_H);
        pCtx.clip('nonzero');
        pCtx.drawImage(temp, 0, 0);
        pCtx.restore();
      }
    } else {
      pCtx.putImageData(pData, 0, 0);
    }

    playToySound('fill');
    redrawDisplay();
  };

  const paintStrokeSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;

    const radius = BRUSH_SIZES[brushSizeIdx].radius;

    pCtx.save();
    if (isClipActive) {
      activeTemplate.defineClipPath(pCtx, CANVAS_W, CANVAS_H);
      pCtx.clip('nonzero');
    }

    if (tool === 'eraser') {
      pCtx.globalCompositeOperation = 'destination-out';
      pCtx.strokeStyle = 'rgba(0,0,0,1)';
      pCtx.lineWidth = radius * 1.4;
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      pCtx.beginPath();
      pCtx.moveTo(from.x, from.y);
      pCtx.lineTo(to.x, to.y);
      pCtx.stroke();
    } else if (tool === 'sprinkles') {
      drawSprinkleCluster(pCtx, to.x, to.y, radius * 1.25);
      if (Math.random() < 0.35) playToySound('pop');
    } else if (tool === 'glitter') {
      drawSparkleCluster(pCtx, to.x, to.y, radius * 1.25, false);
      if (Math.random() < 0.35) playToySound('sparkle');
    } else {
      let strokeColor = selectedColor;
      if (tool === 'rainbow') {
        rainbowHueRef.current = (rainbowHueRef.current + 6) % 360;
        strokeColor = `hsl(${rainbowHueRef.current}, 92%, 62%)`;
      } else if (tool === 'galaxy') {
        rainbowHueRef.current = 240 + ((rainbowHueRef.current + 5) % 90);
        strokeColor = `hsl(${rainbowHueRef.current}, 88%, 58%)`;
      }

      pCtx.strokeStyle = strokeColor;
      pCtx.lineWidth = radius;
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      pCtx.beginPath();
      pCtx.moveTo(from.x, from.y);
      pCtx.lineTo(to.x, to.y);
      pCtx.stroke();

      if (tool === 'galaxy') {
        drawSparkleCluster(pCtx, to.x, to.y, radius * 0.9, true);
      }
    }

    pCtx.restore();
    redrawDisplay();
  };

  const placeStampAt = (x: number, y: number) => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const pCtx = paint.getContext('2d');
    if (!pCtx) return;

    const stampSize = 26 + brushSizeIdx * 12;
    const tilt = (Math.random() - 0.5) * 0.35;

    pCtx.save();
    if (isClipActive) {
      activeTemplate.defineClipPath(pCtx, CANVAS_W, CANVAS_H);
      pCtx.clip('nonzero');
    }
    pCtx.translate(x, y);
    pCtx.rotate(tilt);
    pCtx.font = `${stampSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText(selectedStamp, 0, 2);
    pCtx.restore();

    playToySound('pop');
    redrawDisplay();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const pt = getCanvasPoint(e);

    if (tool === 'fill') {
      floodFillAt(pt.x, pt.y);
      return;
    }

    pushUndoSnapshot();
    if (tool === 'stamp') {
      placeStampAt(pt.x, pt.y);
      return;
    }

    isDrawingRef.current = true;
    lastPointRef.current = pt;
    e.currentTarget.setPointerCapture(e.pointerId);
    paintStrokeSegment(pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const pt = getCanvasPoint(e);
    paintStrokeSegment(lastPointRef.current, pt);
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  // Finish & Display in Bakery Gallery (+2 Stars!) — requires a typed name so blanks are never saved
  const handleFinishTreat = () => {
    const finalTitle = treatTitle.trim();
    if (!finalTitle) {
      setNameError('Type a name for your treat first so we do not save a blank!');
      playToySound('undo');
      treatNameInputRef.current?.focus();
      return;
    }

    const display = displayCanvasRef.current;
    if (!display) return;

    // Export a crisp, lightweight 420x310 WebP thumbnail (with PNG fallback) for reliable localStorage saving
    const thumb = document.createElement('canvas');
    thumb.width = 420;
    thumb.height = 310;
    const tCtx = thumb.getContext('2d');
    if (!tCtx) return;
    tCtx.fillStyle = '#fffdf7';
    tCtx.fillRect(0, 0, 420, 310);
    tCtx.drawImage(display, 0, 0, 420, 310);
    let dataUrl = thumb.toDataURL('image/webp', 0.88);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = thumb.toDataURL('image/jpeg', 0.88);
    }

    const entry: PaintedTreatEntry = {
      id: `paint-${Date.now()}`,
      title: finalTitle,
      pastryId: activeTemplate.id,
      pastryEmoji: activeTemplate.emoji,
      imageDataUrl: dataUrl,
      createdAt: Date.now(),
    };

    const starsEarned = 2;
    setStudioState((prev) => ({
      ...prev,
      stars: prev.stars + starsEarned,
      gallery: [entry, ...prev.gallery].slice(0, 12),
    }));

    setTreatTitle('');
    setNameError(null);
    setCelebrateBanner({
      title: finalTitle,
      starsEarned,
      key: Date.now(),
    });
    playToySound('finish');
  };

  const handleDownloadArtwork = (dataUrl?: string, fileName?: string) => {
    const url = dataUrl || displayCanvasRef.current?.toDataURL('image/png');
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(fileName || activeTemplate.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  };

  const handleUnlockVipItem = (item: StudioUnlockItem) => {
    if (studioState.unlockedIds.includes(item.id)) return;
    if (studioState.stars < item.costStars) return;
    setStudioState((prev) => ({
      ...prev,
      stars: prev.stars - item.costStars,
      unlockedIds: [...prev.unlockedIds, item.id],
    }));
    playToySound('unlock');
    setUnlockNotice(`${item.emoji} ${item.name} unlocked!`);
    window.setTimeout(() => setUnlockNotice(null), 3200);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setStudioState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-5 pt-3 pb-12 space-y-4">
      {/* 1. SLIM STUDIO BANNER WITH STARS & TOY CHEST */}
      <section className="relative rounded-2xl overflow-hidden border-2 border-[#1e40af] bg-gradient-to-r from-[#2563eb] via-[#7c3aed] to-[#ec4899] text-white shadow-sm">
        <div className="px-3.5 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-base sm:text-xl font-black tracking-tight font-display truncate">
              🎨 Painting Pastries Studio
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 whitespace-nowrap">
              <span aria-hidden="true">·</span>
              <span>{bakerAvatar} {rank.emoji} {rank.title}</span>
              {rank.nextAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-100 tabular-nums">
                    {rank.nextAt - studioState.stars} ★ to next
                  </span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 rounded-xl bg-[#1e1b4b]/55 border border-amber-300/70 flex items-center gap-1.5 text-xs font-black text-amber-200 tabular-nums">
              <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
              <span>{studioState.stars}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowVipChest((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#451a03] font-black text-xs border-b-2 border-amber-600 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span>Toy Chest ({studioState.unlockedIds.length}/{STUDIO_UNLOCKS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute studio sounds' : 'Mute studio sounds'}
              title={isMuted ? 'Unmute studio sounds' : 'Mute studio sounds'}
              className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 border border-white/35 text-white transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expandable VIP Toy Chest Panel */}
        {showVipChest && (
          <div className="bg-[#1e1b4b]/90 border-t border-white/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black text-amber-300">
                  🎁 Star Toy Chest — Unlock Special Brushes, Neon Icing &amp; Stickers!
                </h2>
                <p className="text-xs text-indigo-100">
                  Every finished pastry earns +2 Paint Stars. Spend your stars right here!
                </p>
              </div>
              {unlockNotice && (
                <span className="px-3 py-1 rounded-xl bg-emerald-500 text-white text-xs font-black">
                  {unlockNotice}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {STUDIO_UNLOCKS.map((item) => {
                const unlocked = studioState.unlockedIds.includes(item.id);
                const canAfford = studioState.stars >= item.costStars;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-3 border-2 flex flex-col justify-between gap-2.5 ${
                      unlocked
                        ? 'bg-emerald-950/60 border-emerald-400/70'
                        : 'bg-indigo-950/75 border-indigo-400/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{item.emoji}</span>
                        {unlocked ? (
                          <span className="text-xs font-black text-emerald-300 inline-flex items-center gap-1">
                            <Unlock className="w-3.5 h-3.5" /> Unlocked
                          </span>
                        ) : (
                          <span className="text-xs font-black text-amber-300 tabular-nums">
                            {item.costStars} ★
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-black text-white">{item.name}</div>
                      <p className="text-xs text-indigo-200 leading-snug">{item.description}</p>
                    </div>

                    {!unlocked && (
                      <button
                        type="button"
                        onClick={() => handleUnlockVipItem(item)}
                        disabled={!canAfford}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-black transition-all ${
                          canAfford
                            ? 'bg-amber-400 hover:bg-amber-300 text-[#451a03] border-b-3 border-amber-600 active:border-b-0 active:translate-y-0.5 cursor-pointer'
                            : 'bg-white/10 text-indigo-300 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? `Unlock for ${item.costStars} ★` : `Need ${item.costStars} ★`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 2. 3-COLUMN PAINTING EASEL: LEFT TOOLS | CENTER CANVAS | RIGHT COLORS, STICKERS & FINISH */}
      <section className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 md:gap-3.5 items-start">
        {/* LEFT COLUMN (sm:col-span-3): PAINT TOOLS & BRUSH SIZE */}
        <div className="order-2 sm:order-1 sm:col-span-3 space-y-2.5 md:space-y-3">
          <div className="rounded-3xl bg-white border-2 border-sky-200 p-2 md:p-3 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-1.5 px-0.5">
              <h2 className="text-[11px] md:text-xs font-black text-sky-950 uppercase tracking-wider">
                Paint Tools
              </h2>
              <span className="text-[10px] md:text-[11px] font-bold text-sky-700 truncate">
                {activeTemplate.emoji} {activeTemplate.name}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => setTool('brush')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'brush'
                    ? 'bg-sky-500 text-white border-sky-700 border-b-3 shadow-xs'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-200'
                }`}
              >
                <PaintToolPreview toolId="brush" activeColor={selectedColor} />
                <span className="truncate">Icing Brush</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('rainbow')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'rainbow'
                    ? 'bg-gradient-to-r from-pink-500 via-amber-400 to-sky-500 text-white border-purple-700 border-b-3 shadow-xs'
                    : 'bg-pink-50 hover:bg-pink-100 text-pink-950 border-pink-200'
                }`}
              >
                <PaintToolPreview toolId="rainbow" />
                <span className="truncate">Rainbow Swirl</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!hasGalaxyBrush) {
                    setShowVipChest(true);
                    return;
                  }
                  setTool('galaxy');
                }}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center justify-between gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'galaxy'
                    ? 'bg-indigo-600 text-white border-indigo-900 border-b-3 shadow-xs'
                    : hasGalaxyBrush
                    ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border-indigo-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <PaintToolPreview toolId="galaxy" />
                  <span className="truncate">Galaxy Brush</span>
                </span>
                {!hasGalaxyBrush && <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => setTool('fill')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'fill'
                    ? 'bg-emerald-500 text-white border-emerald-700 border-b-3 shadow-xs'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-emerald-200'
                }`}
              >
                <PaintToolPreview toolId="fill" activeColor={selectedColor} />
                <span className="truncate">Glaze Bucket</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('sprinkles')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'sprinkles'
                    ? 'bg-rose-500 text-white border-rose-700 border-b-3 shadow-xs'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-950 border-rose-200'
                }`}
              >
                <PaintToolPreview toolId="sprinkles" />
                <span className="truncate">Sprinkle Shaker</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('glitter')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'glitter'
                    ? 'bg-amber-400 text-[#451a03] border-amber-600 border-b-3 shadow-xs'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-200'
                }`}
              >
                <PaintToolPreview toolId="glitter" />
                <span className="truncate">Sparkle Wand</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('stamp')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'stamp'
                    ? 'bg-fuchsia-500 text-white border-fuchsia-700 border-b-3 shadow-xs'
                    : 'bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-950 border-fuchsia-200'
                }`}
              >
                <PaintToolPreview toolId="stamp" />
                <span className="truncate">Candy Stickers</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all cursor-pointer ${
                  tool === 'eraser'
                    ? 'bg-stone-700 text-white border-stone-900 border-b-3 shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
                }`}
              >
                <PaintToolPreview toolId="eraser" />
                <span className="truncate">Sponge Eraser</span>
              </button>
            </div>
          </div>

          {/* Brush & Sticker Size */}
          <div className="rounded-3xl bg-white border-2 border-sky-200 p-2 md:p-3 shadow-xs space-y-2">
            <div className="text-[11px] md:text-xs font-black text-sky-950 uppercase tracking-wider px-0.5">
              Brush &amp; Sticker Size
            </div>
            <div className="grid grid-cols-3 gap-1 md:gap-1.5">
              {BRUSH_SIZES.map((sz, idx) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setBrushSizeIdx(idx)}
                  className={`py-2 px-1 md:px-1.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    brushSizeIdx === idx
                      ? 'bg-sky-500 border-sky-700 text-white'
                      : 'bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100'
                  }`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: `${sz.dotPx}px`, height: `${sz.dotPx}px` }}
                  />
                  <span className="text-[10px] font-extrabold">{sz.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN (sm:col-span-6): TREAT CANVAS + QUICK CANVAS CONTROLS */}
        <div className="order-1 sm:order-2 sm:col-span-6 space-y-2.5 md:space-y-3">
          <div className="relative rounded-3xl overflow-hidden border-4 border-amber-300 bg-[#fffdf7] shadow-[0_8px_0_rgba(217,119,6,0.14)]">
            <canvas
              ref={displayCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className={`w-full aspect-[19/14] block ${
                tool === 'fill'
                  ? 'cursor-cell'
                  : tool === 'stamp'
                  ? 'cursor-copy'
                  : 'cursor-crosshair'
              }`}
            />

            {/* Confetti celebration overlay when user saves/finishes a pastry */}
            {celebrateBanner && (
              <div
                key={celebrateBanner.key}
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {CONFETTI_PIECES.map((c, idx) => (
                  <span
                    key={idx}
                    className="absolute top-3 w-3.5 h-3.5 rounded-sm animate-bounce"
                    style={{
                      left: c.left,
                      backgroundColor: c.color,
                      animationDelay: c.delay,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {celebrateBanner && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-3.5 border-b-4 border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{activeTemplate.emoji}</span>
                <div>
                  <div className="text-sm font-black">
                    &ldquo;{celebrateBanner.title}&rdquo; hung in your Art Bakery!
                  </div>
                  <div className="text-xs font-bold text-emerald-100">
                    +{celebrateBanner.starsEarned} Paint Stars earned — check your Toy Chest!
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCelebrateBanner(null)}
                className="self-start sm:self-center px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-extrabold cursor-pointer"
              >
                Keep Painting!
              </button>
            </div>
          )}

          {/* Quick Canvas Actions Row right under the canvas */}
          <div className="rounded-3xl bg-white border-2 border-amber-200 p-3 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {studioMode === 'pastry' && (
                <button
                  type="button"
                  onClick={() => setKeepInsideLines((k) => !k)}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    keepInsideLines
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <span>{keepInsideLines ? '✨ Keep Inside Pastry' : '🎨 Free Paint Anywhere'}</span>
                  <span className="text-[10px] font-extrabold opacity-80">
                    {keepInsideLines ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}

              {studioMode === 'pastry' && selectedPastryId === 'cake' && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCakeCandle((c) => !c);
                    playToySound('pop');
                  }}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    showCakeCandle
                      ? 'bg-amber-100 border-amber-400 text-[#451a03]'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-amber-50'
                  }`}
                >
                  <span>🕯️ Candle</span>
                  <span className="text-[10px] font-extrabold opacity-80">
                    {showCakeCandle ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoCount === 0}
                className={`py-2 px-3 rounded-xl border-2 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                  undoCount > 0
                    ? 'bg-white hover:bg-stone-50 border-stone-300 text-stone-800 cursor-pointer'
                    : 'bg-stone-50 border-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>

              <div ref={freshMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowFreshMenu((open) => !open)}
                  aria-expanded={showFreshMenu}
                  aria-haspopup="true"
                  className="py-2 px-3 rounded-xl border-2 bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Fresh Treat</span>
                  <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${showFreshMenu ? 'rotate-180' : ''}`} />
                </button>

                {showFreshMenu && (
                  <div className="absolute bottom-full mb-2 right-0 w-72 rounded-2xl bg-white border-2 border-rose-300 shadow-xl p-3 z-30 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#451a03]">
                        Start a Fresh Canvas
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowFreshMenu(false)}
                        aria-label="Close Fresh Treat menu"
                        className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleClearCanvas}
                      className="w-full py-2 px-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-black text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>Clear {activeTemplate.emoji} {activeTemplate.name}</span>
                      <span className="text-[10px] font-bold text-rose-100">Reset</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartFreshPastry('freehand')}
                      className="w-full py-2 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-950 text-xs font-black text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>✏️ Blank Freehand Canvas</span>
                      <span className="text-[10px] font-bold text-sky-700">Free Draw</span>
                    </button>

                    <div className="pt-1 border-t border-rose-100 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-purple-900">
                        Or pick a pastry treat:
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PASTRY_TEMPLATES.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleStartFreshPastry(p.id)}
                            className={`px-2 py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center gap-1.5 text-left transition-colors cursor-pointer ${
                              studioMode === 'pastry' && p.id === selectedPastryId
                                ? 'bg-amber-50 border-amber-300 text-[#451a03]'
                                : 'bg-[#faf5ff] hover:bg-purple-100 border-purple-200 text-[#3b0764]'
                            }`}
                          >
                            <span className="text-base leading-none shrink-0">{p.emoji}</span>
                            <span className="truncate">{p.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pastry & Blank Freehand Switcher Deck right under the Canvas in the middle column */}
          <div className="rounded-3xl bg-white border-2 border-[#e4d4f4] p-2.5 sm:p-3 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setStudioMode('pastry');
                    playToySound('select');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    studioMode === 'pastry'
                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white border-purple-800 border-b-3 shadow-xs'
                      : 'bg-[#faf5ff] hover:bg-purple-100 text-[#4c1d95] border-[#e9d5ff]'
                  }`}
                >
                  <span>🍰</span>
                  <span>Paint Pastries</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStudioMode('freehand');
                    playToySound('select');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    studioMode === 'freehand'
                      ? 'bg-gradient-to-r from-[#0284c7] to-[#22c55e] text-white border-sky-800 border-b-3 shadow-xs'
                      : 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-200'
                  }`}
                >
                  <span>✏️</span>
                  <span>Blank Freehand Canvas</span>
                </button>
              </div>

              <span className="text-[11px] font-semibold text-[#6b21a8]">
                {activeTemplate.tagline}
              </span>
            </div>

            {studioMode === 'pastry' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {PASTRY_TEMPLATES.map((pastry) => {
                  const active = pastry.id === selectedPastryId;
                  return (
                    <button
                      key={pastry.id}
                      type="button"
                      onClick={() => {
                        setSelectedPastryId(pastry.id);
                        playToySound('select');
                      }}
                      className={`p-2 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        active
                          ? 'bg-gradient-to-b from-[#fef08a] to-[#fde047] border-[#ca8a04] border-b-4 text-[#422006] -translate-y-0.5 shadow-sm'
                          : 'bg-[#faf5ff] hover:bg-[#f3e8ff] border-[#e9d5ff] border-b-2 text-[#4c1d95]'
                      }`}
                    >
                      <span className="text-2xl leading-none">{pastry.emoji}</span>
                      <span className="text-[11px] font-extrabold leading-tight">
                        {pastry.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-sky-50/75 border border-sky-200 p-2.5 space-y-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-black text-sky-950">
                    👻 Practice Drawing Pastries (Optional Tracing Guide)
                  </span>
                  <span className="text-[11px] font-semibold text-sky-800">
                    Pick Pure Blank to draw anything, or tap a treat to lightly trace &amp; practice!
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeGuideId('none');
                      playToySound('select');
                    }}
                    className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                      practiceGuideId === 'none'
                        ? 'bg-sky-600 text-white border-sky-800 shadow-2xs'
                        : 'bg-white hover:bg-sky-100 text-sky-950 border-sky-200'
                    }`}
                  >
                    ✨ Pure Blank
                  </button>
                  {PASTRY_TEMPLATES.map((pastry) => (
                    <button
                      key={pastry.id}
                      type="button"
                      onClick={() => {
                        setPracticeGuideId(pastry.id);
                        playToySound('select');
                      }}
                      className={`px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all inline-flex items-center gap-1 ${
                        practiceGuideId === pastry.id
                          ? 'bg-amber-400 text-[#451a03] border-amber-600 shadow-2xs'
                          : 'bg-white hover:bg-amber-50 text-[#3b2014] border-sky-200'
                      }`}
                    >
                      <span>{pastry.emoji}</span>
                      <span>Trace {pastry.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (sm:col-span-3): ICING FLAVORS, CANDY STICKERS & NAME/FINISH */}
        <div className="order-3 sm:col-span-3 space-y-2.5 md:space-y-3">
          {/* Icing Colors */}
          <div className="rounded-3xl bg-white border-2 border-pink-200 p-2 md:p-3 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-1">
              <h3 className="text-[11px] md:text-xs font-black text-pink-950 uppercase tracking-wider inline-flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                <span>Icing</span>
              </h3>
              {!hasNeonIcing && (
                <button
                  type="button"
                  onClick={() => setShowVipChest(true)}
                  className="text-[10px] md:text-[11px] font-extrabold text-purple-700 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Neon ⚡
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1 md:gap-1.5">
              {ICING_COLORS.map((c) => {
                const isLocked = Boolean(c.vipUnlockId && !hasNeonIcing);
                const selected = selectedColor === c.hex && tool !== 'eraser' && tool !== 'rainbow';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (isLocked) {
                        setShowVipChest(true);
                        return;
                      }
                      setSelectedColor(c.hex);
                      if (tool === 'eraser' || tool === 'rainbow' || tool === 'stamp') {
                        setTool('brush');
                      }
                      playToySound('pop');
                    }}
                    title={isLocked ? `${c.name} (Unlock Neon Pack in Toy Chest)` : c.name}
                    aria-label={c.name}
                    className={`relative h-7 md:h-9 rounded-xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                      selected
                        ? 'scale-108 border-[#1e1b4b] ring-2 ring-amber-400 shadow-sm'
                        : 'border-stone-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {isLocked && (
                      <Lock className="w-3 h-3 text-stone-900 bg-white/80 rounded-full p-0.5" />
                    )}
                    {selected && !isLocked && (
                      <Check
                        className={`w-4 h-4 stroke-[3] ${
                          c.id === 'vanilla' || c.id === 'lemon' || c.id === 'vip-lime'
                            ? 'text-stone-900'
                            : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Candy Sticker Stamps */}
          <div className="rounded-3xl bg-white border-2 border-purple-200 p-2 md:p-3 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-1">
              <h3 className="text-[11px] md:text-xs font-black text-purple-950 uppercase tracking-wider">
                Stickers
              </h3>
              {!hasRoyalStickers && (
                <button
                  type="button"
                  onClick={() => setShowVipChest(true)}
                  className="text-[10px] md:text-[11px] font-extrabold text-amber-700 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Unlock 👑
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1 md:gap-1.5">
              {PASTRY_STAMPS.map((s) => {
                const isLocked = Boolean(s.vipUnlockId && !hasRoyalStickers);
                const active = tool === 'stamp' && selectedStamp === s.emoji;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (isLocked) {
                        setShowVipChest(true);
                        return;
                      }
                      setSelectedStamp(s.emoji);
                      setTool('stamp');
                      playToySound('pop');
                    }}
                    title={isLocked ? `${s.label} (Unlock in Toy Chest)` : `Stamp ${s.label}`}
                    className={`relative h-7 md:h-9 rounded-xl border-2 text-sm md:text-base flex items-center justify-center transition-all cursor-pointer ${
                      active
                        ? 'bg-fuchsia-100 border-fuchsia-500 ring-2 ring-fuchsia-300 scale-106'
                        : isLocked
                        ? 'bg-stone-50 border-stone-200 opacity-75'
                        : 'bg-[#faf5ff] hover:bg-fuchsia-50 border-purple-200'
                    }`}
                  >
                    <span>{s.emoji}</span>
                    {isLocked && (
                      <Lock className="w-3 h-3 text-amber-600 absolute bottom-0.5 right-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Finish Treat CTA Card */}
          <div className="rounded-3xl bg-gradient-to-b from-[#fef3c7] to-[#fde68a] border-2 border-amber-400 p-2.5 md:p-3.5 shadow-xs space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="painted-treat-name" className="text-xs font-black text-[#451a03] block">
                  Name Your Creation
                </label>
                <span className="text-[10px] font-extrabold text-rose-800">
                  Required
                </span>
              </div>
              <input
                ref={treatNameInputRef}
                id="painted-treat-name"
                type="text"
                value={treatTitle}
                onChange={(e) => {
                  setTreatTitle(e.target.value);
                  if (nameError && e.target.value.trim()) {
                    setNameError(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleFinishTreat();
                  }
                }}
                maxLength={40}
                placeholder={
                  studioMode === 'freehand'
                    ? 'e.g., My Rainbow Treat'
                    : `e.g., Rainbow ${activeTemplate.name}`
                }
                aria-invalid={Boolean(nameError)}
                className={`w-full px-3 py-2 rounded-xl bg-white border-2 text-xs font-bold text-[#3b2014] placeholder:text-amber-900/45 focus:outline-hidden ${
                  nameError
                    ? 'border-rose-500 ring-2 ring-rose-300'
                    : 'border-amber-300 focus:border-amber-500'
                }`}
              />
              {nameError && (
                <p className="text-[11px] font-extrabold text-rose-700 leading-snug" role="alert">
                  {nameError}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleFinishTreat}
              className="w-full py-2.5 px-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-sm border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Finish &amp; Display (+2 ★)</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadArtwork()}
              className="w-full py-1.5 px-3 rounded-xl bg-white/85 hover:bg-white border border-amber-400 text-[#5a2d0c] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Picture</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. MY ART BAKERY SHOWCASE GALLERY */}
      <section className="rounded-3xl bg-white border-2 border-[#e4d4f4] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#2e1065]">
              🏆 {bakerName}&apos;s Painted Bakery Showcase
            </h2>
            <p className="text-xs text-[#6b21a8]">
              Your finished painted pastries &amp; treats are displayed right here in your Play &amp; Story World!
            </p>
          </div>
          <span className="text-xs font-black text-purple-900 tabular-nums">
            {studioState.gallery.length} Displayed Treats
          </span>
        </div>

        {studioState.gallery.length === 0 ? (
          <div className="rounded-2xl bg-[#faf5ff] border-2 border-dashed border-purple-200 p-8 text-center space-y-2">
            <div className="text-4xl">🎨🍩🧁</div>
            <div className="text-sm font-black text-[#3b0764]">
              Your Art Bakery shelf is waiting for its first masterpiece!
            </div>
            <p className="text-xs text-[#6b21a8] max-w-md mx-auto">
              Paint any donut, cupcake, cake, or cookie above and click &ldquo;Finish &amp; Display (+2 ★)&rdquo; to earn Paint Stars and hang it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {studioState.gallery.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden border-2 border-amber-300 bg-[#fffdf7] shadow-xs flex flex-col"
              >
                <div className="aspect-[19/14] bg-[#fef4e4] overflow-hidden border-b border-amber-200">
                  <img
                    src={item.imageDataUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#3b2014] truncate">
                      {item.pastryEmoji} {item.title}
                    </div>
                    <div className="text-[10px] font-semibold text-[#8c5a2b]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadArtwork(item.imageDataUrl, item.title)}
                      title="Save artwork PNG"
                      aria-label={`Save ${item.title}`}
                      className="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGalleryItem(item.id)}
                      title="Remove from shelf"
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
