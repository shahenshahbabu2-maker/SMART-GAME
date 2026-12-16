import React from 'react';
import { Heart, Play } from 'lucide-react';
import { GameDefinition } from '../types/game';
import { GameThumbnail } from './GameThumbnail';

interface GameCardProps {
  game: GameDefinition;
  highScore?: number;
  isFavorite: boolean;
  onPlay: (game: GameDefinition) => void;
  onToggleFavorite: (gameId: string) => void;
  playLabel?: string;
  bestLabel?: string;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  highScore = 0,
  isFavorite,
  onPlay,
  onToggleFavorite,
  playLabel = 'Play',
  bestLabel = 'Best',
}) => {
  return (
    <article className="group game-card-lift flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl overflow-hidden">
      <div
        onClick={() => onPlay(game)}
        className="relative aspect-[4/3] w-full overflow-hidden cursor-pointer bg-slate-100 dark:bg-slate-800"
      >
        <GameThumbnail
          game={game}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(game.id);
          }}
          aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
          className={`absolute top-2.5 right-2.5 flex items-center justify-center w-11 h-11 rounded-2xl backdrop-blur-md transition-colors cursor-pointer ${
            isFavorite
              ? 'bg-rose-500 text-white shadow-md'
              : 'bg-slate-950/45 text-white hover:bg-slate-950/70'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <h3
            onClick={() => onPlay(game)}
            className="text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-1 cursor-pointer group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors"
          >
            {game.title}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{game.category}</span>
            {highScore > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                  {bestLabel} {highScore.toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPlay(game)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all active:scale-[0.98] min-h-[44px] cursor-pointer whitespace-nowrap"
        >
          <Play className="w-4 h-4 fill-current shrink-0" />
          <span>{playLabel}</span>
        </button>
      </div>
    </article>
  );
};
