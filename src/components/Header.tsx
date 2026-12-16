import React from 'react';
import { Gamepad2, Shuffle } from 'lucide-react';
import { AppLanguage, AppRoute } from '../types/game';
import { t } from '../utils/i18n';

interface HeaderProps {
  route: AppRoute;
  language: AppLanguage;
  onNavigate: (route: AppRoute) => void;
  onQuickPlay: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  language,
  onNavigate,
  onQuickPlay,
}) => {
  const strings = t(language);

  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'home', label: strings.discover },
    { id: 'categories', label: strings.categories },
    { id: 'favorites', label: strings.favorites },
    { id: 'profile', label: strings.myHub },
    { id: 'admin', label: strings.admin },
  ];

  return (
    <header className="sticky top-0 z-30 h-12 md:h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Mark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 text-lg md:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
            <Gamepad2 className="w-5 h-5" />
          </span>
          <span className="font-display">SMART GAME</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = route === item.id || (item.id === 'home' && route === 'library');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickPlay}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-orange-500 hover:bg-slate-800 dark:hover:bg-orange-600 px-3.5 md:px-4 py-2 text-xs md:text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Shuffle className="w-4 h-4 shrink-0" />
            <span>{strings.playNow}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
