import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Zap } from 'lucide-react';
import { GameEngineProps } from '../../types/game';
import { soundFX } from '../../utils/sound';
import { TouchHoldButton } from '../shared/TouchControls';

interface TrafficCar {
  lane: number;
  y: number;
  speed: number;
  color: string;
  type: 'car' | 'cone';
}

interface Pickup {
  lane: number;
  y: number;
  type: 'coin' | 'turbo';
}

const LANE_COLORS = ['#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b'];

export const CartoonCarRacing: React.FC<GameEngineProps> = ({
  isPlaying,
  isPaused,
  resetSignal,
  onScoreChange,
  onLevelChange,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef({ left: false, right: false, boost: false });
  const stateRef = useRef({
    laneFloat: 1.5,
    targetLane: 1,
    score: 0,
    level: 1,
    speed: 310,
    roadOffset: 0,
    turboTimer: 0,
    traffic: [] as TrafficCar[],
    pickups: [] as Pickup[],
    spawnTimer: 0,
    pickupTimer: 0,
    alive: true,
    steerCooldown: 0,
  });

  const resetGame = () => {
    stateRef.current = {
      laneFloat: 1,
      targetLane: 1,
      score: 0,
      level: 1,
      speed: 320,
      roadOffset: 0,
      turboTimer: 0,
      traffic: [],
      pickups: [],
      spawnTimer: 0.6,
      pickupTimer: 0.9,
      alive: true,
      steerCooldown: 0,
    };
    onScoreChange(0);
    onLevelChange(1);
  };

  useEffect(() => {
    resetGame();
  }, [resetSignal]);

  const moveLane = (dir: -1 | 1) => {
    if (!isPlaying || isPaused || !stateRef.current.alive) return;
    stateRef.current.targetLane = Math.max(0, Math.min(3, stateRef.current.targetLane + dir));
    soundFX.playClick();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (!keysRef.current.left) moveLane(-1);
        keysRef.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (!keysRef.current.right) moveLane(1);
        keysRef.current.right = true;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keysRef.current.boost = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keysRef.current.boost = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isPlaying, isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const W = 440;
    const H = 620;
    const roadX = 64;
    const roadW = W - roadX * 2;
    const laneW = roadW / 4;

    const getLaneCenter = (lane: number) => roadX + lane * laneW + laneW / 2;

    const draw = () => {
      const s = stateRef.current;
      // Grass sides
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, 0, W, H);

      // Scrolling palm/bush dots on sides
      for (let i = -1; i < 8; i++) {
        const y = ((i * 95 + s.roadOffset * 0.85) % (H + 95)) - 45;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(30, y, 16, 0, Math.PI * 2);
        ctx.arc(W - 30, y + 35, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Road curbs
      for (let i = -1; i < 16; i++) {
        const y = ((i * 44 + s.roadOffset) % (H + 44)) - 44;
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#ffffff';
        ctx.fillRect(roadX - 10, y, 10, 44);
        ctx.fillRect(roadX + roadW, y, 10, 44);
      }

      // Asphalt
      ctx.fillStyle = '#334155';
      ctx.fillRect(roadX, 0, roadW, H);

      // Lane dashes
      ctx.fillStyle = '#f8fafc';
      for (let l = 1; l < 4; l++) {
        const x = roadX + l * laneW - 2;
        for (let i = -1; i < 12; i++) {
          const y = ((i * 64 + s.roadOffset) % (H + 64)) - 64;
          ctx.fillRect(x, y, 4, 34);
        }
      }

      // Pickups
      s.pickups.forEach((p) => {
        const px = getLaneCenter(p.lane);
        if (p.type === 'coin') {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(px, p.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, p.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡', px, p.y + 1);
        }
      });

      // Traffic
      s.traffic.forEach((t) => {
        const tx = getLaneCenter(t.lane);
        if (t.type === 'cone') {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(tx, t.y - 16);
          ctx.lineTo(tx - 16, t.y + 16);
          ctx.lineTo(tx + 16, t.y + 16);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(tx - 8, t.y + 2, 16, 5);
        } else {
          ctx.fillStyle = t.color;
          ctx.beginPath();
          ctx.roundRect(tx - 22, t.y - 38, 44, 76, 12);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.roundRect(tx - 15, t.y - 18, 30, 26, 6);
          ctx.fill();
          // Headlights
          ctx.fillStyle = '#fde047';
          ctx.fillRect(tx - 16, t.y + 30, 10, 6);
          ctx.fillRect(tx + 6, t.y + 30, 10, 6);
        }
      });

      // Player Cartoon Car
      const carX = getLaneCenter(s.laneFloat);
      const carY = H - 96;
      const tilt = (s.targetLane - s.laneFloat) * 0.2;
      ctx.save();
      ctx.translate(carX, carY);
      ctx.rotate(tilt);

      // Turbo flame
      if (s.turboTimer > 0 || keysRef.current.boost) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-10, 42);
        ctx.lineTo(0, 66 + Math.random() * 10);
        ctx.lineTo(10, 42);
        ctx.closePath();
        ctx.fill();
      }

      // Wheels
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-28, -28, 8, 20);
      ctx.fillRect(20, -28, 8, 20);
      ctx.fillRect(-28, 12, 8, 20);
      ctx.fillRect(20, 12, 8, 20);

      // Car body
      ctx.fillStyle = s.turboTimer > 0 ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.roundRect(-24, -42, 48, 84, 14);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Racing stripe
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-5, -40, 10, 80);

      // Windshield
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-16, -22, 32, 24, 6);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (isPlaying && !isPaused && s.alive) {
        const boostFactor = s.turboTimer > 0 ? 1.55 : keysRef.current.boost ? 1.3 : 1;
        if (s.turboTimer > 0) s.turboTimer -= dt;

        const currentSpeed = s.speed * boostFactor;
        s.roadOffset = (s.roadOffset + currentSpeed * dt) % 10000;
        s.laneFloat += (s.targetLane - s.laneFloat) * Math.min(1, dt * 14);

        const prevScoreInt = Math.floor(s.score);
        s.score += dt * 25 * boostFactor;
        const newScoreInt = Math.floor(s.score);
        if (newScoreInt !== prevScoreInt) {
          onScoreChange(newScoreInt);
        }

        const newLevel = Math.floor(s.score / 300) + 1;
        if (newLevel !== s.level) {
          s.level = newLevel;
          s.speed = 320 + (newLevel - 1) * 45;
          onLevelChange(newLevel);
          soundFX.playWin();
        }

        // Spawn traffic
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const lane = Math.floor(Math.random() * 4);
          const avoidOverlap = s.traffic.some((t) => t.lane === lane && t.y < 140);
          if (!avoidOverlap) {
            s.traffic.push({
              lane,
              y: -60,
              speed: currentSpeed * (Math.random() > 0.35 ? 0.58 : 0.72),
              color: LANE_COLORS[Math.floor(Math.random() * LANE_COLORS.length)],
              type: Math.random() > 0.78 ? 'cone' : 'car',
            });
          }
          s.spawnTimer = Math.max(0.42, 1.15 - s.level * 0.08);
        }

        // Spawn pickups
        s.pickupTimer -= dt;
        if (s.pickupTimer <= 0) {
          const lane = Math.floor(Math.random() * 4);
          s.pickups.push({
            lane,
            y: -30,
            type: Math.random() > 0.85 ? 'turbo' : 'coin',
          });
          s.pickupTimer = 1.1 + Math.random() * 0.8;
        }

        const playerX = getLaneCenter(s.laneFloat);
        const playerY = H - 96;

        // Update pickups
        s.pickups = s.pickups.filter((p) => {
          p.y += currentSpeed * 0.85 * dt;
          const px = getLaneCenter(p.lane);
          if (Math.abs(px - playerX) < 34 && Math.abs(p.y - playerY) < 46) {
            if (p.type === 'coin') {
              s.score += 50;
              soundFX.playCoin();
            } else {
              s.turboTimer = 3.5;
              s.score += 100;
              soundFX.playWin();
            }
            onScoreChange(Math.floor(s.score));
            return false;
          }
          return p.y < H + 40;
        });

        // Update traffic & collision
        for (let i = s.traffic.length - 1; i >= 0; i--) {
          const t = s.traffic[i];
          t.y += (currentSpeed - t.speed * 0.4) * dt;
          const tx = getLaneCenter(t.lane);
          const hitW = t.type === 'cone' ? 30 : 38;
          const hitH = t.type === 'cone' ? 44 : 68;
          if (Math.abs(tx - playerX) < hitW && Math.abs(t.y - playerY) < hitH) {
            if (s.turboTimer > 0) {
              // Turbo smashes obstacles!
              s.traffic.splice(i, 1);
              s.score += 75;
              soundFX.playPop();
              onScoreChange(Math.floor(s.score));
              continue;
            }
            s.alive = false;
            soundFX.playGameOver();
            onGameOver(Math.floor(s.score), s.level);
            break;
          }
          if (t.y > H + 80) {
            s.traffic.splice(i, 1);
          }
        }
      }

      draw();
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
        height={620}
        className="max-h-[68vh] w-auto max-w-full rounded-2xl shadow-lg bg-slate-900"
      />
      <div className="flex items-center justify-center gap-3 w-full max-w-sm">
        <TouchHoldButton
          ariaLabel="Steer Left"
          label={<ArrowLeft className="w-6 h-6" />}
          onPressStart={() => moveLane(-1)}
          onPressEnd={() => {}}
          className="flex-1 bg-slate-800 text-white hover:bg-slate-700"
        />
        <TouchHoldButton
          ariaLabel="Turbo Boost"
          label={<Zap className="w-6 h-6 text-amber-400" />}
          onPressStart={() => (keysRef.current.boost = true)}
          onPressEnd={() => (keysRef.current.boost = false)}
          className="px-6 bg-amber-500 text-slate-950 hover:bg-amber-400"
        />
        <TouchHoldButton
          ariaLabel="Steer Right"
          label={<ArrowRight className="w-6 h-6" />}
          onPressStart={() => moveLane(1)}
          onPressEnd={() => {}}
          className="flex-1 bg-slate-800 text-white hover:bg-slate-700"
        />
      </div>
    </div>
  );
};
