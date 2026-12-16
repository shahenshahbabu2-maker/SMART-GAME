import React, { useEffect, useRef } from 'react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Enemy {
  x: number;
  y: number;
  vy: number;
  vx: number;
  hp: number;
  radius: number;
  kind: 'meteor' | 'alien';
  color: string;
}

export const SpaceShooter: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false, up: false, down: false });
  const stateRef = useRef({
    px: 220,
    py: 530,
    bullets: [] as Bullet[],
    enemies: [] as Enemy[],
    fireCooldown: 0,
    spawnTimer: 0.6,
    tripleTimer: 0,
    score: 0,
    level: 1,
    alive: true,
    stars: Array.from({ length: 45 }, () => ({
      x: Math.random() * 440,
      y: Math.random() * 600,
      sp: 40 + Math.random() * 90,
    })),
  });

  const resetGame = () => {
    stateRef.current.px = 220;
    stateRef.current.py = 530;
    stateRef.current.bullets = [];
    stateRef.current.enemies = [];
    stateRef.current.fireCooldown = 0;
    stateRef.current.spawnTimer = 0.5;
    stateRef.current.tripleTimer = 0;
    stateRef.current.score = 0;
    stateRef.current.level = 1;
    stateRef.current.alive = true;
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
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inputRef.current.down = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inputRef.current.down = false;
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
    const H = 600;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        const dx = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        const dy = (inputRef.current.down ? 1 : 0) - (inputRef.current.up ? 1 : 0);
        s.px = Math.max(26, Math.min(W - 26, s.px + dx * 310 * dt));
        s.py = Math.max(80, Math.min(H - 36, s.py + dy * 310 * dt));

        // Auto-fire plasma lasers
        s.fireCooldown -= dt;
        if (s.fireCooldown <= 0) {
          s.bullets.push({ x: s.px, y: s.py - 22, vx: 0, vy: -560 });
          if (s.level >= 2) {
            s.bullets.push({ x: s.px - 14, y: s.py - 12, vx: -55, vy: -540 });
            s.bullets.push({ x: s.px + 14, y: s.py - 12, vx: 55, vy: -540 });
          }
          soundFX.playShoot();
          s.fireCooldown = Math.max(0.14, 0.24 - s.level * 0.015);
        }

        // Spawn enemies
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const isAlien = Math.random() > 0.45;
          s.enemies.push({
            x: 34 + Math.random() * (W - 68),
            y: -30,
            vy: 110 + s.level * 24 + Math.random() * 55,
            vx: isAlien ? (Math.random() > 0.5 ? 70 : -70) : 0,
            hp: isAlien ? 2 : 1,
            radius: isAlien ? 20 : 24,
            kind: isAlien ? 'alien' : 'meteor',
            color: isAlien ? '#a855f7' : '#f97316',
          });
          s.spawnTimer = Math.max(0.32, 0.85 - s.level * 0.06);
        }

        // Move bullets
        s.bullets = s.bullets.filter((b) => {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          return b.y > -20;
        });

        // Move enemies & collisions
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.x < e.radius || e.x > W - e.radius) e.vx *= -1;

          // Bullet hit
          let destroyed = false;
          for (let j = s.bullets.length - 1; j >= 0; j--) {
            const b = s.bullets[j];
            if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + 8) {
              s.bullets.splice(j, 1);
              e.hp -= 1;
              if (e.hp <= 0) {
                destroyed = true;
                s.score += e.kind === 'alien' ? 40 : 25;
                soundFX.playPop();
                onScoreChange(s.score);
                const nextLvl = Math.floor(s.score / 350) + 1;
                if (nextLvl !== s.level) {
                  s.level = nextLvl;
                  onLevelChange(nextLvl);
                  soundFX.playWin();
                }
                break;
              }
            }
          }
          if (destroyed) {
            s.enemies.splice(i, 1);
            continue;
          }

          // Player collision
          if (Math.hypot(e.x - s.px, e.y - s.py) < e.radius + 18) {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(s.score, s.level);
            break;
          }

          if (e.y > H + 40) s.enemies.splice(i, 1);
        }
      }

      // Starfield background
      ctx.fillStyle = '#090d1f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      for (const st of s.stars) {
        if (isPlaying && !isPaused) {
          st.y += st.sp * dt;
          if (st.y > H) {
            st.y = 0;
            st.x = Math.random() * W;
          }
        }
        ctx.fillRect(st.x, st.y, 2, 2);
      }

      // Bullets
      ctx.fillStyle = '#38bdf8';
      for (const b of s.bullets) {
        ctx.beginPath();
        ctx.roundRect(b.x - 3, b.y - 10, 6, 18, 3);
        ctx.fill();
      }

      // Enemies
      for (const e of s.enemies) {
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        if (e.kind === 'alien') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(e.x - 6, e.y - 3, 3.5, 0, Math.PI * 2);
          ctx.arc(e.x + 6, e.y - 3, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Starhawk Player Ship
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(s.px, s.py - 24);
      ctx.lineTo(s.px - 22, s.py + 18);
      ctx.lineTo(s.px, s.py + 8);
      ctx.lineTo(s.px + 22, s.py + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(s.px, s.py - 4, 6, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  const moveWithPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    stateRef.current.px = Math.max(26, Math.min(414, ((clientX - rect.left) / rect.width) * 440));
    stateRef.current.py = Math.max(80, Math.min(564, ((clientY - rect.top) / rect.height) * 600));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={440}
        height={600}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') moveWithPointer(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => moveWithPointer(e.clientX, e.clientY)}
        className="max-h-[70vh] w-auto max-w-full rounded-2xl shadow-lg touch-none cursor-crosshair"
      />
      <p className="text-xs text-slate-400">Drag finger or use Arrow Keys / WASD to pilot — auto-fire active!</p>
    </div>
  );
};
