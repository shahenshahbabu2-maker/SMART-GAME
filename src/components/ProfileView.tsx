import React, { useState } from 'react';
import { Globe, History, Moon, Sun, Trash2, Trophy, Volume2, VolumeX } from 'lucide-react';
import { AppLanguage, GameDefinition, GameHistoryItem, UserSettings } from '../types/game';
import { t } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  games: GameDefinition[];
  history: GameHistoryItem[];
  highScores: Record<string, number>;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onPlay: (game: GameDefinition) => void;
  onResetScores: () => void;
}

const LANGUAGES: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ar', label: 'العربية' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  games,
  history,
  highScores,
  settings,
  onUpdateSettings,
  onPlay,
  onResetScores,
}) => {
  const strings = t(settings.language);
  const [confirmClear, setConfirmClear] = useState(false);

  const scoredEntries = Object.entries(highScores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {strings.myHub}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your personal high scores, game history, sound, theme, and language preferences.
          </p>
        </div>
        <PWAInstallButton label={strings.installApp} />
      </div>

      {/* Settings Card */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          {strings.settings}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {settings.theme === 'dark' ? (
                <Moon className="w-5 h-5 text-indigo-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {strings.darkMode}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.theme === 'dark' ? 'Dark theme active' : 'Light theme active'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] cursor-pointer transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              }`}
            >
              {settings.theme === 'dark' ? 'On' : 'Off'}
            </button>
          </div>

          {/* Sound Effects + Volume */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {settings.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <VolumeX className="w-5 h-5 text-slate-400" />
                )}
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {strings.soundEffects}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] cursor-pointer transition-colors ${
                  settings.soundEnabled
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {settings.soundEnabled ? 'On' : 'Muted'}
              </button>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              aria-label="Sound volume"
              value={settings.soundVolume}
              onChange={(e) => onUpdateSettings({ soundVolume: parseFloat(e.target.value) })}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Language Settings */}
          <div className="space-y-2">
            <label
              htmlFor="lang-select"
              className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"
            >
              <Globe className="w-4 h-4 text-sky-500" />
              <span>{strings.language}</span>
            </label>
            <select
              id="lang-select"
              value={settings.language}
              onChange={(e) => onUpdateSettings({ language: e.target.value as AppLanguage })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* High Scores & Game History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>{strings.myHighScores}</span>
            </h2>
            {scoredEntries.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetScores();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )
            )}
          </div>

          {scoredEntries.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              Play any game to record your high scores here!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {scoredEntries.map(([gameId, score]) => {
                const game = games.find((g) => g.id === gameId);
                if (!game) return null;
                return (
                  <div key={gameId} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onPlay(game)}
                        className="text-sm font-bold text-slate-900 dark:text-white hover:text-orange-500 truncate cursor-pointer text-left"
                      >
                        {game.title}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{game.category}</div>
                    </div>
                    <span className="font-mono-num text-base font-extrabold text-amber-600 dark:text-amber-400 shrink-0">
                      {score.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-sky-500" />
            <span>{strings.gameHistory}</span>
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No games played yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.slice(0, 12).map((item) => {
                const game = games.find((g) => g.id === item.gameId);
                if (!game) return null;
                return (
                  <div key={`${item.gameId}-${item.playedAt}`} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onPlay(game)}
                        className="text-sm font-bold text-slate-900 dark:text-white hover:text-orange-500 truncate cursor-pointer text-left"
                      >
                        {game.title}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Level {item.levelReached} · {new Date(item.playedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-slate-700 dark:text-slate-200 shrink-0">
                      {item.lastScore.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
