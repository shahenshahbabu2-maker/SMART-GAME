import React, { useEffect, useRef } from 'react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';

interface SkyItem {
  x: number;
  y: number;
  r: number;
  kind: 'ring' | 'storm';
  collected: boolean;
}

export const SkyFlyingAdventure: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const thrustRef = useRef(false);
  const stateRef = useRef({
    py: 210,
    vy: 0,
    speed: 245,
    items: [] as SkyItem[],
    spawnTimer: 0.7,
    score: 0,
    level: 1,
    alive: true,
    clouds: Array.from({ length: 6 }, (_, i) => ({ x: i * 140, y: 60 + (i % 3) * 110 })),
  });

  const resetGame = () => {
    stateRef.current = {
      py: 210,
      vy: 0,
      speed: 245,
      items: [],
      spawnTimer: 0.6,
      score: 0,
      level: 1,
      alive: true,
      clouds: Array.from({ length: 6 }, (_, i) => ({ x: i * 140, y: 60 + (i % 3) * 110 })),
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        thrustRef.current = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        thrustRef.current = false;
      }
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

    const W = 720;
    const H = 440;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        if (thrustRef.current) {
          s.vy = Math.max(-290, s.vy - 960 * dt);
        } else {
          s.vy = Math.min(340, s.vy + 680 * dt);
        }
        s.py += s.vy * dt;

        if (s.py < 24 || s.py > H - 24) {
          s.alive = false;
          soundFX.playGameOver();
          onGameOver(Math.floor(s.score), s.level);
        }

        const prevInt = Math.floor(s.score);
        s.score += dt * 15;
        const nextInt = Math.floor(s.score);
        if (nextInt !== prevInt) onScoreChange(nextInt);

        const nextLvl = Math.floor(s.score / 260) + 1;
        if (nextLvl !== s.level) {
          s.level = nextLvl;
          s.speed = 245 + (nextLvl - 1) * 32;
          onLevelChange(nextLvl);
          soundFX.playWin();
        }

        for (const c of s.clouds) {
          c.x -= s.speed * 0.4 * dt;
          if (c.x < -80) c.x = W + 80;
        }

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const isStorm = Math.random() > 0.45;
          s.items.push({
            x: W + 40,
            y: 60 + Math.random() * (H - 120),
            r: isStorm ? 26 : 30,
            kind: isStorm ? 'storm' : 'ring',
            collected: false,
          });
          s.spawnTimer = Math.max(0.55, 1.15 - s.level * 0.07);
        }

        for (let i = s.items.length - 1; i >= 0; i--) {
          const it = s.items[i];
          it.x -= s.speed * dt;
          const dist = Math.hypot(it.x - 130, it.y - s.py);
          if (it.kind === 'ring' && !it.collected && dist < it.r + 14) {
            it.collected = true;
            s.score += 55;
            soundFX.playCoin();
            onScoreChange(Math.floor(s.score));
          } else if (it.kind === 'storm' && dist < it.r + 12) {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(Math.floor(s.score), s.level);
          }
          if (it.x < -60) s.items.splice(i, 1);
        }
      }

      // Draw Sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Fluffy clouds
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (const c of s.clouds) {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 46, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rings & Storms
      for (const it of s.items) {
        if (it.kind === 'ring') {
          ctx.strokeStyle = it.collected ? 'rgba(250,204,21,0.35)' : '#facc15';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.ellipse(it.x, it.y, 12, it.r, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡', it.x, it.y + 1);
        }
      }

      // Cartoon Biplane
      ctx.save();
      ctx.translate(130, s.py);
      ctx.rotate(Math.max(-0.45, Math.min(0.45, s.vy * 0.0014)));
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(-24, -12, 48, 24, 10);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(-8, -22, 22, 10, 5);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(4, -10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(24, -18, 5, 36);
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={720}
        height={440}
        onPointerDown={() => (thrustRef.current = true)}
        onPointerUp={() => (thrustRef.current = false)}
        onPointerLeave={() => (thrustRef.current = false)}
        className="max-h-[68vh] w-full max-w-3xl rounded-2xl shadow-lg touch-none cursor-pointer"
      />
      <p className="text-xs text-slate-400">Hold Space, Tap, or Hold Canvas to climb — fly through gold rings!</p>
    </div>
  );
};
