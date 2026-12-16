export type GameCategory =
  | 'Cartoon Games'
  | 'Car Racing Games'
  | 'Bike Racing Games'
  | 'Adventure Games'
  | 'Puzzle Games'
  | 'Brain Games'
  | 'Shooting Games'
  | 'Platformer Games'
  | 'Endless Runner Games'
  | 'Jumping Games'
  | 'Flying Games'
  | 'Football Games'
  | 'Cricket Games'
  | 'Basketball Games'
  | 'Fighting Games'
  | 'Animal Games'
  | 'Cooking Games'
  | 'Drawing Games'
  | 'Building Games'
  | 'Kids Games'
  | 'Escape Games'
  | 'Zombie Survival Games'
  | 'Space Games'
  | 'Simulation Games'
  | 'Strategy Games';

export type GameTag = 'trending' | 'popular' | 'new' | 'recommended';

export type GameEngineId =
  | 'cartoon-car-racing'
  | 'super-jungle-adventure'
  | 'funny-monkey-jump'
  | 'bubble-pop-challenge'
  | 'crazy-bike-racing'
  | 'fruit-slice'
  | 'endless-runner'
  | 'space-shooter'
  | 'smart-puzzle-master'
  | 'ball-bounce'
  | 'animal-rescue'
  | 'mini-football'
  | 'sky-flying-adventure'
  | 'slippery-office-escape'
  | 'impossible-balance-challenge'
  | 'custom-html';

export interface GameDefinition {
  id: string;
  title: string;
  category: GameCategory;
  tags: GameTag[];
  description: string;
  instructions: string;
  controlsDesktop: string;
  controlsMobile: string;
  thumbnail: string;
  svgScene?: string;
  accentFrom: string;
  accentTo: string;
  featured: boolean;
  published: boolean;
  orientation: 'landscape' | 'portrait' | 'any';
  engineId: GameEngineId;
  customHtmlCode?: string;
  createdAt: number;
}

export interface GameHistoryItem {
  gameId: string;
  playedAt: number;
  lastScore: number;
  levelReached: number;
}

export type AppLanguage = 'en' | 'es' | 'fr' | 'hi' | 'ar';

export interface UserSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  soundVolume: number;
  language: AppLanguage;
}

export type AppRoute =
  | 'home'
  | 'categories'
  | 'library'
  | 'favorites'
  | 'profile'
  | 'admin';

export interface GameEngineProps {
  isPlaying: boolean;
  isPaused: boolean;
  soundEnabled: boolean;
  resetSignal: number;
  onScoreChange: (score: number) => void;
  onLevelChange: (level: number) => void;
  onGameOver: (finalScore: number, level: number) => void;
}
