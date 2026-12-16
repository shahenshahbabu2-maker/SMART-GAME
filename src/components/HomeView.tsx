import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Flame,
  Moon,
  Play,
  Search,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GAME_CATEGORIES } from '../data/categories';
import { GameCategory, GameDefinition, GameHistoryItem, UserSettings } from '../types/game';
import { t } from '../utils/i18n';
import { GameCard } from './GameCard';
import { GameThumbnail } from './GameThumbnail';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  games: GameDefinition[];
  history: GameHistoryItem[];
  highScores: Record<string, number>;
  favorites: string[];
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onPlay: (game: GameDefinition) => void;
  onToggleFavorite: (gameId: string) => void;
  onOpenCategories: (category?: GameCategory) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  games,
  history,
  highScores,
  favorites,
  settings,
  onUpdateSettings,
  onPlay,
  onToggleFavorite,
  onOpenCategories,
}) => {
  const strings = t(settings.language);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickCategory, setQuickCategory] = useState<GameCategory | 'All'>('All');

  const featuredGames = useMemo(() => {
    const list = games.filter((g) => g.featured);
    return list.length > 0 ? list : games.slice(0, 1);
  }, [games]);

  const [featuredIndex, setFeaturedIndex] = useState(0);
  const activeFeatured = featuredGames[featuredIndex % featuredGames.length];

  const continuePlayingGames = useMemo(() => {
    return history
      .map((item) => games.find((g) => g.id === item.gameId))
      .filter((g): g is GameDefinition => Boolean(g))
      .slice(0, 4);
  }, [history, games]);

  const trendingGames = useMemo(
    () => games.filter((g) => g.tags.includes('trending')).slice(0, 4),
    [games]
  );

  const popularGames = useMemo(
    () => games.filter((g) => g.tags.includes('popular')).slice(0, 4),
    [games]
  );

  const newGames = useMemo(
    () => games.filter((g) => g.tags.includes('new')).slice(0, 4),
    [games]
  );

  const recommendedGames = useMemo(
    () => games.filter((g) => g.tags.includes('recommended')).slice(0, 4),
    [games]
  );

  const filteredAllGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((g) => {
      const matchCat = quickCategory === 'All' || g.category === quickCategory;
      const matchSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [games, searchQuery, quickCategory]);

  const isFiltering = searchQuery.trim().length > 0 || quickCategory !== 'All';

  return (
    <div className="space-y-10">
      {/* Hero + Search + Quick Workspace Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
              {strings.tagline}
            </p>
            <h1 className="mt-0.5 text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
              Arcade, Racing &amp; Puzzle Worlds
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <PWAInstallButton label={strings.installApp} />
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-label="Toggle sound effects"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label="Toggle dark and light theme"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={strings.searchPlaceholder}
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-12 pr-12 py-3.5 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Horizontal Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setQuickCategory('All')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
              quickCategory === 'All'
                ? 'bg-slate-900 dark:bg-orange-500 text-white'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            All Games
          </button>
          {GAME_CATEGORIES.slice(0, 12).map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setQuickCategory(quickCategory === cat.name ? 'All' : cat.name)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                quickCategory === cat.name
                  ? 'bg-orange-500 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onOpenCategories()}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            <span>All 25</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Search / Category Filter Immediate Results */}
      {isFiltering ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {quickCategory !== 'All' ? quickCategory : 'Search Results'} ({filteredAllGames.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setQuickCategory('All');
              }}
              className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
          {filteredAllGames.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
              <p className="text-slate-600 dark:text-slate-300 font-medium">{strings.noGamesFound}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredAllGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Featured Game Banner (Dominant Focal Anchor) */}
          {activeFeatured && (
            <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="relative lg:col-span-7 aspect-[16/9] lg:aspect-auto lg:min-h-[340px] overflow-hidden">
                  <GameThumbnail game={activeFeatured} className="lg:h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-slate-900" />
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                      <span>{strings.featuredPick}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeFeatured.category}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
                      {activeFeatured.title}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {activeFeatured.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onPlay(activeFeatured)}
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition-transform active:scale-95 min-h-[48px] cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>{strings.playNow}</span>
                    </button>

                    {featuredGames.length > 1 && (
                      <div className="flex items-center gap-2">
                        {featuredGames.map((fg, idx) => (
                          <button
                            key={fg.id}
                            type="button"
                            onClick={() => setFeaturedIndex(idx)}
                            aria-label={`Show featured game ${fg.title}`}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${
                              idx === featuredIndex % featuredGames.length
                                ? 'w-7 bg-amber-400'
                                : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Continue Playing (shown when user has played at least 1 game) */}
          {continuePlayingGames.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Play className="w-5 h-5 text-emerald-500 fill-current" />
                  <span>{strings.continuePlaying}</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {continuePlayingGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    highScore={highScores[game.id]}
                    isFavorite={favorites.includes(game.id)}
                    onPlay={onPlay}
                    onToggleFavorite={onToggleFavorite}
                    playLabel={strings.playNow}
                    bestLabel={strings.highScore}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Trending Games */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span>{strings.trendingGames}</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {trendingGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          </section>

          {/* Popular Games */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-sky-500" />
                <span>{strings.popularGames}</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          </section>

          {/* New Games */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>{strings.newGames}</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          </section>

          {/* Recommended Games */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-indigo-500" />
                <span>{strings.recommendedGames}</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recommendedGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          </section>

          {/* All Games */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {strings.allGames} ({games.length})
              </h2>
              <button
                type="button"
                onClick={() => onOpenCategories()}
                className="text-sm font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                Explore 25 Categories
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {games.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  highScore={highScores[game.id]}
                  isFavorite={favorites.includes(game.id)}
                  onPlay={onPlay}
                  onToggleFavorite={onToggleFavorite}
                  playLabel={strings.playNow}
                  bestLabel={strings.highScore}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
