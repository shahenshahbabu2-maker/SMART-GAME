import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface Obstacle {
  x: number;
  w: number;
  h: number;
  flying: boolean;
}

interface Star {
  x: number;
  y: number;
  collected: boolean;
}

export const EndlessRunner: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    py: 320,
    vy: 0,
    jumpsLeft: 2,
    sliding: false,
    slideTimer: 0,
    speed: 350,
    score: 0,
    level: 1,
    alive: true,
    obstacles: [] as Obstacle[],
    stars: [] as Star[],
    spawnTimer: 0.9,
  });

  const groundY = 360;

  const resetGame = () => {
    stateRef.current = {
      py: groundY,
      vy: 0,
      jumpsLeft: 2,
      sliding: false,
      slideTimer: 0,
      speed: 350,
      score: 0,
      level: 1,
      alive: true,
      obstacles: [],
      stars: [],
      spawnTimer: 0.9,
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  const triggerJump = () => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive) return;
    if (s.jumpsLeft > 0) {
      s.vy = -530;
      s.jumpsLeft -= 1;
      s.sliding = false;
      soundFX.playJump();
    }
  };

  const triggerSlide = (active: boolean) => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive) return;
    s.sliding = active;
    if (active && s.py < groundY) {
      s.vy = Math.max(s.vy, 420);
    }
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) triggerJump();
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        triggerSlide(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        triggerSlide(false);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [isPlaying, isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 440;
    let rafId = 0;
    let last = performance.now();
    let bgScroll = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        bgScroll = (bgScroll + s.speed * dt) % 10000;
        s.vy += 1450 * dt;
        s.py += s.vy * dt;
        if (s.py >= groundY) {
          s.py = groundY;
          s.vy = 0;
          s.jumpsLeft = 2;
        }

        const prevInt = Math.floor(s.score);
        s.score += dt * 22;
        const nextInt = Math.floor(s.score);
        if (nextInt !== prevInt) onScoreChange(nextInt);

        const nextLvl = Math.floor(s.score / 250) + 1;
        if (nextLvl !== s.level) {
          s.level = nextLvl;
          s.speed = 350 + (nextLvl - 1) * 40;
          onLevelChange(nextLvl);
          soundFX.playWin();
        }

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const flying = Math.random() > 0.65;
          s.obstacles.push({
            x: W + 40,
            w: flying ? 46 : 36,
            h: flying ? 34 : 44 + Math.random() * 24,
            flying,
          });
          if (Math.random() > 0.35) {
            s.stars.push({
              x: W + 55,
              y: flying ? groundY - 125 : groundY - 95,
              collected: false,
            });
          }
          s.spawnTimer = Math.max(0.65, 1.35 - s.level * 0.08 + Math.random() * 0.35);
        }

        const playerH = s.sliding && s.py >= groundY - 4 ? 26 : 50;
        const playerTop = s.py - playerH;
        const playerLeft = 96;
        const playerRight = 128;

        s.stars = s.stars.filter((st) => {
          st.x -= s.speed * dt;
          if (!st.collected && Math.hypot(st.x - 112, st.y - (s.py - playerH / 2)) < 32) {
            st.collected = true;
            s.score += 40;
            soundFX.playCoin();
            onScoreChange(Math.floor(s.score));
            return false;
          }
          return st.x > -30;
        });

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const o = s.obstacles[i];
          o.x -= s.speed * dt;
          const obsTop = o.flying ? groundY - 72 : groundY - o.h;
          const obsBot = o.flying ? groundY - 38 : groundY;
          if (
            playerRight > o.x + 4 &&
            playerLeft < o.x + o.w - 4 &&
            s.py > obsTop + 4 &&
            playerTop < obsBot - 4
          ) {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(Math.floor(s.score), s.level);
          }
          if (o.x + o.w < -40) s.obstacles.splice(i, 1);
        }
      }

      // Draw skyline
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Parallax buildings
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      for (let i = 0; i < 8; i++) {
        const bx = i * 120 - ((bgScroll * 0.3) % 120);
        const bh = 90 + ((i * 53) % 110);
        ctx.fillRect(bx, groundY - bh, 84, bh);
      }

      // Rooftop track
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, groundY, W, 6);

      // Stars
      for (const st of s.stars) {
        if (st.collected) continue;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Obstacles
      for (const o of s.obstacles) {
        const oy = o.flying ? groundY - 72 : groundY - o.h;
        ctx.fillStyle = o.flying ? '#a855f7' : '#f97316';
        ctx.beginPath();
        ctx.roundRect(o.x, oy, o.w, o.h, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Runner hero
      const pH = s.sliding && s.py >= groundY - 4 ? 26 : 50;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(96, s.py - pH, 32, pH, 10);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(114, s.py - pH - 8, 12, 0, Math.PI * 2);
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
        width={720}
        height={440}
        className="max-h-[62vh] w-full max-w-3xl rounded-2xl shadow-lg bg-sky-600"
      />
      <div className="flex items-center justify-center gap-4 w-full max-w-md">
        <TouchHoldButton
          ariaLabel="Slide"
          label={
            <span className="flex items-center gap-1.5 px-4">
              <ArrowDown className="w-5 h-5" />
              <span>Slide</span>
            </span>
          }
          onPressStart={() => triggerSlide(true)}
          onPressEnd={() => triggerSlide(false)}
          className="flex-1 bg-slate-800 text-white"
        />
        <TouchHoldButton
          ariaLabel="Jump"
          label={
            <span className="flex items-center gap-1.5 px-4">
              <ArrowUp className="w-5 h-5" />
              <span>Jump (x2)</span>
            </span>
          }
          onPressStart={triggerJump}
          onPressEnd={() => {}}
          className="flex-1 bg-orange-500 text-white"
        />
      </div>
    </div>
  );
};
