import React, { useEffect, useRef } from 'react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';

const SIZE = 7;
const GEM_COLORS = ['#ef4444', '#facc15', '#22c55e', '#0ea5e9', '#a855f7', '#f97316'];

function makeBoard(): number[][] {
  const b: number[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let col = Math.floor(Math.random() * GEM_COLORS.length);
      while (
        (c >= 2 && b[r][c - 1] === col && b[r][c - 2] === col) ||
        (r >= 2 && b[r - 1][c] === col && b[r - 2][c] === col)
      ) {
        col = (col + 1) % GEM_COLORS.length;
      }
      b[r][c] = col;
    }
  }
  return b;
}

export const SmartPuzzleMaster: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    board: makeBoard(),
    selected: null as [number, number] | null,
    cursor: [3, 3] as [number, number],
    score: 0,
    level: 1,
    movesLeft: 20,
    targetScore: 400,
    alive: true,
  });

  const resetGame = () => {
    stateRef.current = {
      board: makeBoard(),
      selected: null,
      cursor: [3, 3],
      score: 0,
      level: 1,
      movesLeft: 20,
      targetScore: 400,
      alive: true,
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  const findMatches = (board: number[][]) => {
    const matched = new Set<string>();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE - 2; c++) {
        const v = board[r][c];
        if (v >= 0 && v === board[r][c + 1] && v === board[r][c + 2]) {
          matched.add(`${r},${c}`);
          matched.add(`${r},${c + 1}`);
          matched.add(`${r},${c + 2}`);
        }
      }
    }
    for (let c = 0; c < SIZE; c++) {
      for (let r = 0; r < SIZE - 2; r++) {
        const v = board[r][c];
        if (v >= 0 && v === board[r + 1][c] && v === board[r + 2][c]) {
          matched.add(`${r},${c}`);
          matched.add(`${r + 1},${c}`);
          matched.add(`${r + 2},${c}`);
        }
      }
    }
    return matched;
  };

  const resolveBoard = () => {
    const s = stateRef.current;
    let totalCleared = 0;
    let chain = 1;
    while (true) {
      const matched = findMatches(s.board);
      if (matched.size === 0) break;
      totalCleared += matched.size * chain;
      chain++;
      for (const key of matched) {
        const [r, c] = key.split(',').map(Number);
        s.board[r][c] = -1;
      }
      // Drop down
      for (let c = 0; c < SIZE; c++) {
        let writeR = SIZE - 1;
        for (let r = SIZE - 1; r >= 0; r--) {
          if (s.board[r][c] >= 0) {
            s.board[writeR][c] = s.board[r][c];
            writeR--;
          }
        }
        for (let r = writeR; r >= 0; r--) {
          s.board[r][c] = Math.floor(Math.random() * GEM_COLORS.length);
        }
      }
    }
    return totalCleared;
  };

  const trySwap = (r1: number, c1: number, r2: number, c2: number) => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const tmp = s.board[r1][c1];
    s.board[r1][c1] = s.board[r2][c2];
    s.board[r2][c2] = tmp;

    const cleared = resolveBoard();
    if (cleared === 0) {
      // Revert invalid swap
      s.board[r2][c2] = s.board[r1][c1];
      s.board[r1][c1] = tmp;
      soundFX.playHit();
      return;
    }

    s.movesLeft -= 1;
    s.score += cleared * 20;
    soundFX.playPop();
    onScoreChange(s.score);

    if (s.score >= s.targetScore) {
      s.level += 1;
      s.movesLeft = 20;
      s.targetScore += 450 + s.level * 120;
      onLevelChange(s.level);
      soundFX.playWin();
    } else if (s.movesLeft <= 0) {
      s.alive = false;
      soundFX.playGameOver();
      onGameOver(s.score, s.level);
    }
  };

  const selectCell = (r: number, c: number) => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive) return;
    s.cursor = [r, c];
    if (!s.selected) {
      s.selected = [r, c];
      soundFX.playClick();
      return;
    }
    const [sr, sc] = s.selected;
    if (sr === r && sc === c) {
      s.selected = null;
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      s.selected = null;
      trySwap(sr, sc, r, c);
    } else {
      s.selected = [r, c];
      soundFX.playClick();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (!isPlaying || isPaused || !s.alive) return;
      const [cr, cc] = s.cursor;
      if (e.key === 'ArrowLeft') s.cursor = [cr, Math.max(0, cc - 1)];
      if (e.key === 'ArrowRight') s.cursor = [cr, Math.min(SIZE - 1, cc + 1)];
      if (e.key === 'ArrowUp') s.cursor = [Math.max(0, cr - 1), cc];
      if (e.key === 'ArrowDown') s.cursor = [Math.min(SIZE - 1, cr + 1), cc];
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        selectCell(s.cursor[0], s.cursor[1]);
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
    const H = 520;
    const pad = 26;
    const cell = (W - pad * 2) / SIZE;
    const topY = 82;
    let rafId = 0;

    const draw = () => {
      const s = stateRef.current;
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, W, H);

      // Moves & Target header inside canvas
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Moves: ${s.movesLeft}`, pad, 42);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`Goal: ${s.targetScore}`, W - pad, 42);

      // Board container
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.roundRect(pad - 8, topY - 8, cell * SIZE + 16, cell * SIZE + 16, 18);
      ctx.fill();

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const x = pad + c * cell;
          const y = topY + r * cell;
          const gemIdx = s.board[r][c];
          const isSel = s.selected && s.selected[0] === r && s.selected[1] === c;
          const isCur = s.cursor[0] === r && s.cursor[1] === c;

          ctx.fillStyle = isSel ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.35)';
          ctx.beginPath();
          ctx.roundRect(x + 3, y + 3, cell - 6, cell - 6, 10);
          ctx.fill();

          if (isCur) {
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          if (gemIdx >= 0) {
            ctx.fillStyle = GEM_COLORS[gemIdx];
            ctx.beginPath();
            ctx.roundRect(x + 8, y + 8, cell - 16, cell - 16, 10);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.arc(x + 18, y + 18, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasTap = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 440;
    const y = ((clientY - rect.top) / rect.height) * 520;
    const pad = 26;
    const cell = (440 - pad * 2) / SIZE;
    const c = Math.floor((x - pad) / cell);
    const r = Math.floor((y - 82) / cell);
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
      selectCell(r, c);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <canvas
        ref={canvasRef}
        width={440}
        height={520}
        onPointerDown={(e) => handleCanvasTap(e.clientX, e.clientY)}
        className="max-h-[70vh] w-auto max-w-full rounded-2xl shadow-lg touch-none cursor-pointer"
      />
      <p className="text-xs text-slate-400">Tap two adjacent gems to swap &amp; match 3+!</p>
    </div>
  );
};
