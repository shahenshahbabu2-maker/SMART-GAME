import React, { useEffect, useRef } from 'react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';

interface FlyingItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  kind: 'watermelon' | 'orange' | 'apple' | 'pineapple' | 'bomb';
  sliced: boolean;
  rot: number;
}

interface HalfPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  radius: number;
  alpha: number;
}

const FRUIT_COLORS: Record<string, string> = {
  watermelon: '#ef4444',
  orange: '#f97316',
  apple: '#22c55e',
  pineapple: '#facc15',
  bomb: '#0f172a',
};

export const FruitSlice: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ down: boolean; trail: { x: number; y: number }[] }>({
    down: false,
    trail: [],
  });
  const stateRef = useRef({
    items: [] as FlyingItem[],
    halves: [] as HalfPiece[],
    spawnTimer: 0.5,
    score: 0,
    lives: 3,
    level: 1,
    alive: true,
  });

  const resetGame = () => {
    stateRef.current = {
      items: [],
      halves: [],
      spawnTimer: 0.4,
      score: 0,
      lives: 3,
      level: 1,
      alive: true,
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 680;
    const H = 480;
    let rafId = 0;
    let last = performance.now();

    const sliceAt = (x: number, y: number) => {
      const s = stateRef.current;
      if (!isPlaying || isPaused || !s.alive) return;
      for (const item of s.items) {
        if (item.sliced) continue;
        if (Math.hypot(item.x - x, item.y - y) < item.radius + 14) {
          item.sliced = true;
          if (item.kind === 'bomb') {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(s.score, s.level);
            return;
          }
          s.score += 25;
          soundFX.playPop();
          onScoreChange(s.score);
          const nextLvl = Math.floor(s.score / 250) + 1;
          if (nextLvl !== s.level) {
            s.level = nextLvl;
            onLevelChange(nextLvl);
          }
          const col = FRUIT_COLORS[item.kind];
          s.halves.push(
            { x: item.x, y: item.y, vx: item.vx - 80, vy: item.vy - 40, color: col, radius: item.radius * 0.75, alpha: 1 },
            { x: item.x, y: item.y, vx: item.vx + 80, vy: item.vy - 40, color: col, radius: item.radius * 0.75, alpha: 1 }
          );
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const wave = 1 + Math.floor(Math.random() * Math.min(4, 1 + Math.floor(s.level / 2)));
          for (let i = 0; i < wave; i++) {
            const kinds: FlyingItem['kind'][] = ['watermelon', 'orange', 'apple', 'pineapple', 'bomb'];
            const kind = Math.random() > 0.82 ? 'bomb' : kinds[Math.floor(Math.random() * 4)];
            const x = 100 + Math.random() * (W - 200);
            s.items.push({
              x,
              y: H + 30,
              vx: (W / 2 - x) * (0.4 + Math.random() * 0.6),
              vy: -(520 + Math.random() * 160),
              radius: kind === 'watermelon' ? 30 : 24,
              kind,
              sliced: false,
              rot: Math.random() * Math.PI,
            });
          }
          s.spawnTimer = Math.max(0.6, 1.5 - s.level * 0.1);
        }

        s.items = s.items.filter((item) => {
          item.vy += 580 * dt;
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          item.rot += dt * 3;
          if (item.sliced) return false;
          if (item.y > H + 60 && item.vy > 0) {
            if (item.kind !== 'bomb') {
              s.lives -= 1;
              soundFX.playHit();
              if (s.lives <= 0) {
                s.alive = false;
                soundFX.playGameOver();
                onGameOver(s.score, s.level);
              }
            }
            return false;
          }
          return true;
        });

        s.halves = s.halves.filter((h) => {
          h.vy += 650 * dt;
          h.x += h.vx * dt;
          h.y += h.vy * dt;
          h.alpha -= dt * 1.1;
          return h.alpha > 0;
        });

        if (pointerRef.current.down && pointerRef.current.trail.length > 0) {
          const tip = pointerRef.current.trail[pointerRef.current.trail.length - 1];
          sliceAt(tip.x, tip.y);
        }
        if (pointerRef.current.trail.length > 10) {
          pointerRef.current.trail.shift();
        }
      }

      // Wooden dojo background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#78350f');
      bg.addColorStop(1, '#451a03');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Plank lines
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 3;
      for (let y = 60; y < H; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Lives indicator on canvas
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Lives: ${'♥'.repeat(Math.max(0, s.lives))}`, 18, 30);

      // Sliced halves
      for (const h of s.halves) {
        ctx.globalAlpha = Math.max(0, h.alpha);
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Flying fruits & bombs
      for (const item of s.items) {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rot);
        if (item.kind === 'bomb') {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, -item.radius - 4, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = FRUIT_COLORS[item.kind];
          ctx.beginPath();
          ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.beginPath();
          ctx.arc(-6, -6, item.radius * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Blade trail
      const trail = pointerRef.current.trail;
      if (trail.length > 1) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 680,
      y: ((clientY - rect.top) / rect.height) * 480,
    };
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={680}
        height={480}
        onPointerDown={(e) => {
          pointerRef.current.down = true;
          pointerRef.current.trail = [toCanvasCoords(e.clientX, e.clientY)];
        }}
        onPointerMove={(e) => {
          if (!pointerRef.current.down) return;
          pointerRef.current.trail.push(toCanvasCoords(e.clientX, e.clientY));
        }}
        onPointerUp={() => {
          pointerRef.current.down = false;
          pointerRef.current.trail = [];
        }}
        onPointerLeave={() => {
          pointerRef.current.down = false;
          pointerRef.current.trail = [];
        }}
        className="max-h-[70vh] w-full max-w-3xl rounded-2xl shadow-lg touch-none cursor-crosshair"
      />
      <p className="text-xs text-slate-400">Swipe or drag across fruits to slice — avoid bombs!</p>
    </div>
  );
};
