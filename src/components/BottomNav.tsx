import React from 'react';
import { Compass, Grid2x2, Heart, ShieldCheck, User } from 'lucide-react';
import { AppLanguage, AppRoute } from '../types/game';
import { t } from '../utils/i18n';

interface BottomNavProps {
  route: AppRoute;
  language: AppLanguage;
  onNavigate: (route: AppRoute) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ route, language, onNavigate }) => {
  const strings = t(language);

  const items: { id: AppRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: strings.discover, icon: <Compass className="w-5 h-5" /> },
    { id: 'categories', label: strings.categories, icon: <Grid2x2 className="w-5 h-5" /> },
    { id: 'favorites', label: strings.favorites, icon: <Heart className="w-5 h-5" /> },
    { id: 'profile', label: strings.myHub, icon: <User className="w-5 h-5" /> },
    { id: 'admin', label: strings.admin, icon: <ShieldCheck className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-full items-center">
        {items.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors cursor-pointer ${
                active
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-semibold mt-0.5 truncate max-w-[64px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
