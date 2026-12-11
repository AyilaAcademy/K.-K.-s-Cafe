import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, RotateCcw, Heart, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { FarmPlayMode } from './farmData';

export interface BeeDodgeResult {
  honeyCollected: number;
  combCollected: number;
  starsEarned: number;
}

interface BeeDodgeHoneyModalProps {
  isOpen: boolean;
  playMode: FarmPlayMode;
  onClose: () => void;
  onHarvestComplete: (result: BeeDodgeResult) => void;
  onPlaySound?: (type: 'bee' | 'collect' | 'craftDone' | 'deliver') => void;
}

interface FallingEntity {
  id: number;
  kind: 'honey' | 'queenComb' | 'bee';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  wobblePhase: number;
}

const CANVAS_W = 640;
const CANVAS_H = 380;
const TARGET_HONEY = 6;
const SHIFT_SECONDS = 24;

export const BeeDodgeHoneyModal: React.FC<BeeDodgeHoneyModalProps> = ({
  isOpen,
  playMode,
  onClose,
  onHarvestComplete,
  onPlaySound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'PLAYING' | 'RESULT'>('PLAYING');
  const [honeyCaught, setHoneyCaught] = useState<number>(0);
  const [hearts, setHearts] = useState<number>(playMode === 'toddler' ? 4 : 3);
  const [timeLeft, setTimeLeft] = useState<number>(SHIFT_SECONDS);
  const [statusNote, setStatusNote] = useState<string>(
    'Catch falling Honey! Dodge the buzzing bees!'
  );
  const [finalResult, setFinalResult] = useState<BeeDodgeResult | null>(null);

  // Live mutable game state ref for 60fps loop
  const gameRef = useRef({
    basketX: CANVAS_W / 2,
    targetX: CANVAS_W / 2,
    basketW: playMode === 'toddler' ? 88 : 74,
    keys: { left: false, right: false },
    entities: [] as FallingEntity[],
    nextId: 1,
    spawnTimer: 0,
    beeTimer: 0,
    invulnTimer: 0,
    honeyScore: 0,
    heartsLeft: playMode === 'toddler' ? 4 : 3,
    remainingSec: SHIFT_SECONDS,
    ended: false,
  });

  const resetGame = useCallback(() => {
    const startHearts = playMode === 'toddler' ? 4 : 3;
    gameRef.current = {
      basketX: CANVAS_W / 2,
      targetX: CANVAS_W / 2,
      basketW: playMode === 'toddler' ? 88 : 74,
      keys: { left: false, right: false },
      entities: [],
      nextId: 1,
      spawnTimer: 0.25,
      beeTimer: 0.6,
      invulnTimer: 0,
      honeyScore: 0,
      heartsLeft: startHearts,
      remainingSec: SHIFT_SECONDS,
      ended: false,
    };
    setHoneyCaught(0);
    setHearts(startHearts);
    setTimeLeft(SHIFT_SECONDS);
    setFinalResult(null);
    setStatusNote('Catch falling Honey! Dodge the buzzing bees!');
    setPhase('PLAYING');
  }, [playMode]);

  useEffect(() => {
    if (isOpen) {
      resetGame();
    }
  }, [isOpen, resetGame]);

  // Keyboard Controls
  useEffect(() => {
    if (!isOpen || phase !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameRef.current.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameRef.current.keys.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameRef.current.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameRef.current.keys.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, phase]);

  // Main Animation & Collision Loop
  useEffect(() => {
    if (!isOpen || phase !== 'PLAYING') return;
    let animId = 0;
    let lastTime = performance.now();

    const finishGame = (wonAll: boolean) => {
      const g = gameRef.current;
      if (g.ended) return;
      g.ended = true;

      const caught = g.honeyScore;
      const honeyEarned = caught >= 5 ? 3 : caught >= 2 ? 2 : caught >= 1 ? 1 : 0;
      const combEarned = caught >= 3 ? 1 : 0;
      const starsEarned = wonAll ? 2 : caught >= 2 ? 1 : 0;

      const result: BeeDodgeResult = {
        honeyCollected: honeyEarned,
        combCollected: combEarned,
        starsEarned,
      };
      setFinalResult(result);
      setPhase('RESULT');
      onPlaySound?.(wonAll ? 'deliver' : 'craftDone');
      if (honeyEarned > 0 || combEarned > 0) {
        onHarvestComplete(result);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;
      if (g.ended) return;

      // Countdown timer
      g.remainingSec = Math.max(0, g.remainingSec - dt);
      setTimeLeft(Math.ceil(g.remainingSec));
      if (g.remainingSec <= 0) {
        finishGame(g.honeyScore >= TARGET_HONEY);
        return;
      }

      if (g.invulnTimer > 0) {
        g.invulnTimer = Math.max(0, g.invulnTimer - dt);
      }

      // Move basket smoothly with keys OR pointer target
      const moveSpeed = 380;
      if (g.keys.left) {
        g.targetX = Math.max(g.basketW / 2 + 12, g.basketX - moveSpeed * dt);
      }
      if (g.keys.right) {
        g.targetX = Math.min(CANVAS_W - g.basketW / 2 - 12, g.basketX + moveSpeed * dt);
      }
      g.basketX += (g.targetX - g.basketX) * Math.min(1, dt * 15);
      g.basketX = Math.max(
        g.basketW / 2 + 10,
        Math.min(CANVAS_W - g.basketW / 2 - 10, g.basketX)
      );

      // Spawn Golden Honey / Queen Comb
      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        const isQueen = Math.random() < 0.22;
        g.entities.push({
          id: g.nextId++,
          kind: isQueen ? 'queenComb' : 'honey',
          x: 42 + Math.random() * (CANVAS_W - 84),
          y: 44,
          vx: (Math.random() - 0.5) * 28,
          vy: (playMode === 'toddler' ? 105 : 135) + Math.random() * 40,
          radius: isQueen ? 19 : 16,
          wobblePhase: Math.random() * Math.PI * 2,
        });
        g.spawnTimer = playMode === 'toddler' ? 1.05 : 0.92;
      }

      // Spawn Buzzing Bees to dodge
      g.beeTimer -= dt;
      if (g.beeTimer <= 0) {
        const baseVy = playMode === 'toddler' ? 115 : 165;
        g.entities.push({
          id: g.nextId++,
          kind: 'bee',
          x: 40 + Math.random() * (CANVAS_W - 80),
          y: 36,
          vx: (Math.random() - 0.5) * (playMode === 'toddler' ? 60 : 120),
          vy: baseVy + Math.random() * 55,
          radius: 17,
          wobblePhase: Math.random() * Math.PI * 2,
        });
        g.beeTimer = playMode === 'toddler' ? 1.15 : 0.72;
      }

      // Update entities & check collisions with basket
      const basketY = CANVAS_H - 46;
      const survivors: FallingEntity[] = [];

      for (const ent of g.entities) {
        ent.wobblePhase += dt * 5;
        ent.x += ent.vx * dt + (ent.kind === 'bee' ? Math.sin(ent.wobblePhase) * 1.4 : 0);
        ent.y += ent.vy * dt;

        // Keep inside horizontal arena
        if (ent.x < 24 || ent.x > CANVAS_W - 24) {
          ent.vx *= -1;
          ent.x = Math.max(24, Math.min(CANVAS_W - 24, ent.x));
        }

        const hitX = Math.abs(ent.x - g.basketX) < g.basketW * 0.48 + ent.radius * 0.65;
        const hitY = Math.abs(ent.y - basketY) < 26 + ent.radius * 0.55;

        if (hitX && hitY) {
          if (ent.kind === 'bee') {
            if (g.invulnTimer <= 0) {
              g.heartsLeft -= 1;
              g.invulnTimer = 1.15;
              setHearts(g.heartsLeft);
              setStatusNote('Buzz-oops! Dodge the bees!');
              onPlaySound?.('bee');
              if (g.heartsLeft <= 0) {
                finishGame(false);
                return;
              }
            }
          } else {
            const pts = ent.kind === 'queenComb' ? 2 : 1;
            g.honeyScore = Math.min(TARGET_HONEY, g.honeyScore + pts);
            setHoneyCaught(g.honeyScore);
            setStatusNote(
              ent.kind === 'queenComb'
                ? '👑 Golden Queen Comb! +2 Honey!'
                : '🍯 Sweet Clover Honey caught!'
            );
            onPlaySound?.('collect');
            if (g.honeyScore >= TARGET_HONEY) {
              finishGame(true);
              return;
            }
          }
          continue;
        }

        if (ent.y < CANVAS_H + 30) {
          survivors.push(ent);
        }
      }
      g.entities = survivors;

      // Render Sunlit Meadow Arena
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        // Sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        sky.addColorStop(0, '#fef3c7');
        sky.addColorStop(0.7, '#fffbeb');
        sky.addColorStop(1, '#dcfce7');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Wooden Beehive Roof Strip at Top
        ctx.fillStyle = '#d97706';
        ctx.fillRect(0, 0, CANVAS_W, 28);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(0, 24, CANVAS_W, 6);

        // Clover Grass Ground
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(0, CANVAS_H - 34, CANVAS_W, 34);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(0, CANVAS_H - 36, CANVAS_W, 5);

        // Draw Falling Honey & Bees
        for (const ent of g.entities) {
          ctx.save();
          ctx.translate(ent.x, ent.y);

          if (ent.kind === 'bee') {
            // Buzzing Bee Sprite
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.beginPath();
            ctx.ellipse(-6, -11, 7, 5, -0.4, 0, Math.PI * 2);
            ctx.ellipse(6, -11, 7, 5, 0.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Bee Body
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#451a03';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Stripes
            ctx.fillStyle = '#451a03';
            ctx.fillRect(-5, -9, 4, 18);
            ctx.fillRect(3, -8, 4, 16);

            // Cute Eyes
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-9, -2, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(-9.5, -2, 1.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Golden Honey Drop or Queen Comb
            if (ent.kind === 'queenComb') {
              ctx.fillStyle = '#fde047';
              ctx.strokeStyle = '#b45309';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              for (let i = 0; i < 6; i++) {
                const a = (Math.PI / 3) * i;
                const px = Math.cos(a) * 17;
                const py = Math.sin(a) * 17;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.font = '18px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('👑', 0, 1);
            } else {
              ctx.fillStyle = '#f59e0b';
              ctx.strokeStyle = '#92400e';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(0, -16);
              ctx.bezierCurveTo(13, -3, 14, 15, 0, 15);
              ctx.bezierCurveTo(-14, 15, -13, -3, 0, -16);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fef3c7';
              ctx.beginPath();
              ctx.arc(-4, 4, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // Draw Player Honey Basket (blinks gently if invulnerable)
        const showBasket = g.invulnTimer <= 0 || Math.floor(g.invulnTimer * 12) % 2 === 0;
        if (showBasket) {
          ctx.save();
          ctx.translate(g.basketX, basketY);
          const half = g.basketW / 2;

          // Glow aura
          ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
          ctx.beginPath();
          ctx.ellipse(0, 6, half + 8, 22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Honey Pool Inside Basket
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.ellipse(0, -6, half - 6, 8, 0, 0, Math.PI * 2);
          ctx.fill();

          // Woven Honey Basket
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-half, -6);
          ctx.lineTo(-half + 10, 20);
          ctx.lineTo(half - 10, 20);
          ctx.lineTo(half, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Rim
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.roundRect(-half - 3, -11, g.basketW + 6, 10, 5);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [isOpen, onHarvestComplete, onPlaySound, phase, playMode]);

  if (!isOpen) return null;

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    gameRef.current.targetX = relX;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-[#fffdf7] border-2 border-amber-500 shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-[#b45309] via-[#d97706] to-[#15803d] text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐝</span>
            <div>
              <h2 className="text-base sm:text-lg font-black font-storybook leading-none">
                Dodge the Bees &amp; Gather Honey!
              </h2>
              <p className="text-[11px] text-amber-100 mt-0.5">
                Slide or tap arrows to catch {TARGET_HONEY} honey drops while dodging buzzing bees!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bee dodge mini-game"
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live HUD */}
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-black tabular-nums">
          <div className="flex items-center gap-1 text-rose-600">
            {Array.from({ length: playMode === 'toddler' ? 4 : 3 }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  idx < hearts ? 'fill-rose-500 text-rose-600' : 'text-stone-300'
                }`}
              />
            ))}
          </div>

          <span className="text-amber-900">
            🍯 {honeyCaught} / {TARGET_HONEY} Honey
          </span>

          <span className="text-emerald-800">⏱️ {timeLeft}s</span>
        </div>

        {/* Arena or Result View */}
        {phase === 'PLAYING' ? (
          <div className="p-3 sm:p-4 space-y-3">
            <p className="text-center text-xs font-extrabold text-amber-900">{statusNote}</p>

            <div className="relative rounded-2xl overflow-hidden border-2 border-amber-300 shadow-inner bg-amber-50">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerMove}
                onPointerMove={handlePointerMove}
                className="w-full h-auto block touch-none cursor-ew-resize"
              />
            </div>

            {/* Toddler-Friendly Tap Left / Right Controls */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onPointerDown={() => {
                  gameRef.current.keys.left = true;
                }}
                onPointerUp={() => {
                  gameRef.current.keys.left = false;
                }}
                onPointerLeave={() => {
                  gameRef.current.keys.left = false;
                }}
                className="py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 active:bg-amber-300 border-2 border-amber-400 text-[#3b2014] font-black text-sm flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Move Left</span>
              </button>
              <button
                type="button"
                onPointerDown={() => {
                  gameRef.current.keys.right = true;
                }}
                onPointerUp={() => {
                  gameRef.current.keys.right = false;
                }}
                onPointerLeave={() => {
                  gameRef.current.keys.right = false;
                }}
                className="py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 active:bg-amber-300 border-2 border-amber-400 text-[#3b2014] font-black text-sm flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                <span>Move Right</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center space-y-4">
            <div className="text-5xl">
              {(finalResult?.honeyCollected || 0) >= 2 ? '🍯👑' : '🐝'}
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black font-storybook text-[#38210f]">
                {(finalResult?.honeyCollected || 0) >= 2
                  ? 'Sweet Safe Honey Harvest!'
                  : (finalResult?.honeyCollected || 0) > 0
                  ? 'Nice Honey Catch!'
                  : 'Whoa, Busy Bees!'}
              </h3>
              <p className="text-sm text-[#634326]">
                {(finalResult?.honeyCollected || 0) > 0
                  ? `You dodged the bees and brought back golden honey for K. K.'s Café!`
                  : `Those bees were speedy! Try again to fill your honey basket!`}
              </p>
            </div>

            {(finalResult?.honeyCollected || 0) > 0 && (
              <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-sm font-black text-amber-900 tabular-nums">
                <span>+{finalResult?.honeyCollected} 🍯 Clover Honey</span>
                {(finalResult?.combCollected || 0) > 0 && (
                  <span>+{finalResult?.combCollected} 🐝 Honeycomb</span>
                )}
                {(finalResult?.starsEarned || 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-emerald-800">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    +{finalResult?.starsEarned} Stars
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 max-w-sm mx-auto">
              <button
                type="button"
                onClick={resetGame}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm cursor-pointer"
              >
                Back to Farm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
