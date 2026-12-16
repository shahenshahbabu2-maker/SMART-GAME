import { useState } from 'react';
import { AdminView } from './components/AdminView';
import { BottomNav } from './components/BottomNav';
import { CategoriesView } from './components/CategoriesView';
import { FavoritesView } from './components/FavoritesView';
import { GamePlayer } from './components/GamePlayer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileView } from './components/ProfileView';
import { useGameStore } from './hooks/useGameStore';
import { AppRoute, GameCategory, GameDefinition } from './types/game';
import { soundFX } from './utils/sound';

export default function App() {
  const {
    games,
    publishedGames,
    highScores,
    favorites,
    history,
    settings,
    hasAdminPin,
    toggleFavorite,
    recordGamePlay,
    updateSettings,
    addGame,
    updateGame,
    deleteGame,
    setupAdminPin,
    verifyAdminPin,
    resetHistoryAndScores,
  } = useGameStore();

  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'All'>('All');
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);

  const handlePlay = (game: GameDefinition) => {
    soundFX.playClick();
    setActiveGame(game);
  };

  const handleQuickPlay = () => {
    if (publishedGames.length === 0) return;
    const pick = publishedGames[Math.floor(Math.random() * publishedGames.length)];
    handlePlay(pick);
  };

  const handleOpenCategories = (category?: GameCategory) => {
    setSelectedCategory(category || 'All');
    setRoute('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: AppRoute) => {
    soundFX.playClick();
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50/70 via-slate-50 to-sky-50/70 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/60 text-slate-900 dark:text-slate-100">
      <Header
        route={route}
        language={settings.language}
        onNavigate={handleNavigate}
        onQuickPlay={handleQuickPlay}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {route === 'home' && (
          <HomeView
            games={publishedGames}
            history={history}
            highScores={highScores}
            favorites={favorites}
            settings={settings}
            onUpdateSettings={updateSettings}
            onPlay={handlePlay}
            onToggleFavorite={toggleFavorite}
            onOpenCategories={handleOpenCategories}
          />
        )}

        {route === 'categories' && (
          <CategoriesView
            games={publishedGames}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            highScores={highScores}
            favorites={favorites}
            onPlay={handlePlay}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {route === 'favorites' && (
          <FavoritesView
            games={publishedGames}
            favorites={favorites}
            history={history}
            highScores={highScores}
            onPlay={handlePlay}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            games={publishedGames}
            history={history}
            highScores={highScores}
            settings={settings}
            onUpdateSettings={updateSettings}
            onPlay={handlePlay}
            onResetScores={resetHistoryAndScores}
          />
        )}

        {route === 'admin' && (
          <AdminView
            games={games}
            hasAdminPin={hasAdminPin}
            onSetupPin={setupAdminPin}
            onVerifyPin={verifyAdminPin}
            onAddGame={addGame}
            onUpdateGame={updateGame}
            onDeleteGame={deleteGame}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200/80 dark:border-slate-800/80 py-6">
        <div className="mx-auto max-w-7xl px-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>SMART GAME — Play More, Enjoy More!</span>
          <span>15 Original HTML5 Games · 25 Categories · Offline Ready</span>
        </div>
      </footer>

      <BottomNav route={route} language={settings.language} onNavigate={handleNavigate} />
      <OfflineIndicator />

      {activeGame && (
        <GamePlayer
          game={activeGame}
          highScore={highScores[activeGame.id] || 0}
          isFavorite={favorites.includes(activeGame.id)}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          onToggleFavorite={toggleFavorite}
          onRecordScore={recordGamePlay}
          onClose={() => setActiveGame(null)}
        />
      )}
    </div>
  );
}
