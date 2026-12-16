import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface BambooPlat {
  x: number;
  y: number;
  w: number;
  spring: boolean;
  moving: boolean;
  vx: number;
}

interface Banana {
  x: number;
  y: number;
  taken: boolean;
}

export const FunnyMonkeyJump: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false });
  const stateRef = useRef({
    mx: 220,
    my: 500,
    vx: 0,
    vy: -540,
    score: 0,
    maxClimb: 0,
    level: 1,
    alive: true,
    platforms: [] as BambooPlat[],
    bananas: [] as Banana[],
  });

  const initWorld = () => {
    const plats: BambooPlat[] = [{ x: 140, y: 560, w: 160, spring: false, moving: false, vx: 0 }];
    const bananas: Banana[] = [];
    for (let i = 1; i < 12; i++) {
      const x = 30 + Math.random() * 290;
      const y = 560 - i * 54;
      plats.push({
        x,
        y,
        w: 92,
        spring: i % 5 === 0,
        moving: i % 4 === 0,
        vx: 70,
      });
      if (i % 2 === 0) {
        bananas.push({ x: x + 46, y: y - 28, taken: false });
      }
    }
    stateRef.current = {
      mx: 220,
      my: 510,
      vx: 0,
      vy: -540,
      score: 0,
      maxClimb: 0,
      level: 1,
      alive: true,
      platforms: plats,
      bananas,
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    initWorld();
  }, [resetSignal]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 440;
    const H = 620;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        s.vx = dir * 320;
        s.mx += s.vx * dt;
        if (s.mx < -20) s.mx = W + 20;
        if (s.mx > W + 20) s.mx = -20;

        const prevY = s.my;
        s.vy += 1100 * dt;
        s.my += s.vy * dt;

        // Moving platforms
        for (const p of s.platforms) {
          if (p.moving) {
            p.x += p.vx * dt;
            if (p.x < 10 || p.x + p.w > W - 10) p.vx *= -1;
          }
        }

        // Bounce check
        if (s.vy > 0) {
          for (const p of s.platforms) {
            if (
              s.mx + 16 > p.x &&
              s.mx - 16 < p.x + p.w &&
              prevY + 22 <= p.y + 8 &&
              s.my + 22 >= p.y
            ) {
              s.vy = p.spring ? -780 : -560;
              soundFX.playJump();
              break;
            }
          }
        }

        // Camera scroll upward
        if (s.my < H * 0.42) {
          const shift = H * 0.42 - s.my;
          s.my = H * 0.42;
          s.maxClimb += shift;
          const climbScore = Math.floor(s.maxClimb / 4);
          if (climbScore > s.score) {
            s.score = climbScore;
            onScoreChange(s.score);
          }
          const nextLvl = Math.floor(s.score / 350) + 1;
          if (nextLvl !== s.level) {
            s.level = nextLvl;
            onLevelChange(nextLvl);
            soundFX.playWin();
          }

          for (const p of s.platforms) p.y += shift;
          for (const b of s.bananas) b.y += shift;

          // Recycle platforms above screen
          s.platforms = s.platforms.filter((p) => p.y < H + 30);
          while (s.platforms.length < 12) {
            const topY = Math.min(...s.platforms.map((p) => p.y));
            const nx = 20 + Math.random() * (W - 130);
            const ny = topY - (48 + Math.random() * 24);
            const w = Math.max(66, 98 - s.level * 4);
            s.platforms.push({
              x: nx,
              y: ny,
              w,
              spring: Math.random() > 0.82,
              moving: Math.random() < Math.min(0.55, 0.15 + s.level * 0.08),
              vx: (70 + s.level * 12) * (Math.random() > 0.5 ? 1 : -1),
            });
            if (Math.random() > 0.45) {
              s.bananas.push({ x: nx + w / 2, y: ny - 26, taken: false });
            }
          }
        }

        // Bananas
        s.bananas = s.bananas.filter((b) => {
          if (!b.taken && Math.hypot(b.x - s.mx, b.y - s.my) < 32) {
            b.taken = true;
            s.score += 35;
            soundFX.playCoin();
            onScoreChange(s.score);
            return false;
          }
          return b.y < H + 30;
        });

        // Fall out
        if (s.my > H + 40) {
          s.alive = false;
          soundFX.playGameOver();
          onGameOver(s.score, s.level);
        }
      }

      // Draw sky & bamboo background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Bamboo side stalks
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 14, H);
      ctx.fillRect(W - 14, 0, 14, H);

      // Platforms
      for (const p of s.platforms) {
        ctx.fillStyle = p.spring ? '#f59e0b' : p.moving ? '#0284c7' : '#22c55e';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 16, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Bananas
      for (const b of s.bananas) {
        if (b.taken) continue;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 11, 0.2 * Math.PI, 1.3 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Cartoon Monkey
      // Ears
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(s.mx - 18, s.my - 4, 8, 0, Math.PI * 2);
      ctx.arc(s.mx + 18, s.my - 4, 8, 0, Math.PI * 2);
      ctx.fill();
      // Body & Face
      ctx.beginPath();
      ctx.arc(s.mx, s.my, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(s.mx, s.my + 4, 13, 0, Math.PI * 2);
      ctx.fill();
      // Bandana
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(s.mx - 16, s.my - 17, 32, 7);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s.mx - 6, s.my - 3, 3, 0, Math.PI * 2);
      ctx.arc(s.mx + 6, s.my - 3, 3, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-3">
      <canvas
        ref={canvasRef}
        width={440}
        height={620}
        className="max-h-[68vh] w-auto max-w-full rounded-2xl shadow-lg bg-sky-400"
      />
      <div className="flex items-center justify-center gap-4 w-full max-w-xs">
        <TouchHoldButton
          ariaLabel="Move Left"
          label={<ArrowLeft className="w-6 h-6" />}
          onPressStart={() => (inputRef.current.left = true)}
          onPressEnd={() => (inputRef.current.left = false)}
          className="flex-1 bg-slate-800 text-white"
        />
        <TouchHoldButton
          ariaLabel="Move Right"
          label={<ArrowRight className="w-6 h-6" />}
          onPressStart={() => (inputRef.current.right = true)}
          onPressEnd={() => (inputRef.current.right = false)}
          className="flex-1 bg-slate-800 text-white"
        />
      </div>
    </div>
  );
};
