import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

// 0 = waxed floor, 1 = desk/wall, 2 = keycard, 3 = exit elevator
const LEVELS: number[][][] = [
  [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 3, 1],
    [1, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 1],
    [1, 2, 0, 1, 0, 0, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
  ],
  [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 1, 2, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 1],
    [1, 1, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 3, 1],
    [1, 0, 1, 0, 0, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
  ],
  [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 3, 1],
    [1, 0, 1, 1, 0, 0, 0, 1],
    [1, 0, 0, 2, 0, 1, 0, 1],
    [1, 1, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
  ],
];

export const SlipperyOfficeEscape: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    level: 1,
    grid: LEVELS[0].map((r) => [...r]),
    px: 1,
    py: 5,
    vx: 0,
    vy: 0,
    sliding: false,
    hasKey: false,
    moves: 0,
    score: 0,
    botX: 5.0,
    botDir: -1,
    alive: true,
  });

  const loadLevel = (lvl: number, keepScore: boolean) => {
    const template = LEVELS[(lvl - 1) % LEVELS.length];
    const prevScore = keepScore ? stateRef.current.score : 0;
    stateRef.current = {
      level: lvl,
      grid: template.map((r) => [...r]),
      px: 1,
      py: 5,
      vx: 0,
      vy: 0,
      sliding: false,
      hasKey: false,
      moves: 0,
      score: prevScore,
      botX: 5.0,
      botDir: -1,
      alive: true,
    };
    onScoreChange(prevScore);
    onLevelChange(lvl);
  };

  useEffect(() => {
    loadLevel(1, false);
  }, [resetSignal]);

  const startSlide = (dx: number, dy: number) => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive || s.sliding) return;
    const nx = Math.round(s.px) + dx;
    const ny = Math.round(s.py) + dy;
    if (s.grid[ny]?.[nx] === 1) return;
    s.vx = dx * 12;
    s.vy = dy * 12;
    s.sliding = true;
    s.moves += 1;
    soundFX.playClick();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') startSlide(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') startSlide(1, 0);
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') startSlide(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') startSlide(0, 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPlaying, isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 440;
    const cols = 8;
    const rows = 7;
    const cell = 54;
    const ox = (W - cols * cell) / 2;
    const oy = 46;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        // Security Roomba Bot patrols row 2
        s.botX += s.botDir * (1.5 + s.level * 0.25) * dt;
        const bc = Math.round(s.botX);
        if (s.botX < 1.2 || s.botX > 6.4 || s.grid[2]?.[bc] === 1) {
          s.botDir *= -1;
          s.botX = Math.max(1.2, Math.min(6.4, s.botX));
        }

        if (s.sliding) {
          const nextX = s.px + s.vx * dt;
          const nextY = s.py + s.vy * dt;
          const checkCol = s.vx > 0 ? Math.floor(nextX + 0.48) : s.vx < 0 ? Math.floor(nextX - 0.48) : Math.round(nextX);
          const checkRow = s.vy > 0 ? Math.floor(nextY + 0.48) : s.vy < 0 ? Math.floor(nextY - 0.48) : Math.round(nextY);

          if (s.grid[checkRow]?.[checkCol] === 1) {
            s.px = Math.round(s.px);
            s.py = Math.round(s.py);
            s.vx = 0;
            s.vy = 0;
            s.sliding = false;
          } else {
            s.px = nextX;
            s.py = nextY;
          }
        }

        const gx = Math.round(s.px);
        const gy = Math.round(s.py);
        const tile = s.grid[gy]?.[gx];

        if (tile === 2) {
          s.grid[gy][gx] = 0;
          s.hasKey = true;
          s.score += 100;
          soundFX.playCoin();
          onScoreChange(s.score);
        }

        if (tile === 3 && s.hasKey) {
          s.score += Math.max(50, 250 - s.moves * 10);
          soundFX.playWin();
          loadLevel(s.level + 1, true);
        }

        // Bot collision
        if (Math.hypot(s.px - s.botX, s.py - 2) < 0.65) {
          s.alive = false;
          soundFX.playGameOver();
          onGameOver(s.score, s.level);
        }
      }

      // Render Office
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        s.hasKey ? 'Keycard: READY — Reach Green Exit!' : 'Keycard: Grab Gold Keycard First!',
        ox,
        28
      );

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + c * cell;
          const y = oy + r * cell;
          const v = s.grid[r][c];
          if (v === 1) {
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, cell - 4, cell - 4, 8);
            ctx.fill();
          } else {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
            ctx.fillRect(x, y, cell, cell);
          }

          if (v === 2) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.roundRect(x + 12, y + 16, cell - 24, cell - 32, 5);
            ctx.fill();
            ctx.strokeStyle = '#ca8a04';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          if (v === 3) {
            ctx.fillStyle = s.hasKey ? '#10b981' : '#64748b';
            ctx.beginPath();
            ctx.roundRect(x + 6, y + 6, cell - 12, cell - 12, 8);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('EXIT', x + cell / 2, y + cell / 2 + 4);
          }
        }
      }

      // Security Bot
      const bx = ox + s.botX * cell + cell / 2;
      const by = oy + 2 * cell + cell / 2;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by - 3, 5, 0, Math.PI * 2);
      ctx.fill();

      // Player
      const px = ox + s.px * cell + cell / 2;
      const py = oy + s.py * cell + cell / 2;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={480}
        height={440}
        className="max-h-[58vh] w-auto max-w-full rounded-2xl shadow-lg bg-slate-800"
      />
      <div className="grid grid-cols-3 gap-1.5 w-44">
        <div />
        <TouchHoldButton
          ariaLabel="Slide Up"
          label={<ArrowUp className="w-5 h-5" />}
          onPressStart={() => startSlide(0, -1)}
          onPressEnd={() => {}}
          className="bg-slate-800 text-white min-h-[44px]"
        />
        <div />
        <TouchHoldButton
          ariaLabel="Slide Left"
          label={<ArrowLeft className="w-5 h-5" />}
          onPressStart={() => startSlide(-1, 0)}
          onPressEnd={() => {}}
          className="bg-slate-800 text-white min-h-[44px]"
        />
        <TouchHoldButton
          ariaLabel="Slide Down"
          label={<ArrowDown className="w-5 h-5" />}
          onPressStart={() => startSlide(0, 1)}
          onPressEnd={() => {}}
          className="bg-slate-800 text-white min-h-[44px]"
        />
        <TouchHoldButton
          ariaLabel="Slide Right"
          label={<ArrowRight className="w-5 h-5" />}
          onPressStart={() => startSlide(1, 0)}
          onPressEnd={() => {}}
          className="bg-slate-800 text-white min-h-[44px]"
        />
      </div>
    </div>
  );
};
