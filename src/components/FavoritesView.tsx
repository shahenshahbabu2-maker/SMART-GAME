import React from 'react';
import { Heart, History } from 'lucide-react';
import { GameDefinition, GameHistoryItem } from '../types/game';
import { GameCard } from './GameCard';

interface FavoritesViewProps {
  games: GameDefinition[];
  favorites: string[];
  history: GameHistoryItem[];
  highScores: Record<string, number>;
  onPlay: (game: GameDefinition) => void;
  onToggleFavorite: (gameId: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  games,
  favorites,
  history,
  highScores,
  onPlay,
  onToggleFavorite,
}) => {
  const favoriteGames = games.filter((g) => favorites.includes(g.id));
  const recentGames = history
    .map((h) => games.find((g) => g.id === h.gameId))
    .filter((g): g is GameDefinition => Boolean(g));

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Heart className="w-7 h-7 text-rose-500 fill-current" />
              <span>Favorite Games</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Your saved games stored locally for instant offline access.
            </p>
          </div>
          <span className="font-mono-num text-sm font-bold text-slate-500 dark:text-slate-400">
            {favoriteGames.length} saved
          </span>
        </div>

        {favoriteGames.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-slate-600 dark:text-slate-300 font-medium">
              Tap the heart icon on any game card to save it to your favorites!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                highScore={highScores[game.id]}
                isFavorite={true}
                onPlay={onPlay}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-5 h-5 text-sky-500" />
          <span>Recently Played</span>
        </h2>

        {recentGames.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Games you play will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentGames.map((game) => (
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
