import React, { useState, useEffect } from 'react';
import {
  BookHeart,
  Sparkles,
  Search,
  Edit3,
  Trash2,
  Lock,
  Check,
  Heart,
  RefreshCw,
} from 'lucide-react';
import { JournalEntry, MoodType, StressTrigger } from '../types';
import { JOURNAL_PROMPTS, MOOD_OPTIONS, STRESS_TRIGGERS } from '../data/wellnessData';
import { generateJournalReflection } from '../services/geminiService';

interface JournalViewProps {
  entries: JournalEntry[];
  favorites: string[];
  initialPrompt?: string;
  onSaveEntry: (
    entry: Omit<JournalEntry, 'id' | 'uid' | 'date' | 'time' | 'timestamp'>,
    editingId?: string
  ) => void;
  onDeleteEntry: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  favorites,
  initialPrompt,
  onSaveEntry,
  onDeleteEntry,
  onToggleFavorite,
}) => {
  const [selectedPrompt, setSelectedPrompt] = useState<string>(
    initialPrompt || JOURNAL_PROMPTS[0]
  );
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodType>('Calm');
  const [stressLevel, setStressLevel] = useState<number>(4);
  const [triggers, setTriggers] = useState<StressTrigger[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiReflection, setAiReflection] = useState<string>('');
  const [loadingReflection, setLoadingReflection] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setSelectedPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    let mounted = true;
    setLoadingReflection(true);
    generateJournalReflection(entries).then((res) => {
      if (mounted) {
        setAiReflection(res);
        setLoadingReflection(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [entries.length]);

  const toggleTrigger = (t: StressTrigger) => {
    setTriggers((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSaveEntry(
      {
        prompt: selectedPrompt,
        content: content.trim(),
        mood,
        stressLevel,
        triggers,
      },
      editingId || undefined
    );
    setContent('');
    setTriggers([]);
    setEditingId(null);
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setSelectedPrompt(entry.prompt);
    setContent(entry.content);
    setMood(entry.mood);
    setStressLevel(entry.stressLevel);
    setTriggers(entry.triggers);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredEntries = entries.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.content.toLowerCase().includes(q) ||
      e.prompt.toLowerCase().includes(q) ||
      e.mood.toLowerCase().includes(q) ||
      e.triggers.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
            <Lock className="w-3.5 h-3.5" /> Private & Encrypted Sanctuary
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
            Quick Reflections Journal
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Journal Composer */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-6 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-normal">
              {editingId ? 'Edit Journal Entry' : 'Write a Reflection'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setContent('');
                }}
                className="text-xs font-semibold text-[#5A655E] hover:text-[#1E2621] cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {/* Guided Prompts Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
              Choose a guided prompt (or write freely)
            </label>
            <div className="flex flex-wrap gap-2">
              {JOURNAL_PROMPTS.map((prompt) => {
                const active = selectedPrompt === prompt;
                const favId = `prompt:${prompt}`;
                const isFav = favorites.includes(favId);
                return (
                  <div
                    key={prompt}
                    className={`inline-flex items-center rounded-2xl border transition ${
                      active
                        ? 'bg-[#3A6B56] text-white border-[#3A6B56]'
                        : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPrompt(prompt)}
                      className="px-3.5 py-2 text-xs font-medium text-left cursor-pointer"
                    >
                      {prompt}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(favId)}
                      aria-label="Favorite prompt"
                      className="pr-2.5 py-2 opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'fill-rose-400 text-rose-400' : ''
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Textarea */}
          <div className="space-y-2">
            <label htmlFor="journal-content" className="block text-sm font-semibold text-[#3A6B56] dark:text-[#78B096]">
              “{selectedPrompt}”
            </label>
            <textarea
              id="journal-content"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Take a slow breath and let your thoughts flow without judgment..."
              required
              className="w-full p-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm sm:text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#3A6B56]"
            />
          </div>

          {/* Mood & Stress Slider Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
              <label htmlFor="journal-mood" className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
                Current Mood
              </label>
              <select
                id="journal-mood"
                value={mood}
                onChange={(e) => setMood(e.target.value as MoodType)}
                className="w-full bg-transparent text-sm font-semibold focus:outline-none"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.mood} value={m.mood} className="text-black">
                    {m.emoji} {m.mood}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
                  Stress Level
                </span>
                <span className="font-mono-tabular text-[#3A6B56] dark:text-[#78B096]">
                  {stressLevel}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={stressLevel}
                aria-label="Journal stress level"
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full calm-slider bg-[#E2DDD5] dark:bg-[#2C3731] rounded-lg"
              />
            </div>
          </div>

          {/* Stress Triggers */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
              Related Stress Triggers (Optional)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STRESS_TRIGGERS.map((t) => {
                const active = triggers.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTrigger(t)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-[#D98A6C]/20 border-[#D98A6C] text-[#9E5236] dark:text-[#F2B8A2]'
                        : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] text-[#5A655E] dark:text-[#9CA8A1]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{editingId ? 'Update Journal Entry' : 'Save Private Entry'}</span>
          </button>
        </form>

        {/* Right: AI Theme Reflection + Past Entries List */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI-Powered Recurring Themes Reflection Card */}
          <div className="p-6 rounded-3xl bg-[#3A6B56]/10 dark:bg-[#528B72]/15 border border-[#3A6B56]/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
                <Sparkles className="w-4 h-4" /> Gentle Theme Reflection
              </div>
              <button
                type="button"
                onClick={async () => {
                  setLoadingReflection(true);
                  const res = await generateJournalReflection(entries);
                  setAiReflection(res);
                  setLoadingReflection(false);
                }}
                aria-label="Refresh reflection"
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#3A6B56] dark:text-[#78B096] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingReflection ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <p className="text-sm text-[#1E2621] dark:text-[#ECF0ED] leading-relaxed">
              {loadingReflection ? 'Noticing gentle themes across your recent entries...' : aiReflection}
            </p>
            <p className="text-[11px] text-[#5A655E] dark:text-[#9CA8A1]">
              Reflections highlight everyday patterns and never make medical diagnoses.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#5A655E] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search journal entries, prompts, or triggers..."
              aria-label="Search journal entries"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A6B56]"
            />
          </div>

          {/* Entries List */}
          <div className="space-y-4">
            {filteredEntries.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-center space-y-2">
                <BookHeart className="w-8 h-8 text-[#3A6B56] mx-auto opacity-60" />
                <div className="font-semibold text-sm">No matching journal entries</div>
                <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                  Your reflections will appear here safely.
                </p>
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                    <span className="font-mono-tabular">
                      {entry.date} • {entry.time}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#F7F5F0] dark:bg-[#151A17] font-semibold text-[#1E2621] dark:text-[#ECF0ED]">
                        {entry.mood} ({entry.stressLevel}/10)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEdit(entry)}
                        aria-label="Edit journal entry"
                        className="p-1 hover:text-[#3A6B56] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete journal entry"
                        className="p-1 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096]">
                    “{entry.prompt}”
                  </div>
                  <p className="text-sm text-[#1E2621] dark:text-[#ECF0ED] leading-relaxed whitespace-pre-line">
                    {entry.content}
                  </p>

                  {entry.triggers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.triggers.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-[#D98A6C]/15 text-[#9E5236] dark:text-[#F2B8A2]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
