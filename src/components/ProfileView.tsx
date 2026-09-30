import React, { useState } from 'react';
import {
  User as UserIcon,
  Bell,
  Shield,
  Eye,
  Trash2,
  Download,
  LogIn,
  LogOut,
  Check,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { UserPreferences, ExerciseCategory } from '../types';
import { User } from '../firebase';

interface ProfileViewProps {
  preferences: UserPreferences;
  firebaseUser: User | null;
  onUpdatePreferences: (updated: Partial<UserPreferences>) => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onDeleteAllData: () => void;
  onResetDemoData: () => void;
  onExportData: () => void;
  onOpenPremiumModal: () => void;
  onOpenOnboarding: () => void;
}

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const REMINDER_MESSAGES = [
  'Take a 2-minute breathing break 🌿',
  'Check in with yourself.',
  'Take a moment to relax.',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  preferences,
  firebaseUser,
  onUpdatePreferences,
  onSignInGoogle,
  onSignOut,
  onDeleteAllData,
  onResetDemoData,
  onExportData,
  onOpenPremiumModal,
  onOpenOnboarding,
}) => {
  const [nameInput, setNameInput] = useState(preferences.name);
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [testNotificationSent, setTestNotificationSent] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdatePreferences({ name: nameInput.trim() });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const toggleDay = (day: string) => {
    const days = preferences.reminders.days.includes(day)
      ? preferences.reminders.days.filter((d) => d !== day)
      : [...preferences.reminders.days, day];
    onUpdatePreferences({
      reminders: { ...preferences.reminders, days },
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
            Personalization, Accessibility & Privacy
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
            Your Sanctuary Settings
          </h1>
        </div>
        {savedBanner && (
          <div className="px-4 py-2 rounded-2xl bg-[#3A6B56] text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start">
            <Check className="w-4 h-4" /> Preferences saved
          </div>
        )}
      </div>

      {/* Account & Cloud Sync + Membership Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-normal">Profile & Cloud Sync</h2>
                <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                  {firebaseUser
                    ? `Signed in as ${firebaseUser.email} • Private Firestore Sync Active`
                    : 'Using local private sanctuary mode • Sign in with Google to sync across devices'}
                </p>
              </div>
            </div>

            {firebaseUser ? (
              <button
                type="button"
                onClick={onSignOut}
                className="px-4 py-2.5 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignInGoogle}
                className="px-4 py-2.5 rounded-xl bg-[#3A6B56] hover:bg-[#2F5947] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveName} className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label htmlFor="pref-name" className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1] mb-1.5">
                Name / Nickname
              </label>
              <div className="flex gap-2">
                <input
                  id="pref-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2.5 rounded-xl bg-[#3A6B56] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="pref-activity" className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1] mb-1.5">
                Preferred Activity
              </label>
              <select
                id="pref-activity"
                value={preferences.preferredActivity}
                onChange={(e) =>
                  onUpdatePreferences({
                    preferredActivity: e.target.value as ExerciseCategory,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm"
              >
                <option value="Breathing">Breathing</option>
                <option value="Grounding">Grounding</option>
                <option value="Body Relaxation">Body Relaxation</option>
                <option value="Mindfulness">Mindfulness</option>
                <option value="Quick Reset">Quick Reset</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-duration" className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1] mb-1.5">
                Preferred Session Length
              </label>
              <select
                id="pref-duration"
                value={preferences.preferredDuration}
                onChange={(e) =>
                  onUpdatePreferences({
                    preferredDuration: Number(e.target.value) as 1 | 3 | 5 | 10,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm"
              >
                <option value={1}>1 minute</option>
                <option value={3}>3 minutes</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10+ minutes</option>
              </select>
            </div>
          </form>
        </div>

        {/* Plan Status Card */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#3A6B56]/15 to-[#D98A6C]/10 border border-[#3A6B56]/30 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              <Sparkles className="w-4 h-4" /> Membership Plan
            </div>
            <h2 className="text-2xl font-normal">
              {preferences.isPremium ? 'CalmNow Sanctuary Plus' : 'CalmNow Free Plan'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A655E] dark:text-[#9CA8A1]">
              {preferences.isPremium
                ? 'You have full access to all guided sleep audio, progressive muscle relaxation, and unlimited insights.'
                : 'Core breathing, Emergency Calm, grounding, and private journaling are always free.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenPremiumModal}
              className="py-3 px-5 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white text-xs font-semibold transition cursor-pointer"
            >
              {preferences.isPremium ? 'Manage Plan' : 'Explore Sanctuary Plus'}
            </button>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="py-3 px-4 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-medium cursor-pointer"
            >
              Re-run Onboarding Flow
            </button>
          </div>
        </div>
      </div>

      {/* Notifications & Gentle Reminders + Accessibility & Sound */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notifications & Reminders */}
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#3A6B56]" />
              <div>
                <h2 className="text-2xl font-normal">Gentle Reminders</h2>
                <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                  Supportive nudges, never excessive
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.reminders.enabled}
                onChange={(e) =>
                  onUpdatePreferences({
                    reminders: {
                      ...preferences.reminders,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="w-5 h-5 accent-[#3A6B56] rounded"
              />
              <span className="text-xs font-semibold">Enabled</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="rem-time" className="block text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1] mb-1">
                Reminder Time
              </label>
              <input
                id="rem-time"
                type="time"
                value={preferences.reminders.time}
                onChange={(e) =>
                  onUpdatePreferences({
                    reminders: { ...preferences.reminders, time: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label htmlFor="quiet-start" className="block text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1] mb-1">
                Quiet Hours Start
              </label>
              <input
                id="quiet-start"
                type="time"
                value={preferences.reminders.quietHoursStart}
                onChange={(e) =>
                  onUpdatePreferences({
                    reminders: {
                      ...preferences.reminders,
                      quietHoursStart: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label htmlFor="quiet-end" className="block text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1] mb-1">
                Quiet Hours End
              </label>
              <input
                id="quiet-end"
                type="time"
                value={preferences.reminders.quietHoursEnd}
                onChange={(e) =>
                  onUpdatePreferences({
                    reminders: {
                      ...preferences.reminders,
                      quietHoursEnd: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-mono-tabular"
              />
            </div>
          </div>

          {/* Days of Week */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1]">
              Days of Week
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const active = preferences.reminders.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#3A6B56] text-white border-[#3A6B56]'
                        : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gentle Reminder Message */}
          <div className="space-y-2">
            <label htmlFor="rem-msg" className="block text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1]">
              Reminder Message
            </label>
            <select
              id="rem-msg"
              value={preferences.reminders.message}
              onChange={(e) =>
                onUpdatePreferences({
                  reminders: { ...preferences.reminders, message: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm"
            >
              {REMINDER_MESSAGES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setTestNotificationSent(true);
                setTimeout(() => setTestNotificationSent(false), 4000);
              }}
              className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096] hover:underline cursor-pointer"
            >
              Preview Gentle Reminder Banner →
            </button>
            {testNotificationSent && (
              <span className="text-xs px-3 py-1 rounded-xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] font-medium">
                {preferences.reminders.message}
              </span>
            )}
          </div>
        </div>

        {/* Accessibility, Appearance & Sensory Options */}
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-[#3A6B56]" />
            <div>
              <h2 className="text-2xl font-normal">Accessibility & Sensory</h2>
              <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                Customize contrast, motion, font size, sound, and haptics
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                label: 'Dark Sanctuary Mode',
                desc: 'Soft deep moss palette',
                checked: preferences.darkMode,
                onChange: (v: boolean) => onUpdatePreferences({ darkMode: v }),
              },
              {
                label: 'High Contrast Mode',
                desc: 'Maximum text legibility',
                checked: preferences.highContrast,
                onChange: (v: boolean) => onUpdatePreferences({ highContrast: v }),
              },
              {
                label: 'Reduced Motion',
                desc: 'Minimize animations',
                checked: preferences.reducedMotion,
                onChange: (v: boolean) => onUpdatePreferences({ reducedMotion: v }),
              },
              {
                label: 'Gentle Chime Sounds',
                desc: 'Audio cues on breath phases',
                checked: preferences.soundEffects,
                onChange: (v: boolean) => onUpdatePreferences({ soundEffects: v }),
              },
              {
                label: 'Haptic Vibration',
                desc: 'Tactile pulse where supported',
                checked: preferences.hapticFeedback,
                onChange: (v: boolean) => onUpdatePreferences({ hapticFeedback: v }),
              },
              {
                label: 'Spoken Voice Guidance',
                desc: 'Narrate guided audio tracks',
                checked: preferences.voiceGuidance,
                onChange: (v: boolean) => onUpdatePreferences({ voiceGuidance: v }),
              },
            ].map((item) => (
              <label
                key={item.label}
                className="p-3.5 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] flex items-center justify-between gap-2 cursor-pointer"
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold">{item.label}</div>
                  <div className="text-[11px] text-[#5A655E] dark:text-[#9CA8A1]">
                    {item.desc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.onChange(e.target.checked)}
                  className="w-5 h-5 accent-[#3A6B56] rounded shrink-0"
                />
              </label>
            ))}
          </div>

          {/* Font Size Selector */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
              Text & Button Size
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'normal', label: 'Standard' },
                  { id: 'large', label: 'Large Text' },
                  { id: 'xlarge', label: 'Extra Large' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ fontSize: opt.id })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    preferences.fontSize === opt.id
                      ? 'bg-[#3A6B56] text-white border-[#3A6B56]'
                      : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Privacy & Security Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-normal">Privacy, Security & Your Data</h2>
            <p className="text-xs sm:text-sm text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
              Your journal entries, mood check-ins, and stress records are strictly private to you. When signed in, data is stored in your isolated Firebase Firestore user collection protected by owner-only security rules (`request.auth.uid == userId`). We never sell or share personal wellness data and collect only minimal product data needed to show your own progress.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onExportData}
            className="py-3 px-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-semibold inline-flex items-center gap-2 hover:border-[#3A6B56] transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#3A6B56]" />
            <span>Export My Wellness Data (JSON)</span>
          </button>

          <button
            type="button"
            onClick={onResetDemoData}
            className="py-3 px-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-semibold inline-flex items-center gap-2 hover:border-[#3A6B56] transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#3A6B56]" />
            <span>Restore Sample Demo Data</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="py-3 px-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-2 hover:bg-rose-500/20 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete All My Data</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 p-1.5 rounded-2xl bg-rose-500/15 border border-rose-500/40">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-200 px-2">
                Permanently erase all check-ins & journals?
              </span>
              <button
                type="button"
                onClick={() => {
                  onDeleteAllData();
                  setConfirmDelete(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Delete Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#151A17] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
