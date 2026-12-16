import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface Dropper {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'puppy' | 'bunny' | 'acorn';
  bounced: boolean;
}

export const AnimalRescue: React.FC<GameEngineProps> = ({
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
    trampX: 300,
    drops: [] as Dropper[],
    spawnTimer: 0.7,
    lives: 3,
    score: 0,
    level: 1,
    alive: true,
  });

  const resetGame = () => {
    stateRef.current = {
      trampX: 300,
      drops: [],
      spawnTimer: 0.7,
      lives: 3,
      score: 0,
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

    const W = 720;
    const H = 440;
    const wagonX = 630;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        s.trampX = Math.max(70, Math.min(W - 150, s.trampX + dir * 440 * dt));

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const isAcorn = Math.random() > 0.78;
          s.drops.push({
            x: 70 + Math.random() * 440,
            y: -25,
            vx: 0,
            vy: isAcorn ? 185 + s.level * 18 : 115 + s.level * 14,
            kind: isAcorn ? 'acorn' : Math.random() > 0.5 ? 'puppy' : 'bunny',
            bounced: false,
          });
          s.spawnTimer = Math.max(0.7, 1.8 - s.level * 0.12);
        }

        for (let i = s.drops.length - 1; i >= 0; i--) {
          const d = s.drops[i];
          if (d.bounced) {
            d.vy += 640 * dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            // Reached rescue wagon
            if (d.x >= wagonX - 50 && d.y >= H - 90) {
              s.score += 60;
              soundFX.playCoin();
              onScoreChange(s.score);
              const nextLvl = Math.floor(s.score / 360) + 1;
              if (nextLvl !== s.level) {
                s.level = nextLvl;
                onLevelChange(nextLvl);
                soundFX.playWin();
              }
              s.drops.splice(i, 1);
              continue;
            }
          } else {
            d.y += d.vy * dt;
          }

          // Trampoline bounce
          if (!d.bounced && d.y >= H - 62 && d.y <= H - 34 && Math.abs(d.x - s.trampX) < 62) {
            if (d.kind === 'acorn') {
              s.lives -= 1;
              soundFX.playHit();
              s.drops.splice(i, 1);
              if (s.lives <= 0) {
                s.alive = false;
                soundFX.playGameOver();
                onGameOver(s.score, s.level);
              }
              continue;
            }
            d.bounced = true;
            const distToWagon = wagonX - d.x;
            d.vy = -430;
            d.vx = distToWagon * 0.85;
            soundFX.playJump();
            continue;
          }

          // Missed animal
          if (d.y > H + 30) {
            if (d.kind !== 'acorn') {
              s.lives -= 1;
              soundFX.playHit();
              if (s.lives <= 0) {
                s.alive = false;
                soundFX.playGameOver();
                onGameOver(s.score, s.level);
              }
            }
            s.drops.splice(i, 1);
          }
        }
      }

      // Sunny meadow background
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#7dd3fc');
      sky.addColorStop(1, '#dcfce7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, H - 38, W, 38);

      // Lives
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Hearts: ${'♥'.repeat(Math.max(0, s.lives))}`, 18, 30);

      // Rescue Wagon
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.roundRect(wagonX - 45, H - 86, 96, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RESCUE', wagonX + 3, H - 56);

      // Trampoline
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.roundRect(s.trampX - 56, H - 54, 112, 16, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Droppers
      for (const d of s.drops) {
        if (d.kind === 'acorn') {
          ctx.fillStyle = '#78350f';
          ctx.beginPath();
          ctx.arc(d.x, d.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', d.x, d.y + 5);
        } else {
          // Parachute
          if (!d.bounced) {
            ctx.fillStyle = d.kind === 'puppy' ? '#ef4444' : '#ec4899';
            ctx.beginPath();
            ctx.arc(d.x, d.y - 24, 24, Math.PI, 0);
            ctx.fill();
          }
          ctx.fillStyle = d.kind === 'puppy' ? '#fde68a' : '#ffffff';
          ctx.beginPath();
          ctx.arc(d.x, d.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  const moveTramp = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 720;
    stateRef.current.trampX = Math.max(70, Math.min(570, x));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-3">
      <canvas
        ref={canvasRef}
        width={720}
        height={440}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') moveTramp(e.clientX);
        }}
        onPointerDown={(e) => moveTramp(e.clientX)}
        className="max-h-[62vh] w-full max-w-3xl rounded-2xl shadow-lg touch-none cursor-ew-resize"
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
