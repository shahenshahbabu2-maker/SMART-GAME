import React, { useEffect, useRef } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface Block {
  offset: number;
  w: number;
  h: number;
  color: string;
}

const COLORS = ['#38bdf8', '#ec4899', '#10b981', '#facc15', '#a855f7'];

export const ImpossibleBalanceChallenge: React.FC<GameEngineProps> = ({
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
    beamAngle: 0,
    beamVel: 0,
    stack: [{ offset: 0, w: 66, h: 36, color: '#38bdf8' }] as Block[],
    windTimer: 2.0,
    windForce: 0,
    dropTimer: 3.2,
    score: 0,
    level: 1,
    alive: true,
  });

  const resetGame = () => {
    stateRef.current = {
      beamAngle: 0,
      beamVel: 0,
      stack: [{ offset: 0, w: 66, h: 36, color: '#38bdf8' }],
      windTimer: 2.0,
      windForce: 0,
      dropTimer: 3.2,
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
    const H = 560;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        const control = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);

        // Wind gusts push the tower
        s.windTimer -= dt;
        if (s.windTimer <= 0) {
          s.windForce = (Math.random() - 0.5) * (1.2 + s.level * 0.25);
          s.windTimer = 1.6 + Math.random() * 1.4;
        }

        // Stack slides slightly when beam tilts
        const gravityTorque = Math.sin(s.beamAngle) * (2.6 + s.stack.length * 0.25);
        s.beamVel += (control * 4.4 + gravityTorque + s.windForce) * dt;
        s.beamVel *= Math.pow(0.25, dt);
        s.beamAngle += s.beamVel * dt;

        // Top blocks shift based on angle
        for (let i = 0; i < s.stack.length; i++) {
          s.stack[i].offset += Math.sin(s.beamAngle) * (65 + i * 16) * dt;
        }

        // Drop new crate periodically
        s.dropTimer -= dt;
        if (s.dropTimer <= 0 && s.stack.length < 8) {
          s.stack.push({
            offset: (Math.random() - 0.5) * 32,
            w: Math.max(38, 66 - s.stack.length * 3),
            h: 34,
            color: COLORS[s.stack.length % COLORS.length],
          });
          s.score += 50;
          soundFX.playPop();
          onScoreChange(s.score);
          s.dropTimer = Math.max(2.0, 3.8 - s.level * 0.25);
        }

        const prevInt = Math.floor(s.score);
        s.score += dt * 18;
        const nextInt = Math.floor(s.score);
        if (nextInt !== prevInt) onScoreChange(nextInt);

        const nextLvl = Math.floor(s.score / 250) + 1;
        if (nextLvl !== s.level) {
          s.level = nextLvl;
          onLevelChange(nextLvl);
          soundFX.playWin();
        }

        // Failure check
        const fellOff =
          Math.abs(s.beamAngle) > 0.65 ||
          s.stack.some((b) => Math.abs(b.offset) > 135);
        if (fellOff) {
          s.alive = false;
          soundFX.playGameOver();
          onGameOver(Math.floor(s.score), s.level);
        }
      }

      // Draw Arena
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#312e81');
      bg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Wind indicator
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      const windLabel =
        Math.abs(s.windForce) < 0.2
          ? 'Wind: Calm'
          : s.windForce > 0
            ? 'Wind: Pushing Right →'
            : 'Wind: ← Pushing Left';
      ctx.fillText(windLabel, W / 2, 34);

      // Fulcrum triangle
      const pivotX = W / 2;
      const pivotY = H - 110;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(pivotX - 38, pivotY + 62);
      ctx.lineTo(pivotX + 38, pivotY + 62);
      ctx.closePath();
      ctx.fill();

      // Tilting Beam + Crate Stack
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(s.beamAngle);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(-145, -10, 290, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      let curY = -10;
      for (const b of s.stack) {
        curY -= b.h;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.offset - b.w / 2, curY, b.w, b.h, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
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
        width={440}
        height={560}
        className="max-h-[65vh] w-auto max-w-full rounded-2xl shadow-lg bg-indigo-950"
      />
      <div className="flex items-center justify-center gap-4 w-full max-w-xs">
        <TouchHoldButton
          ariaLabel="Tilt Left"
          label={
            <span className="flex items-center gap-1.5 px-3">
              <RotateCcw className="w-5 h-5" />
              <span>Tilt Left</span>
            </span>
          }
          onPressStart={() => (inputRef.current.left = true)}
          onPressEnd={() => (inputRef.current.left = false)}
          className="flex-1 bg-slate-800 text-white"
        />
        <TouchHoldButton
          ariaLabel="Tilt Right"
          label={
            <span className="flex items-center gap-1.5 px-3">
              <span>Tilt Right</span>
              <RotateCw className="w-5 h-5" />
            </span>
          }
          onPressStart={() => (inputRef.current.right = true)}
          onPressEnd={() => (inputRef.current.right = false)}
          className="flex-1 bg-slate-800 text-white"
        />
      </div>
    </div>
  );
};
