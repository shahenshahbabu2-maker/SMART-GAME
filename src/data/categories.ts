import { GameCategory } from '../types/game';

export interface CategoryMeta {
  name: GameCategory;
  color: string;
  bgTint: string;
  iconKey: string;
}

export const GAME_CATEGORIES: CategoryMeta[] = [
  { name: 'Cartoon Games', color: '#f97316', bgTint: 'from-orange-500 to-amber-400', iconKey: 'sparkles' },
  { name: 'Car Racing Games', color: '#ef4444', bgTint: 'from-rose-500 to-orange-500', iconKey: 'car' },
  { name: 'Bike Racing Games', color: '#f59e0b', bgTint: 'from-amber-500 to-yellow-400', iconKey: 'bike' },
  { name: 'Adventure Games', color: '#10b981', bgTint: 'from-emerald-500 to-teal-400', iconKey: 'compass' },
  { name: 'Puzzle Games', color: '#0ea5e9', bgTint: 'from-sky-500 to-cyan-400', iconKey: 'puzzle' },
  { name: 'Brain Games', color: '#6366f1', bgTint: 'from-indigo-500 to-blue-500', iconKey: 'brain' },
  { name: 'Shooting Games', color: '#e11d48', bgTint: 'from-red-600 to-pink-500', iconKey: 'crosshair' },
  { name: 'Platformer Games', color: '#14b8a6', bgTint: 'from-teal-500 to-emerald-400', iconKey: 'layers' },
  { name: 'Endless Runner Games', color: '#0284c7', bgTint: 'from-blue-600 to-sky-400', iconKey: 'zap' },
  { name: 'Jumping Games', color: '#84cc16', bgTint: 'from-lime-500 to-green-400', iconKey: 'arrow-up' },
  { name: 'Flying Games', color: '#38bdf8', bgTint: 'from-cyan-500 to-sky-400', iconKey: 'plane' },
  { name: 'Football Games', color: '#16a34a', bgTint: 'from-green-600 to-emerald-400', iconKey: 'trophy' },
  { name: 'Cricket Games', color: '#059669', bgTint: 'from-emerald-600 to-lime-500', iconKey: 'award' },
  { name: 'Basketball Games', color: '#ea580c', bgTint: 'from-orange-600 to-amber-500', iconKey: 'circle' },
  { name: 'Fighting Games', color: '#dc2626', bgTint: 'from-red-600 to-orange-500', iconKey: 'swords' },
  { name: 'Animal Games', color: '#d97706', bgTint: 'from-amber-600 to-orange-400', iconKey: 'paw' },
  { name: 'Cooking Games', color: '#ec4899', bgTint: 'from-pink-500 to-rose-400', iconKey: 'utensils' },
  { name: 'Drawing Games', color: '#8b5cf6', bgTint: 'from-violet-500 to-indigo-400', iconKey: 'palette' },
  { name: 'Building Games', color: '#eab308', bgTint: 'from-yellow-500 to-amber-400', iconKey: 'blocks' },
  { name: 'Kids Games', color: '#fb7185', bgTint: 'from-rose-400 to-amber-300', iconKey: 'smile' },
  { name: 'Escape Games', color: '#475569', bgTint: 'from-slate-600 to-slate-400', iconKey: 'door' },
  { name: 'Zombie Survival Games', color: '#65a30d', bgTint: 'from-lime-600 to-emerald-600', iconKey: 'shield' },
  { name: 'Space Games', color: '#3b82f6', bgTint: 'from-blue-700 to-indigo-500', iconKey: 'rocket' },
  { name: 'Simulation Games', color: '#0891b2', bgTint: 'from-cyan-600 to-teal-500', iconKey: 'sliders' },
  { name: 'Strategy Games', color: '#4f46e5', bgTint: 'from-indigo-600 to-sky-500', iconKey: 'target' },
];
