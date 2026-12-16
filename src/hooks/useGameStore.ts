import { useCallback, useEffect, useState } from 'react';
import { INITIAL_GAMES } from '../data/games';
import { GameDefinition, GameHistoryItem, UserSettings } from '../types/game';
import { soundFX } from '../utils/sound';

const KEYS = {
  GAMES: 'smart_game_catalog_v1',
  HIGH_SCORES: 'smart_game_high_scores_v1',
  FAVORITES: 'smart_game_favorites_v1',
  HISTORY: 'smart_game_history_v1',
  SETTINGS: 'smart_game_settings_v1',
  ADMIN_HASH: 'smart_game_admin_hash_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  soundEnabled: true,
  soundVolume: 0.65,
  language: 'en',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota gracefully
  }
}

export async function hashPin(pin: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`smart_game_salt_${pin}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `fallback_${pin.split('').reverse().join('')}`;
}

export function useGameStore() {
  const [games, setGames] = useState<GameDefinition[]>(() => {
    const stored = readStorage<GameDefinition[]>(KEYS.GAMES, []);
    if (stored.length === 0) return INITIAL_GAMES;
    // Merge any newly introduced initial games if missing
    const existingIds = new Set(stored.map((g) => g.id));
    const missing = INITIAL_GAMES.filter((g) => !existingIds.has(g.id));
    return missing.length > 0 ? [...stored, ...missing] : stored;
  });

  const [highScores, setHighScores] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(KEYS.HIGH_SCORES, {})
  );

  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(KEYS.FAVORITES, [])
  );

  const [history, setHistory] = useState<GameHistoryItem[]>(() =>
    readStorage<GameHistoryItem[]>(KEYS.HISTORY, [])
  );

  const [settings, setSettings] = useState<UserSettings>(() =>
    readStorage<UserSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS)
  );

  const [adminHash, setAdminHash] = useState<string | null>(() => {
    try {
      return localStorage.getItem(KEYS.ADMIN_HASH);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    writeStorage(KEYS.GAMES, games);
  }, [games]);

  useEffect(() => {
    writeStorage(KEYS.HIGH_SCORES, highScores);
  }, [highScores]);

  useEffect(() => {
    writeStorage(KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(KEYS.HISTORY, history);
  }, [history]);

  useEffect(() => {
    writeStorage(KEYS.SETTINGS, settings);
    soundFX.enabled = settings.soundEnabled;
    soundFX.volume = settings.soundVolume;

    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [settings]);

  const toggleFavorite = useCallback((gameId: string) => {
    soundFX.playClick();
    setFavorites((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [gameId, ...prev]
    );
  }, []);

  const recordGamePlay = useCallback((gameId: string, score: number, levelReached: number) => {
    setHighScores((prev) => {
      const currentBest = prev[gameId] || 0;
      if (score > currentBest) {
        return { ...prev, [gameId]: score };
      }
      return prev;
    });

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.gameId !== gameId);
      const next: GameHistoryItem = {
        gameId,
        playedAt: Date.now(),
        lastScore: score,
        levelReached,
      };
      return [next, ...filtered].slice(0, 30);
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Admin actions
  const addGame = useCallback((game: Omit<GameDefinition, 'id' | 'createdAt'>) => {
    const id = `${game.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const newGame: GameDefinition = {
      ...game,
      id,
      createdAt: Date.now(),
    };
    setGames((prev) => [newGame, ...prev]);
    return newGame;
  }, []);

  const updateGame = useCallback((id: string, patch: Partial<GameDefinition>) => {
    setGames((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const deleteGame = useCallback((id: string) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
    setFavorites((prev) => prev.filter((fid) => fid !== id));
  }, []);

  const setupAdminPin = useCallback(async (pin: string) => {
    const hashed = await hashPin(pin);
    localStorage.setItem(KEYS.ADMIN_HASH, hashed);
    setAdminHash(hashed);
  }, []);

  const verifyAdminPin = useCallback(
    async (pin: string) => {
      if (!adminHash) return false;
      const hashed = await hashPin(pin);
      return hashed === adminHash;
    },
    [adminHash]
  );

  const resetHistoryAndScores = useCallback(() => {
    setHistory([]);
    setHighScores({});
  }, []);

  return {
    games,
    publishedGames: games.filter((g) => g.published),
    highScores,
    favorites,
    history,
    settings,
    hasAdminPin: Boolean(adminHash),
    toggleFavorite,
    recordGamePlay,
    updateSettings,
    addGame,
    updateGame,
    deleteGame,
    setupAdminPin,
    verifyAdminPin,
    resetHistoryAndScores,
  };
}
