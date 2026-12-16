import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileCode2,
  Image as ImageIcon,
  Lock,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  Unlock,
} from 'lucide-react';
import { GAME_CATEGORIES } from '../data/categories';
import { GameCategory, GameDefinition, GameEngineId } from '../types/game';
import { GameThumbnail } from './GameThumbnail';

interface AdminViewProps {
  games: GameDefinition[];
  hasAdminPin: boolean;
  onSetupPin: (pin: string) => Promise<void>;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onAddGame: (game: Omit<GameDefinition, 'id' | 'createdAt'>) => void;
  onUpdateGame: (id: string, patch: Partial<GameDefinition>) => void;
  onDeleteGame: (id: string) => void;
}

const SAMPLE_HTML5_GAME = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
body{margin:0;background:#0f172a;color:#fff;font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh}
canvas{background:#1e293b;border-radius:16px;border:2px solid #38bdf8}
</style></head>
<body>
<div style="margin-bottom:8px;font-weight:bold">Tap the Target · Score: <span id="s">0</span></div>
<canvas id="c" width="360" height="360"></canvas>
<script>
const c=document.getElementById('c'),ctx=c.getContext('2d');let score=0,tx=180,ty=180;
function draw(){ctx.clearRect(0,0,360,360);ctx.fillStyle='#f97316';ctx.beginPath();ctx.arc(tx,ty,26,0,Math.PI*2);ctx.fill();}
c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*360/r.height;
if(Math.hypot(x-tx,y-ty)<28){score+=10;document.getElementById('s').textContent=score;tx=40+Math.random()*280;ty=40+Math.random()*280;draw();}});
draw();
</script></body></html>`;

export const AdminView: React.FC<AdminViewProps> = ({
  games,
  hasAdminPin,
  onSetupPin,
  onVerifyPin,
  onAddGame,
  onUpdateGame,
  onDeleteGame,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GameCategory>('Cartoon Games');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [engineId, setEngineId] = useState<GameEngineId>('custom-html');
  const [customHtmlCode, setCustomHtmlCode] = useState(SAMPLE_HTML5_GAME);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [formNotice, setFormNotice] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!hasAdminPin) {
      if (pinInput.trim().length < 4) {
        setAuthError('Passcode must be at least 4 characters.');
        return;
      }
      if (pinInput !== confirmPinInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
      await onSetupPin(pinInput.trim());
      setUnlocked(true);
      setPinInput('');
      setConfirmPinInput('');
      return;
    }

    const ok = await onVerifyPin(pinInput.trim());
    if (ok) {
      setUnlocked(true);
      setPinInput('');
    } else {
      setAuthError('Incorrect administrator passcode.');
    }
  };

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnail(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHtmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomHtmlCode(reader.result);
        setEngineId('custom-html');
      }
    };
    reader.readAsText(file);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Cartoon Games');
    setDescription('');
    setInstructions('');
    setThumbnail('');
    setEngineId('custom-html');
    setCustomHtmlCode(SAMPLE_HTML5_GAME);
    setFeatured(false);
    setPublished(true);
  };

  const startEdit = (game: GameDefinition) => {
    setEditingId(game.id);
    setTitle(game.title);
    setCategory(game.category);
    setDescription(game.description);
    setInstructions(game.instructions);
    setThumbnail(game.thumbnail);
    setEngineId(game.engineId);
    setCustomHtmlCode(game.customHtmlCode || SAMPLE_HTML5_GAME);
    setFeatured(game.featured);
    setPublished(game.published);
    setFormNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormNotice('Please enter a game name.');
      return;
    }

    if (editingId) {
      onUpdateGame(editingId, {
        title: title.trim(),
        category,
        description: description.trim() || 'Original arcade game on SMART GAME.',
        instructions: instructions.trim() || 'Follow on-screen controls to score high!',
        thumbnail: thumbnail.trim(),
        engineId,
        customHtmlCode: engineId === 'custom-html' ? customHtmlCode : undefined,
        featured,
        published,
      });
      setFormNotice(`Updated "${title.trim()}" successfully.`);
      resetForm();
      return;
    }

    onAddGame({
      title: title.trim(),
      category,
      tags: ['new'],
      description: description.trim() || 'Original HTML5 game added via Admin Dashboard.',
      instructions: instructions.trim() || 'Use keyboard or touch controls to play and score.',
      controlsDesktop: 'Keyboard or Mouse',
      controlsMobile: 'Touch Controls',
      thumbnail: thumbnail.trim(),
      svgScene: undefined,
      accentFrom: '#f97316',
      accentTo: '#0ea5e9',
      featured,
      published,
      orientation: 'any',
      engineId,
      customHtmlCode: engineId === 'custom-html' ? customHtmlCode : undefined,
    });
    setFormNotice(`Published "${title.trim()}" to SMART GAME.`);
    resetForm();
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md py-8">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-lg space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-400">
              <Lock className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {hasAdminPin ? 'Administrator Access' : 'Create Admin Passcode'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasAdminPin
                  ? 'Enter your passcode to manage games, thumbnails, and HTML5 files.'
                  : 'Set a local 4+ character passcode to protect the Admin Dashboard.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Administrator Passcode
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter passcode..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {!hasAdminPin && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm Passcode
                </label>
                <input
                  type="password"
                  value={confirmPinInput}
                  onChange={(e) => setConfirmPinInput(e.target.value)}
                  placeholder="Re-enter passcode..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}

            {authError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-orange-500 hover:bg-slate-800 dark:hover:bg-orange-600 py-3 text-sm font-bold text-white min-h-[44px] cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{hasAdminPin ? 'Unlock Admin Panel' : 'Save & Open Admin Panel'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Add HTML5 games, upload thumbnails, edit catalog entries, and manage featured picks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[44px] cursor-pointer self-start"
        >
          <Unlock className="w-4 h-4" />
          <span>Lock Admin</span>
        </button>
      </div>

      {/* Add / Edit Game Form */}
      <form
        onSubmit={handleSaveGame}
        className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-orange-500" />
            <span>{editingId ? 'Edit Existing Game' : 'Add New Game'}</span>
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Game Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Turbo Neon Drift"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GameCategory)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {GAME_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short game summary..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="How to play and score..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          {/* Thumbnail Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Upload Game Thumbnail
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer min-h-[40px]">
                <ImageIcon className="w-4 h-4" />
                <span>Choose Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  className="hidden"
                />
              </label>
              {thumbnail && (
                <button
                  type="button"
                  onClick={() => setThumbnail('')}
                  className="text-xs font-semibold text-rose-500 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* HTML5 Game File Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              HTML5 Game File (.html)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer min-h-[40px]">
                <FileCode2 className="w-4 h-4" />
                <span>Upload HTML5 File</span>
                <input
                  type="file"
                  accept=".html,.htm,text/html"
                  onChange={handleHtmlUpload}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Engine: {engineId}
              </span>
            </div>
          </div>
        </div>

        {engineId === 'custom-html' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              HTML5 Game Code (Editable)
            </label>
            <textarea
              rows={4}
              value={customHtmlCode}
              onChange={(e) => setCustomHtmlCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-emerald-300 font-mono text-xs p-3"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-orange-500"
              />
              <span>Published</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              <span>Featured Banner</span>
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm min-h-[44px] cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Game to Library'}</span>
          </button>
        </div>

        {formNotice && (
          <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            {formNotice}
          </p>
        )}
      </form>

      {/* Catalog Management List */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Manage Games ({games.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {games.map((game) => (
            <div
              key={game.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-12 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800">
                  <GameThumbnail game={game} />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {game.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {game.category} · {game.published ? 'Published' : 'Unpublished'}
                    {game.featured ? ' · Featured' : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => onUpdateGame(game.id, { featured: !game.featured })}
                  aria-label="Toggle featured"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] cursor-pointer transition-colors ${
                    game.featured
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${game.featured ? 'fill-current' : ''}`} />
                  <span>Featured</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateGame(game.id, { published: !game.published })}
                  aria-label="Toggle publish status"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] cursor-pointer transition-colors ${
                    game.published
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {game.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{game.published ? 'Live' : 'Hidden'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => startEdit(game)}
                  aria-label={`Edit ${game.title}`}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                {confirmDeleteId === game.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteGame(game.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer min-h-[40px]"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer min-h-[40px]"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(game.id)}
                    aria-label={`Delete ${game.title}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
