import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
}

const BRICK_COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];

function makeBricks(level: number): Brick[] {
  const rows = Math.min(7, 3 + level);
  const cols = 7;
  const bricks: Brick[] = [];
  const bw = 54;
  const bh = 22;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: 18 + c * (bw + 6),
        y: 52 + r * (bh + 6),
        w: bw,
        h: bh,
        hp: r === 0 && level > 1 ? 2 : 1,
        color: BRICK_COLORS[r % BRICK_COLORS.length],
      });
    }
  }
  return bricks;
}

export const BallBounce: React.FC<GameEngineProps> = ({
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
    paddleX: 220,
    paddleW: 108,
    bx: 220,
    by: 480,
    vx: 220,
    vy: -340,
    bricks: makeBricks(1),
    lives: 3,
    score: 0,
    level: 1,
    alive: true,
  });

  const resetGame = () => {
    stateRef.current = {
      paddleX: 220,
      paddleW: 108,
      bx: 220,
      by: 480,
      vx: 220,
      vy: -340,
      bricks: makeBricks(1),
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

    const W = 440;
    const H = 580;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        s.paddleX = Math.max(s.paddleW / 2 + 8, Math.min(W - s.paddleW / 2 - 8, s.paddleX + dir * 420 * dt));

        s.bx += s.vx * dt;
        s.by += s.vy * dt;

        if (s.bx < 10) {
          s.bx = 10;
          s.vx = Math.abs(s.vx);
        }
        if (s.bx > W - 10) {
          s.bx = W - 10;
          s.vx = -Math.abs(s.vx);
        }
        if (s.by < 10) {
          s.by = 10;
          s.vy = Math.abs(s.vy);
        }

        // Paddle bounce
        const padY = H - 46;
        if (
          s.vy > 0 &&
          s.by + 10 >= padY &&
          s.by - 10 <= padY + 16 &&
          Math.abs(s.bx - s.paddleX) <= s.paddleW / 2 + 8
        ) {
          const offset = (s.bx - s.paddleX) / (s.paddleW / 2);
          const speed = Math.hypot(s.vx, s.vy);
          const angle = offset * 1.1;
          s.vx = Math.sin(angle) * speed;
          s.vy = -Math.cos(angle) * speed;
          soundFX.playJump();
        }

        // Brick collisions
        for (let i = s.bricks.length - 1; i >= 0; i--) {
          const b = s.bricks[i];
          if (
            s.bx + 9 > b.x &&
            s.bx - 9 < b.x + b.w &&
            s.by + 9 > b.y &&
            s.by - 9 < b.y + b.h
          ) {
            s.vy *= -1;
            b.hp -= 1;
            s.score += 30;
            soundFX.playPop();
            onScoreChange(s.score);
            if (b.hp <= 0) {
              s.bricks.splice(i, 1);
            }
            break;
          }
        }

        if (s.bricks.length === 0) {
          s.level += 1;
          s.score += 250;
          s.bricks = makeBricks(s.level);
          s.bx = s.paddleX;
          s.by = H - 65;
          s.vx = 230 + s.level * 20;
          s.vy = -(340 + s.level * 25);
          onLevelChange(s.level);
          onScoreChange(s.score);
          soundFX.playWin();
        }

        if (s.by > H + 20) {
          s.lives -= 1;
          soundFX.playHit();
          if (s.lives <= 0) {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(s.score, s.level);
          } else {
            s.bx = s.paddleX;
            s.by = H - 68;
            s.vy = -340;
          }
        }
      }

      // Render
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Lives: ${'♥'.repeat(Math.max(0, s.lives))}`, 18, 28);

      for (const b of s.bricks) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 6);
        ctx.fill();
        if (b.hp > 1) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }

      // Paddle
      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.roundRect(s.paddleX - s.paddleW / 2, H - 46, s.paddleW, 16, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ball
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 10, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  const movePaddle = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 440;
    const hw = stateRef.current.paddleW / 2 + 8;
    stateRef.current.paddleX = Math.max(hw, Math.min(440 - hw, x));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-3">
      <canvas
        ref={canvasRef}
        width={440}
        height={580}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'mouse' || e.pointerType === 'touch') {
            movePaddle(e.clientX);
          }
        }}
        onPointerDown={(e) => movePaddle(e.clientX)}
        className="max-h-[65vh] w-auto max-w-full rounded-2xl shadow-lg touch-none cursor-ew-resize"
      />
      <div className="flex items-center justify-center gap-4 w-full max-w-xs">
        <TouchHoldButton
          ariaLabel="Move Paddle Left"
          label={<ArrowLeft className="w-6 h-6" />}
          onPressStart={() => (inputRef.current.left = true)}
          onPressEnd={() => (inputRef.current.left = false)}
          className="flex-1 bg-slate-800 text-white"
        />
        <TouchHoldButton
          ariaLabel="Move Paddle Right"
          label={<ArrowRight className="w-6 h-6" />}
          onPressStart={() => (inputRef.current.right = true)}
          onPressEnd={() => (inputRef.current.right = false)}
          className="flex-1 bg-slate-800 text-white"
        />
      </div>
    </div>
  );
};
