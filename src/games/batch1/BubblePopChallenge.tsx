import React, { useEffect, useRef } from 'react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';

const BUBBLE_COLORS = ['#ef4444', '#facc15', '#22c55e', '#0ea5e9', '#a855f7'];
const COLS = 10;
const ROWS = 13;
const RADIUS = 20;

interface FlyingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

export const BubblePopChallenge: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    grid: [] as (string | null)[][],
    aimAngle: -Math.PI / 2,
    currentColor: BUBBLE_COLORS[0],
    nextColor: BUBBLE_COLORS[1],
    flying: null as FlyingBubble | null,
    score: 0,
    level: 1,
    alive: true,
    shots: 0,
  });

  const makeGrid = (rowsToFill: number) => {
    const grid: (string | null)[][] = Array.from({ length: ROWS }, () =>
      Array(COLS).fill(null)
    );
    for (let r = 0; r < rowsToFill; r++) {
      for (let c = 0; c < COLS; c++) {
        grid[r][c] = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
      }
    }
    return grid;
  };

  const resetGame = (lvl = 1, keepScore = false) => {
    const prevScore = keepScore ? stateRef.current.score : 0;
    stateRef.current = {
      grid: makeGrid(Math.min(7, 3 + lvl)),
      aimAngle: -Math.PI / 2,
      currentColor: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      nextColor: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      flying: null,
      score: prevScore,
      level: lvl,
      alive: true,
      shots: 0,
    };
    onScoreChange(prevScore);
    onLevelChange(lvl);
  };

  useEffect(() => {
    resetGame(1, false);
  }, [resetSignal]);

  const shootBubble = () => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive || s.flying) return;
    const speed = 640;
    s.flying = {
      x: 220,
      y: 550,
      vx: Math.cos(s.aimAngle) * speed,
      vy: Math.sin(s.aimAngle) * speed,
      color: s.currentColor,
    };
    s.currentColor = s.nextColor;
    s.nextColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    soundFX.playShoot();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        shootBubble();
      }
      if (e.key === 'ArrowLeft') {
        stateRef.current.aimAngle = Math.max(-Math.PI + 0.2, stateRef.current.aimAngle - 0.08);
      }
      if (e.key === 'ArrowRight') {
        stateRef.current.aimAngle = Math.min(-0.2, stateRef.current.aimAngle + 0.08);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPlaying, isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 440;
    const H = 600;
    const cellW = W / COLS;

    const cellPos = (r: number, c: number) => ({
      x: c * cellW + cellW / 2 + (r % 2 === 1 ? cellW * 0.25 : -cellW * 0.1),
      y: 34 + r * (RADIUS * 1.85),
    });

    const getNeighbors = (r: number, c: number) => {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, r % 2 === 1 ? 1 : -1],
        [1, r % 2 === 1 ? 1 : -1],
      ];
      return dirs
        .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
        .filter(([nr, nc]) => nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS);
    };

    const snapAndMatch = (fx: number, fy: number, color: string) => {
      const s = stateRef.current;
      let bestR = 0;
      let bestC = 0;
      let bestDist = Infinity;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (s.grid[r][c] !== null) continue;
          const pos = cellPos(r, c);
          const d = Math.hypot(pos.x - fx, pos.y - fy);
          if (d < bestDist) {
            bestDist = d;
            bestR = r;
            bestC = c;
          }
        }
      }

      s.grid[bestR][bestC] = color;

      // Flood fill matching colors
      const visited = new Set<string>();
      const cluster: [number, number][] = [];
      const queue: [number, number][] = [[bestR, bestC]];
      while (queue.length > 0) {
        const [cr, cc] = queue.shift()!;
        const key = `${cr},${cc}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (s.grid[cr][cc] !== color) continue;
        cluster.push([cr, cc]);
        for (const [nr, nc] of getNeighbors(cr, cc)) {
          if (!visited.has(`${nr},${nc}`) && s.grid[nr][nc] === color) {
            queue.push([nr, nc]);
          }
        }
      }

      if (cluster.length >= 3) {
        for (const [cr, cc] of cluster) {
          s.grid[cr][cc] = null;
        }
        // Drop floating bubbles not connected to top row
        const connected = new Set<string>();
        const topQ: [number, number][] = [];
        for (let c = 0; c < COLS; c++) {
          if (s.grid[0][c]) topQ.push([0, c]);
        }
        while (topQ.length > 0) {
          const [cr, cc] = topQ.shift()!;
          const key = `${cr},${cc}`;
          if (connected.has(key)) continue;
          connected.add(key);
          for (const [nr, nc] of getNeighbors(cr, cc)) {
            if (s.grid[nr][nc] && !connected.has(`${nr},${nc}`)) {
              topQ.push([nr, nc]);
            }
          }
        }
        let dropped = 0;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (s.grid[r][c] && !connected.has(`${r},${c}`)) {
              s.grid[r][c] = null;
              dropped++;
            }
          }
        }
        s.score += cluster.length * 25 + dropped * 40;
        soundFX.playPop();
        onScoreChange(s.score);
      }

      // Check cleared board
      const anyLeft = s.grid.some((row) => row.some((cell) => cell !== null));
      if (!anyLeft) {
        s.score += 300;
        soundFX.playWin();
        resetGame(s.level + 1, true);
        return;
      }

      // Check danger row
      if (s.grid[ROWS - 1].some((cell) => cell !== null) || bestR >= ROWS - 1) {
        s.alive = false;
        soundFX.playGameOver();
        onGameOver(s.score, s.level);
      }
    };

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive && s.flying) {
        const f = s.flying;
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        if (f.x < RADIUS) {
          f.x = RADIUS;
          f.vx *= -1;
        }
        if (f.x > W - RADIUS) {
          f.x = W - RADIUS;
          f.vx *= -1;
        }

        let hit = f.y <= RADIUS + 12;
        if (!hit) {
          outer: for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (!s.grid[r][c]) continue;
              const pos = cellPos(r, c);
              if (Math.hypot(pos.x - f.x, pos.y - f.y) < RADIUS * 1.85) {
                hit = true;
                break outer;
              }
            }
          }
        }

        if (hit) {
          const { x, y, color } = f;
          s.flying = null;
          snapAndMatch(x, y, color);
        }
      }

      // Render
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Danger line
      ctx.strokeStyle = 'rgba(239,68,68,0.45)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(0, 495);
      ctx.lineTo(W, 495);
      ctx.stroke();
      ctx.setLineDash([]);

      // Grid bubbles
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const col = s.grid[r][c];
          if (!col) continue;
          const pos = cellPos(r, c);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, RADIUS - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath();
          ctx.arc(pos.x - 6, pos.y - 6, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Aim line
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(220, 550);
      ctx.lineTo(220 + Math.cos(s.aimAngle) * 180, 550 + Math.sin(s.aimAngle) * 180);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cannon
      ctx.save();
      ctx.translate(220, 550);
      ctx.rotate(s.aimAngle + Math.PI / 2);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(-14, -44, 28, 48, 8);
      ctx.fill();
      ctx.restore();

      // Loaded bubble & next bubble
      ctx.fillStyle = s.currentColor;
      ctx.beginPath();
      ctx.arc(220, 550, RADIUS - 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = s.nextColor;
      ctx.beginPath();
      ctx.arc(80, 560, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEXT', 80, 588);

      // Flying bubble
      if (s.flying) {
        ctx.fillStyle = s.flying.color;
        ctx.beginPath();
        ctx.arc(s.flying.x, s.flying.y, RADIUS - 2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isPaused, onScoreChange, onLevelChange, onGameOver]);

  const handlePointerAim = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 440;
    const y = ((clientY - rect.top) / rect.height) * 600;
    let angle = Math.atan2(y - 550, x - 220);
    if (angle > -0.18) angle = -0.18;
    if (angle < -Math.PI + 0.18) angle = -Math.PI + 0.18;
    stateRef.current.aimAngle = angle;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={440}
        height={600}
        onPointerMove={(e) => handlePointerAim(e.clientX, e.clientY)}
        onPointerDown={(e) => {
          handlePointerAim(e.clientX, e.clientY);
        }}
        onPointerUp={() => shootBubble()}
        className="max-h-[72vh] w-auto max-w-full rounded-2xl shadow-lg touch-none cursor-crosshair"
      />
      <p className="text-xs text-slate-400">Aim by moving or dragging, tap/click to shoot!</p>
    </div>
  );
};
