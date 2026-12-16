import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimalRescue } from '../games/batch2/AnimalRescue';
import { BallBounce } from '../games/batch2/BallBounce';
import { BubblePopChallenge } from '../games/batch1/BubblePopChallenge';
import { CartoonCarRacing } from '../games/batch1/CartoonCarRacing';
import { CrazyBikeRacing } from '../games/batch1/CrazyBikeRacing';
import { EndlessRunner } from '../games/batch1/EndlessRunner';
import { FruitSlice } from '../games/batch1/FruitSlice';
import { FunnyMonkeyJump } from '../games/batch1/FunnyMonkeyJump';
import { ImpossibleBalanceChallenge } from '../games/batch2/ImpossibleBalanceChallenge';
import { MiniFootball } from '../games/batch2/MiniFootball';
import { SkyFlyingAdventure } from '../games/batch2/SkyFlyingAdventure';
import { SlipperyOfficeEscape } from '../games/batch2/SlipperyOfficeEscape';
import { SmartPuzzleMaster } from '../games/batch2/SmartPuzzleMaster';
import { SpaceShooter } from '../games/batch1/SpaceShooter';
import { SuperJungleAdventure } from '../games/batch1/SuperJungleAdventure';
import { GameDefinition, GameEngineProps } from '../types/game';
import { soundFX } from '../utils/sound';
import { GameThumbnail } from './GameThumbnail';

type PlayerPhase = 'START' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface GamePlayerProps {
  game: GameDefinition;
  highScore: number;
  isFavorite: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onToggleFavorite: (gameId: string) => void;
  onRecordScore: (gameId: string, score: number, level: number) => void;
  onClose: () => void;
}

const ENGINE_MAP: Record<string, React.FC<GameEngineProps>> = {
  'cartoon-car-racing': CartoonCarRacing,
  'super-jungle-adventure': SuperJungleAdventure,
  'funny-monkey-jump': FunnyMonkeyJump,
  'bubble-pop-challenge': BubblePopChallenge,
  'crazy-bike-racing': CrazyBikeRacing,
  'fruit-slice': FruitSlice,
  'endless-runner': EndlessRunner,
  'space-shooter': SpaceShooter,
  'smart-puzzle-master': SmartPuzzleMaster,
  'ball-bounce': BallBounce,
  'animal-rescue': AnimalRescue,
  'mini-football': MiniFootball,
  'sky-flying-adventure': SkyFlyingAdventure,
  'slippery-office-escape': SlipperyOfficeEscape,
  'impossible-balance-challenge': ImpossibleBalanceChallenge,
};

