import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

export const MiniFootball: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false, up: false, down: false, kick: false });
  const stateRef = useRef({
    px: 160,
    py: 220,
    aiX: 540,
    aiY: 220,
    keeperY: 220,
    keeperDir: 1,
    bx: 360,
    by: 220,
    bvx: 0,
    bvy: 0,
    playerGoals: 0,
    aiGoals: 0,
    timeLeft: 60,
    score: 0,
    level: 1,
    alive: true,
  });

  const resetPositions = () => {
    const s = stateRef.current;
    s.px = 160;
    s.py = 220;
    s.aiX = 540;
    s.aiY = 220;
    s.bx = 360;
    s.by = 220;
    s.bvx = 0;
    s.bvy = 0;
  };

  const resetGame = () => {
    stateRef.current = {
      px: 160,
      py: 220,
      aiX: 540,
      aiY: 220,
      keeperY: 220,
      keeperDir: 1,
      bx: 360,
      by: 220,
      bvx: 0,
      bvy: 0,
      playerGoals: 0,
      aiGoals: 0,
      timeLeft: 60,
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

  const kickBall = () => {
    const s = stateRef.current;
    if (!isPlaying || isPaused || !s.alive) return;
    const dist = Math.hypot(s.bx - s.px, s.by - s.py);
    if (dist < 46) {
      const ang = Math.atan2(s.by - s.py, s.bx - s.px);
      s.bvx = Math.cos(ang) * 520;
      s.bvy = Math.sin(ang) * 520;
      soundFX.playPop();
    }
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inputRef.current.down = true;
      if (e.key === ' ') {
        e.preventDefault();
        kickBall();
      }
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
  }, [isPlaying, isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 440;
    const goalTop = 155;
    const goalBot = 285;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (isPlaying && !isPaused && s.alive) {
        s.timeLeft -= dt;
        if (s.timeLeft <= 0) {
          if (s.playerGoals >= s.aiGoals) {
            s.level += 1;
            s.timeLeft = 60;
            s.playerGoals = 0;
            s.aiGoals = 0;
            s.score += 150;
            onScoreChange(s.score);
            onLevelChange(s.level);
            soundFX.playWin();
            resetPositions();
          } else {
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(s.score, s.level);
          }
        }

        // Player move
        const mx = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        const my = (inputRef.current.down ? 1 : 0) - (inputRef.current.up ? 1 : 0);
        s.px = Math.max(36, Math.min(W - 36, s.px + mx * 260 * dt));
        s.py = Math.max(36, Math.min(H - 36, s.py + my * 260 * dt));

        // AI Defender
        const aiSpeed = 145 + s.level * 18;
        const dxAi = s.bx - s.aiX;
        const dyAi = s.by - s.aiY;
        const dAi = Math.hypot(dxAi, dyAi) || 1;
        s.aiX += (dxAi / dAi) * aiSpeed * dt;
        s.aiY += (dyAi / dAi) * aiSpeed * dt;

        // Keeper patrol
        s.keeperY += s.keeperDir * (95 + s.level * 15) * dt;
        if (s.keeperY < goalTop + 18 || s.keeperY > goalBot - 18) s.keeperDir *= -1;

        // Ball physics
        s.bx += s.bvx * dt;
        s.by += s.bvy * dt;
        s.bvx *= Math.pow(0.28, dt);
        s.bvy *= Math.pow(0.28, dt);

        // Player dribble
        const dp = Math.hypot(s.bx - s.px, s.by - s.py);
        if (dp < 30 && dp > 0.1) {
          const ang = Math.atan2(s.by - s.py, s.bx - s.px);
          s.bx = s.px + Math.cos(ang) * 31;
          s.by = s.py + Math.sin(ang) * 31;
          s.bvx = Math.cos(ang) * 280;
          s.bvy = Math.sin(ang) * 280;
        }

        // AI kick toward left goal
        const da = Math.hypot(s.bx - s.aiX, s.by - s.aiY);
        if (da < 30) {
          const ang = Math.atan2(220 - s.by, 20 - s.bx);
          s.bvx = Math.cos(ang) * (290 + s.level * 20);
          s.bvy = Math.sin(ang) * (290 + s.level * 20);
        }

        // Keeper block
        if (Math.hypot(s.bx - (W - 38), s.by - s.keeperY) < 28) {
          s.bvx = -Math.abs(s.bvx) - 180;
          soundFX.playHit();
        }

        // Walls & Goals
        if (s.by < 26) {
          s.by = 26;
          s.bvy *= -0.8;
        }
        if (s.by > H - 26) {
          s.by = H - 26;
          s.bvy *= -0.8;
        }

        if (s.bx > W - 20) {
          if (s.by > goalTop && s.by < goalBot) {
            s.playerGoals += 1;
            s.score += 100;
            onScoreChange(s.score);
            soundFX.playWin();
            resetPositions();
          } else {
            s.bx = W - 20;
            s.bvx *= -0.8;
          }
        }
        if (s.bx < 20) {
          if (s.by > goalTop && s.by < goalBot) {
            s.aiGoals += 1;
            soundFX.playHit();
            resetPositions();
          } else {
            s.bx = 20;
            s.bvx *= -0.8;
          }
        }
      }

      // Draw Pitch
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 8; i += 2) {
        ctx.fillStyle = 'rgba(21, 128, 61, 0.45)';
        ctx.fillRect(i * 90, 0, 90, H);
      }

      // Pitch Lines
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.beginPath();
      ctx.moveTo(W / 2, 20);
      ctx.lineTo(W / 2, H - 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 54, 0, Math.PI * 2);
      ctx.stroke();

      // Goals
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(4, goalTop, 16, goalBot - goalTop);
      ctx.fillRect(W - 20, goalTop, 16, goalBot - goalTop);

      // Scoreboard in canvas
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 110, 6, 220, 30, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`YOU ${s.playerGoals} - ${s.aiGoals} CPU · ${Math.ceil(s.timeLeft)}s`, W / 2, 26);

      // Keeper
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(W - 38, s.keeperY, 16, 0, Math.PI * 2);
      ctx.fill();

      // AI Defender
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(s.aiX, s.aiY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Player Striker
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(s.px, s.py, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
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
        width={720}
        height={440}
        className="max-h-[58vh] w-full max-w-3xl rounded-2xl shadow-lg bg-green-600"
      />
      <div className="flex items-center justify-between w-full max-w-md gap-3">
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <TouchHoldButton
            ariaLabel="Up"
            label={<ArrowUp className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.up = true)}
            onPressEnd={() => (inputRef.current.up = false)}
            className="bg-slate-800 text-white min-h-[44px]"
          />
          <div />
          <TouchHoldButton
            ariaLabel="Left"
            label={<ArrowLeft className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.left = true)}
            onPressEnd={() => (inputRef.current.left = false)}
            className="bg-slate-800 text-white min-h-[44px]"
          />
          <TouchHoldButton
            ariaLabel="Down"
            label={<ArrowDown className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.down = true)}
            onPressEnd={() => (inputRef.current.down = false)}
            className="bg-slate-800 text-white min-h-[44px]"
          />
          <TouchHoldButton
            ariaLabel="Right"
            label={<ArrowRight className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.right = true)}
            onPressEnd={() => (inputRef.current.right = false)}
            className="bg-slate-800 text-white min-h-[44px]"
          />
        </div>
        <TouchHoldButton
          ariaLabel="Kick Ball"
          label="SHOOT!"
          onPressStart={kickBall}
          onPressEnd={() => {}}
          className="px-7 h-16 bg-amber-500 text-slate-950 text-base"
        />
      </div>
    </div>
  );
};
