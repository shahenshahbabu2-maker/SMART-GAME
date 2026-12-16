import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

export const CrazyBikeRacing: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ gas: false, brake: false, tiltLeft: false, tiltRight: false });
  const stateRef = useRef({
    x: 120,
    y: 260,
    vx: 0,
    vy: 0,
    angle: 0,
    angVel: 0,
    airFlipAccum: 0,
    inAir: false,
    score: 0,
    level: 1,
    alive: true,
    coinsCollected: new Set<number>(),
  });

  const terrainY = (worldX: number, level: number) => {
    const base = 325;
    const amp = 34 + Math.min(28, level * 5);
    return (
      base +
      Math.sin(worldX * 0.0065) * amp +
      Math.sin(worldX * 0.015 + 1.2) * (amp * 0.48)
    );
  };

  const resetGame = () => {
    stateRef.current = {
      x: 120,
      y: terrainY(120, 1) - 24,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      airFlipAccum: 0,
      inAir: false,
      score: 0,
      level: 1,
      alive: true,
      coinsCollected: new Set<number>(),
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.gas = true;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.brake = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.tiltLeft = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inputRef.current.tiltRight = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.gas = false;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.brake = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.tiltLeft = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inputRef.current.tiltRight = false;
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
        const inp = inputRef.current;
        if (inp.gas) s.vx = Math.min(460 + s.level * 25, s.vx + 360 * dt);
        else if (inp.brake) s.vx = Math.max(-80, s.vx - 340 * dt);
        else s.vx *= Math.pow(0.65, dt);

        s.vy += 820 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const gY = terrainY(s.x, s.level);
        const slopeAngle = Math.atan2(
          terrainY(s.x + 8, s.level) - terrainY(s.x - 8, s.level),
          16
        );

        if (s.y + 22 >= gY) {
          // Landing check
          if (s.inAir) {
            const normAngle = ((s.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            const upsideDown = normAngle > Math.PI * 0.65 && normAngle < Math.PI * 1.35;
            if (upsideDown) {
              s.alive = false;
              soundFX.playGameOver();
              onGameOver(s.score, s.level);
            } else if (Math.abs(s.airFlipAccum) >= Math.PI * 1.6) {
              s.score += 150;
              soundFX.playWin();
              onScoreChange(s.score);
            }
          }
          s.inAir = false;
          s.airFlipAccum = 0;
          s.y = gY - 22;
          s.vy = Math.min(0, s.vy);
          s.angle += (slopeAngle - s.angle) * Math.min(1, dt * 12);
          s.angVel = 0;
        } else {
          s.inAir = true;
          const tilt = (inp.tiltRight ? 1 : 0) - (inp.tiltLeft ? 1 : 0);
          s.angVel = tilt * 4.8;
          s.angle += s.angVel * dt;
          s.airFlipAccum += s.angVel * dt;
        }

        // Distance score & coin checkpoints
        const distScore = Math.max(0, Math.floor((s.x - 120) / 14));
        const coinIdx = Math.floor(s.x / 280);
        const coinX = coinIdx * 280 + 140;
        const coinY = terrainY(coinX, s.level) - 54;
        if (coinIdx > 0 && !s.coinsCollected.has(coinIdx) && Math.hypot(s.x - coinX, s.y - coinY) < 42) {
          s.coinsCollected.add(coinIdx);
          s.score += 50;
          soundFX.playCoin();
          onScoreChange(s.score);
        }

        if (distScore > s.score) {
          s.score = distScore;
          onScoreChange(s.score);
        }

        const nextLvl = Math.floor(s.x / 2400) + 1;
        if (nextLvl !== s.level) {
          s.level = nextLvl;
          onLevelChange(nextLvl);
          soundFX.playWin();
        }
      }

      // Draw sunset canyon sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f97316');
      sky.addColorStop(0.55, '#fbbf24');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const camX = s.x - 180;

      // Sun
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(580, 95, 48, 0, Math.PI * 2);
      ctx.fill();

      // Terrain
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let sx = 0; sx <= W; sx += 12) {
        ctx.lineTo(sx, terrainY(camX + sx, s.level));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 12) {
        const ty = terrainY(camX + sx, s.level);
        if (sx === 0) ctx.moveTo(sx, ty);
        else ctx.lineTo(sx, ty);
      }
      ctx.stroke();

      // Coins ahead
      const startIdx = Math.max(1, Math.floor(camX / 280));
      for (let i = startIdx; i < startIdx + 4; i++) {
        if (s.coinsCollected.has(i)) continue;
        const cx = i * 280 + 140 - camX;
        const cy = terrainY(i * 280 + 140, s.level) - 54;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Motocross bike
      ctx.save();
      ctx.translate(s.x - camX, s.y);
      ctx.rotate(s.angle);

      // Wheels
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-20, 12, 13, 0, Math.PI * 2);
      ctx.arc(22, 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-20, 12, 6, 0, Math.PI * 2);
      ctx.arc(22, 12, 6, 0, Math.PI * 2);
      ctx.fill();

      // Frame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.roundRect(-20, -6, 42, 14, 6);
      ctx.fill();

      // Rider & Helmet
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(-10, -24, 18, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2, -30, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, -33, 8, 6);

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
        className="max-h-[62vh] w-full max-w-3xl rounded-2xl shadow-lg bg-amber-400"
      />
      <div className="flex items-center justify-between w-full max-w-lg gap-3">
        <div className="flex gap-2">
          <TouchHoldButton
            ariaLabel="Tilt Back"
            label={<RotateCcw className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.tiltLeft = true)}
            onPressEnd={() => (inputRef.current.tiltLeft = false)}
            className="w-16 bg-slate-800 text-white"
          />
          <TouchHoldButton
            ariaLabel="Tilt Forward"
            label={<RotateCw className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.tiltRight = true)}
            onPressEnd={() => (inputRef.current.tiltRight = false)}
            className="w-16 bg-slate-800 text-white"
          />
        </div>
        <div className="flex gap-2">
          <TouchHoldButton
            ariaLabel="Brake"
            label={<ArrowLeft className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.brake = true)}
            onPressEnd={() => (inputRef.current.brake = false)}
            className="w-20 bg-rose-600 text-white"
          />
          <TouchHoldButton
            ariaLabel="Gas"
            label={<ArrowRight className="w-5 h-5" />}
            onPressStart={() => (inputRef.current.gas = true)}
            onPressEnd={() => (inputRef.current.gas = false)}
            className="w-24 bg-emerald-500 text-white"
          />
        </div>
      </div>
    </div>
  );
};