export const GamePlayer: React.FC<GamePlayerProps> = ({
  game,
  highScore,
  isFavorite,
  soundEnabled,
  onToggleSound,
  onToggleFavorite,
  onRecordScore,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<PlayerPhase>('START');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [newBestAchieved, setNewBestAchieved] = useState(false);

  const handleScoreChange = useCallback(
    (nextScore: number) => {
      setScore(nextScore);
      if (nextScore > highScore) {
        setNewBestAchieved(true);
      }
    },
    [highScore]
  );

  const handleLevelChange = useCallback((nextLevel: number) => {
    setLevel(nextLevel);
  }, []);

  const handleGameOver = useCallback(
    (finalScore: number, finalLevel: number) => {
      setScore(finalScore);
      setLevel(finalLevel);
      if (finalScore > highScore) {
        setNewBestAchieved(true);
      }
      onRecordScore(game.id, finalScore, finalLevel);
      setPhase('GAME_OVER');
    },
    [game.id, highScore, onRecordScore]
  );

  const startGame = () => {
    soundFX.playClick();
    setScore(0);
    setLevel(1);
    setNewBestAchieved(false);
    setResetSignal((n) => n + 1);
    setPhase('PLAYING');
  };

  const restartGame = () => {
    soundFX.playClick();
    setScore(0);
    setLevel(1);
    setNewBestAchieved(false);
    setResetSignal((n) => n + 1);
    setPhase('PLAYING');
  };

  const togglePause = () => {
    soundFX.playClick();
    setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
  };

  const toggleFullscreen = async () => {
    soundFX.playClick();
    if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
        return;
      } catch {
        // Fallback to CSS expanded mode inside sandboxed iframes
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
        return;
      } catch {
        // Ignore
      }
    }
    setIsFullscreen((prev) => !prev);
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'PLAYING') {
        setPhase('PAUSED');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const EngineComponent = ENGINE_MAP[game.engineId];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white overflow-hidden"
    >
      {/* Top Player Control Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (score > 0) onRecordScore(game.id, score, level);
              onClose();
            }}
            aria-label="Back to games"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold truncate">{game.title}</h1>
            <div className="text-xs text-slate-400 truncate">
              {game.category} · Best{' '}
              <span className="font-mono-num text-amber-400 font-semibold">
                {Math.max(highScore, score).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Live Score & Level HUD */}
        {phase !== 'START' && (
          <div className="hidden sm:flex items-center gap-6 px-4 py-1.5 rounded-xl bg-slate-800/90">
            <div className="text-xs text-slate-400">
              Score{' '}
              <span className="ml-1 text-base font-extrabold font-mono-num text-white">
                {score.toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Level{' '}
              <span className="ml-1 text-base font-extrabold font-mono-num text-emerald-400">
                {level}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-label="Toggle favorite"
            className={`inline-flex items-center justify-center w-10 h-10 rounded-xl transition-colors cursor-pointer ${
              isFavorite ? 'bg-rose-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {(phase === 'PLAYING' || phase === 'PAUSED') && (
            <>
              <button
                type="button"
                onClick={togglePause}
                aria-label={phase === 'PAUSED' ? 'Resume game' : 'Pause game'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold transition-colors cursor-pointer"
              >
                {phase === 'PAUSED' ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={restartGame}
                aria-label="Restart game"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Compact Score Strip */}
      {phase !== 'START' && (
        <div className="sm:hidden flex items-center justify-center gap-6 py-1.5 bg-slate-900 border-b border-slate-800 text-xs">
          <span>
            Score:{' '}
            <strong className="font-mono-num text-white text-sm">{score.toLocaleString()}</strong>
          </span>
          <span>
            Level: <strong className="font-mono-num text-emerald-400 text-sm">{level}</strong>
          </span>
        </div>
      )}

      {/* Main Stage */}
      <div className="relative flex-1 flex items-center justify-center p-3 sm:p-5 overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {phase === 'START' ? (
          <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto md:h-full bg-slate-800">
                <GameThumbnail game={game} className="h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-orange-400">
                    {game.category} · High Score {highScore.toLocaleString()}
                  </div>
                  <h2 className="text-2xl font-extrabold text-white">{game.title}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{game.instructions}</p>

                  <div className="pt-2 space-y-1.5 text-xs text-slate-400">
                    <p>
                      <strong className="text-slate-200">Desktop:</strong> {game.controlsDesktop}
                    </p>
                    <p>
                      <strong className="text-slate-200">Mobile:</strong> {game.controlsMobile}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startGame}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-6 py-4 text-base font-extrabold text-white shadow-lg transition-transform active:scale-95 min-h-[52px] cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Start Game</span>
                </button>
              </div>
            </div>
          </div>
        ) : game.engineId === 'custom-html' && game.customHtmlCode ? (
          <div className="w-full h-full max-w-4xl flex flex-col items-center justify-center">
            <iframe
              title={game.title}
              srcDoc={game.customHtmlCode}
              sandbox="allow-scripts allow-pointer-lock"
              className="w-full h-full min-h-[420px] rounded-2xl bg-white border border-slate-800"
            />
          </div>
        ) : EngineComponent ? (
          <EngineComponent
            isPlaying={phase === 'PLAYING'}
            isPaused={phase === 'PAUSED'}
            soundEnabled={soundEnabled}
            resetSignal={resetSignal}
            onScoreChange={handleScoreChange}
            onLevelChange={handleLevelChange}
            onGameOver={handleGameOver}
          />
        ) : (
          <div className="text-center space-y-4">
            <p className="text-slate-300">Unable to load game engine.</p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-orange-500 font-bold text-white cursor-pointer"
            >
              Return Home
            </button>
          </div>
        )}

        {/* Pause Overlay */}
        {phase === 'PAUSED' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 text-center space-y-5 shadow-2xl">
              <h2 className="text-2xl font-extrabold text-white">Game Paused</h2>
              <p className="text-sm text-slate-400">
                Score: <span className="font-mono-num text-white font-bold">{score.toLocaleString()}</span> · Level{' '}
                <span className="font-mono-num text-emerald-400 font-bold">{level}</span>
              </p>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 py-3.5 text-sm font-extrabold text-white min-h-[48px] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={restartGame}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-800 hover:bg-slate-700 py-3.5 text-sm font-bold text-white min-h-[48px] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 text-center space-y-5 shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white">Game Over</h2>
                {newBestAchieved && (
                  <p className="mt-1 text-xs font-bold text-amber-400">New Personal High Score!</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-800/70 p-4">
                <div>
                  <div className="text-xs text-slate-400">Final Score</div>
                  <div className="mt-0.5 text-xl font-extrabold font-mono-num text-white">
                    {score.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">High Score</div>
                  <div className="mt-0.5 text-xl font-extrabold font-mono-num text-amber-400">
                    {Math.max(highScore, score).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={restartGame}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 py-3.5 text-sm font-extrabold text-white min-h-[48px] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-2xl bg-slate-800 hover:bg-slate-700 py-3 text-sm font-bold text-slate-200 min-h-[44px] cursor-pointer"
                >
                  Back to Lobby
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
