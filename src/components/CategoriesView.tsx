import React from 'react';
import {
  Award,
  Bike,
  Blocks,
  Brain,
  Car,
  CircleDot,
  Compass,
  Crosshair,
  DoorOpen,
  Gamepad2,
  Layers,
  Palette,
  PawPrint,
  Plane,
  Puzzle,
  Rocket,
  Shield,
  Sliders,
  Smile,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Utensils,
  Zap,
} from 'lucide-react';
import { GAME_CATEGORIES } from '../data/categories';
import { GameCategory, GameDefinition } from '../types/game';
import { GameCard } from './GameCard';

interface CategoriesViewProps {
  games: GameDefinition[];
  selectedCategory: GameCategory | 'All';
  onSelectCategory: (cat: GameCategory | 'All') => void;
  highScores: Record<string, number>;
  favorites: string[];
  onPlay: (game: GameDefinition) => void;
  onToggleFavorite: (gameId: string) => void;
}

const iconMap: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="w-5 h-5" />,
  car: <Car className="w-5 h-5" />,
  bike: <Bike className="w-5 h-5" />,
  compass: <Compass className="w-5 h-5" />,
  puzzle: <Puzzle className="w-5 h-5" />,
  brain: <Brain className="w-5 h-5" />,
  crosshair: <Crosshair className="w-5 h-5" />,
  layers: <Layers className="w-5 h-5" />,
  zap: <Zap className="w-5 h-5" />,
  'arrow-up': <TrendingUp className="w-5 h-5" />,
  plane: <Plane className="w-5 h-5" />,
  trophy: <Trophy className="w-5 h-5" />,
  award: <Award className="w-5 h-5" />,
  circle: <CircleDot className="w-5 h-5" />,
  swords: <Swords className="w-5 h-5" />,
  paw: <PawPrint className="w-5 h-5" />,
  utensils: <Utensils className="w-5 h-5" />,
  palette: <Palette className="w-5 h-5" />,
  blocks: <Blocks className="w-5 h-5" />,
  smile: <Smile className="w-5 h-5" />,
  door: <DoorOpen className="w-5 h-5" />,
  shield: <Shield className="w-5 h-5" />,
  rocket: <Rocket className="w-5 h-5" />,
  sliders: <Sliders className="w-5 h-5" />,
  target: <Target className="w-5 h-5" />,
};

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  games,
  selectedCategory,
  onSelectCategory,
  highScores,
  favorites,
  onPlay,
  onToggleFavorite,
}) => {
  const filteredGames =
    selectedCategory === 'All'
      ? games
      : games.filter((g) => g.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            25 Game Categories
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse cartoon, racing, adventure, sports, puzzle, and arcade worlds.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          Show All ({games.length})
        </button>
      </div>

      {/* 25 Category Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {GAME_CATEGORIES.map((cat) => {
          const count = games.filter((g) => g.category === cat.name).length;
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => onSelectCategory(active ? 'All' : cat.name)}
              className={`group flex items-center gap-3 p-3 rounded-2xl border text-left transition-all min-h-[60px] cursor-pointer ${
                active
                  ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 shadow-sm'
                  : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-orange-300 dark:hover:border-orange-700'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cat.bgTint} text-white shadow-sm`}
              >
                {iconMap[cat.iconKey] || <Gamepad2 className="w-5 h-5" />}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {cat.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  {count} {count === 1 ? 'game' : 'games'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filtered Results */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {selectedCategory === 'All' ? 'All Playable Games' : selectedCategory}
          </h2>
          <span className="text-sm text-slate-500 dark:text-slate-400 font-mono-num">
            {filteredGames.length} {filteredGames.length === 1 ? 'title' : 'titles'}
          </span>
        </div>

        {filteredGames.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
            <p className="text-slate-600 dark:text-slate-300 font-medium">
              No games in {selectedCategory} yet. Add one via the Admin Dashboard or explore all games!
            </p>
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="mt-4 rounded-xl bg-orange-500 hover:bg-orange-600 px-5 py-2.5 text-sm font-bold text-white transition-colors min-h-[44px] cursor-pointer"
            >
              Browse All Games
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                highScore={highScores[game.id]}
                isFavorite={favorites.includes(game.id)}
                onPlay={onPlay}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
