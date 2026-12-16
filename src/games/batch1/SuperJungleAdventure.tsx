import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
}

interface Bug {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  vx: number;
  alive: boolean;
}

function buildLevel(level: number) {
  const length = 1800 + level * 350;
  const platforms: Platform[] = [
    { x: 0, y: 360, w: 380, h: 80 },
  ];
  const coins: Coin[] = [];
  const bugs: Bug[] = [];

  let cursorX = 420;
  while (cursorX < length - 320) {
    const gap = 75 + Math.random() * 55;
    cursorX += gap;
    const width = 150 + Math.random() * 140;
    const y = 260 + Math.sin(cursorX * 0.01 + level) * 70;
    platforms.push({ x: cursorX, y, w: width, h: 24 });

    // Coins above platform
    const count = 2 + Math.floor(Math.random() * 3);
    for (let c = 0; c < count; c++) {
      coins.push({
        x: cursorX + 35 + c * 36,
        y: y - 42,
        collected: false,
      });
    }

    // Bug enemy on wider platforms
    if (width > 190 && Math.random() > 0.35) {
      bugs.push({
        x: cursorX + width * 0.5,
        y: y - 16,
        minX: cursorX + 20,
        maxX: cursorX + width - 20,
        vx: (65 + level * 15) * (Math.random() > 0.5 ? 1 : -1),
        alive: true,
      });
    }
    cursorX += width;
  }

  // Goal temple platform
  platforms.push({ x: length - 240, y: 320, w: 280, h: 120 });

  return { platforms, coins, bugs, goalX: length - 120, goalY: 260 };
}

export const SuperJungleAdventure: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false, jump: false });
  const stateRef = useRef({
    px: 80,
    py: 290,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: 1,
    cameraX: 0,
    score: 0,
    level: 1,
    alive: true,
    ...buildLevel(1),
  });

  const resetGame = () => {
    const lvl = buildLevel(1);
    stateRef.current = {
      px: 80,
      py: 290,
      vx: 0,
      vy: 0,
      onGround: false,
      facing: 1,
      cameraX: 0,
      score: 0,
      level: 1,
      alive: true,
      ...lvl,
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
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') inputRef.current.jump = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') inputRef.current.jump = false;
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
        const move = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        s.vx = move * 255;
        if (move !== 0) s.facing = move;

        if (inputRef.current.jump && s.onGround) {
          s.vy = -520;
          s.onGround = false;
          soundFX.playJump();
        }

        s.vy += 1250 * dt;
        s.px += s.vx * dt;
        if (s.px < 20) s.px = 20;

        const prevY = s.py;
        s.py += s.vy * dt;
        s.onGround = false;

        // Platform collisions
        for (const plat of s.platforms) {
          if (
            s.px + 14 > plat.x &&
            s.px - 14 < plat.x + plat.w &&
            prevY + 22 <= plat.y + 6 &&
            s.py + 22 >= plat.y &&
            s.vy >= 0
          ) {
            s.py = plat.y - 22;
            s.vy = 0;
            s.onGround = true;
          }
        }

        // Fall into pit
        if (s.py > H + 60) {
          s.alive = false;
          soundFX.playGameOver();
          onGameOver(s.score, s.level);
        }

        // Collect coins
        for (const c of s.coins) {
          if (!c.collected && Math.hypot(c.x - s.px, c.y - s.py) < 28) {
            c.collected = true;
            s.score += 25;
            soundFX.playCoin();
            onScoreChange(s.score);
          }
        }

        // Bugs
        for (const b of s.bugs) {
          if (!b.alive) continue;
          b.x += b.vx * dt;
          if (b.x < b.minX || b.x > b.maxX) b.vx *= -1;
          if (Math.abs(b.x - s.px) < 26 && Math.abs(b.y - s.py) < 28) {
            if (s.vy > 40 && s.py < b.y) {
              b.alive = false;
              s.vy = -380;
              s.score += 60;
              soundFX.playPop();
              onScoreChange(s.score);
            } else {
              s.alive = false;
              soundFX.playGameOver();
              onGameOver(s.score, s.level);
            }
          }
        }

        // Goal flag
        if (Math.hypot(s.goalX - s.px, s.goalY - s.py) < 48) {
          s.level += 1;
          s.score += 200;
          onScoreChange(s.score);
          onLevelChange(s.level);
          soundFX.playWin();
          const nextLvl = buildLevel(s.level);
          s.px = 80;
          s.py = 290;
          s.vx = 0;
          s.vy = 0;
          s.cameraX = 0;
          s.platforms = nextLvl.platforms;
          s.coins = nextLvl.coins;
          s.bugs = nextLvl.bugs;
          s.goalX = nextLvl.goalX;
          s.goalY = nextLvl.goalY;
        }

        s.cameraX = Math.max(0, s.px - W * 0.35);
      }

      // Render Jungle Scene
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(1, '#bbf7d0');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Distant hills
      ctx.fillStyle = '#4ade80';
      for (let i = 0; i < 6; i++) {
        const hx = i * 240 - (s.cameraX * 0.25) % 240;
        ctx.beginPath();
        ctx.arc(hx, H - 40, 140, Math.PI, 0);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-s.cameraX, 0);

      // Platforms
      for (const plat of s.platforms) {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
        ctx.fill();
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y, plat.w, 10, 6);
        ctx.fill();
      }

      // Goal Idol Portal
      ctx.fillStyle = '#facc15';
      ctx.fillRect(s.goalX - 6, s.goalY - 56, 12, 116);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(s.goalX + 6, s.goalY - 56);
      ctx.lineTo(s.goalX + 54, s.goalY - 38);
      ctx.lineTo(s.goalX + 6, s.goalY - 20);
      ctx.closePath();
      ctx.fill();

      // Coins
      for (const c of s.coins) {
        if (c.collected) continue;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Bugs
      for (const b of s.bugs) {
        if (!b.alive) continue;
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 16, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x - 5, b.y - 6, 4, 0, Math.PI * 2);
        ctx.arc(b.x + 5, b.y - 6, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Explorer Hero
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.roundRect(s.px - 14, s.py - 8, 28, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(s.px, s.py - 16, 13, 0, Math.PI * 2);
      ctx.fill();
      // Bandana
      ctx.fillStyle = '#f97316';
      ctx.fillRect(s.px - 13, s.py - 25, 26, 7);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s.px + s.facing * 5, s.py - 16, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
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
        className="max-h-[62vh] w-full max-w-3xl rounded-2xl shadow-lg bg-sky-300"
      />
      <div className="flex items-center justify-between w-full max-w-md gap-4">
        <div className="flex gap-2">
          <TouchHoldButton
            ariaLabel="Move Left"
            label={<ArrowLeft className="w-6 h-6" />}
            onPressStart={() => (inputRef.current.left = true)}
            onPressEnd={() => (inputRef.current.left = false)}
            className="w-20 bg-slate-800 text-white"
          />
          <TouchHoldButton
            ariaLabel="Move Right"
            label={<ArrowRight className="w-6 h-6" />}
            onPressStart={() => (inputRef.current.right = true)}
            onPressEnd={() => (inputRef.current.right = false)}
            className="w-20 bg-slate-800 text-white"
          />
        </div>
        <TouchHoldButton
          ariaLabel="Jump"
          label={
            <span className="flex items-center gap-1.5 px-4">
              <ArrowUp className="w-5 h-5" />
              <span>Jump</span>
            </span>
          }
          onPressStart={() => (inputRef.current.jump = true)}
          onPressEnd={() => (inputRef.current.jump = false)}
          className="bg-emerald-500 text-white px-5"
        />
      </div>
    </div>
  );
};
