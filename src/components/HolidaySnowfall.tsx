import React, { useEffect, useRef } from 'react';
import { HolidayParticleKind } from '../constants/holidayThemes';

interface HolidaySnowfallProps {
  enabled?: boolean;
  particleKind?: HolidayParticleKind;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  swaySpeed: number;
  swayOffset: number;
  spin: number;
  spinSpeed: number;
  color: string;
}

const PALETTES: Record<HolidayParticleKind, string[]> = {
  snow: ['255, 255, 255'],
  hearts: ['244, 63, 94', '236, 72, 153', '251, 113, 133'],
  leaves: ['234, 88, 12', '217, 119, 6', '180, 83, 9', '159, 18, 57'],
  sparkles: ['251, 191, 36', '245, 158, 11', '99, 102, 241', '239, 68, 68'],
  clovers: ['16, 185, 129', '5, 150, 105', '245, 158, 11'],
  petals: ['244, 114, 182', '192, 132, 252', '253, 224, 71', '110, 231, 183'],
  none: [],
};

export const HolidaySnowfall: React.FC<HolidaySnowfallProps> = ({
  enabled = true,
  particleKind = 'snow',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isActive = enabled && particleKind !== 'none';

  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const palette = PALETTES[particleKind] || PALETTES.snow;
    const count = Math.min(particleKind === 'snow' ? 48 : 32, Math.max(16, Math.floor(width / 34)));

    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: particleKind === 'snow' ? 1.8 + Math.random() * 2.8 : 4 + Math.random() * 4.5,
      speed: particleKind === 'sparkles' ? 0.45 + Math.random() * 0.9 : 0.65 + Math.random() * 1.25,
      opacity: particleKind === 'snow' ? 0.35 + Math.random() * 0.45 : 0.32 + Math.random() * 0.38,
      swaySpeed: 0.9 + Math.random() * 1.4,
      swayOffset: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.03,
      color: palette[idx % palette.length] || '255, 255, 255',
    }));

    let t = 0;
    const drawHeart = (size: number) => {
      const s = size * 0.65;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(s * 0.6, -s * 0.5, s * 1.4, s * 0.35, 0, s * 1.3);
      ctx.bezierCurveTo(-s * 1.4, s * 0.35, -s * 0.6, -s * 0.5, 0, s * 0.4);
      ctx.fill();
    };

    const drawStar = (size: number) => {
      const r = size * 0.85;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const angle = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        ctx.lineTo(Math.cos(angle + Math.PI / 4) * (r * 0.35), Math.sin(angle + Math.PI / 4) * (r * 0.35));
      }
      ctx.closePath();
      ctx.fill();
    };

    const drawLeafOrPetal = (size: number) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.8, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawClover = (size: number) => {
      const r = size * 0.42;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      t += 0.016;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speed;
        p.x += Math.sin(t * p.swaySpeed + p.swayOffset) * 0.55;
        p.spin += p.spinSpeed;

        if (p.y > height + 14) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x > width + 14) p.x = -14;
        if (p.x < -14) p.x = width + 14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;

        if (particleKind === 'snow') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (particleKind === 'hearts') {
          drawHeart(p.size);
        } else if (particleKind === 'sparkles') {
          drawStar(p.size);
        } else if (particleKind === 'clovers') {
          drawClover(p.size);
        } else {
          drawLeafOrPetal(p.size);
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isActive, particleKind]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-30 opacity-75 no-print"
      aria-hidden="true"
    />
  );
};

