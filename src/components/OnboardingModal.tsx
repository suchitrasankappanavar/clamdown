import React, { useState } from 'react';
import { Sparkles, Clock, Bell, ArrowRight, Check } from 'lucide-react';
import { UserPreferences } from '../types';

interface OnboardingModalProps {
  preferences: UserPreferences;
  onComplete: (updated: Partial<UserPreferences>) => void;
  onSkip: () => void;
}

const HELP_OPTIONS = [
  { id: 'Stress', label: 'Stress', desc: 'Quick relief during busy days' },
  { id: 'Relaxation', label: 'Relaxation', desc: 'Unwind physical & mental tension' },
  { id: 'Better focus', label: 'Better focus', desc: 'Clear mental clutter gently' },
  { id: 'Sleep', label: 'Sleep', desc: 'Peaceful evening wind-down' },
  { id: 'Mindfulness', label: 'Mindfulness', desc: 'Stay grounded in the present' },
  { id: 'Emotional balance', label: 'Emotional balance', desc: 'Check in with kindness' },
];

const TIME_OPTIONS: { value: 1 | 3 | 5 | 10; label: string; desc: string }[] = [
  { value: 1, label: '1 minute', desc: 'Ultra-quick breathing resets' },
  { value: 3, label: '3 minutes', desc: 'Short, restorative pauses' },
  { value: 5, label: '5 minutes', desc: 'Deeper calm and grounding' },
  { value: 10, label: '10+ minutes', desc: 'Extended relaxation & audio' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  preferences,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState(preferences.name === 'Alex' ? '' : preferences.name);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(
    preferences.focusAreas.length > 0 ? preferences.focusAreas : ['Stress', 'Relaxation']
  );
  const [selectedDuration, setSelectedDuration] = useState<1 | 3 | 5 | 10>(
    preferences.preferredDuration || 3
  );
  const [reminderTime, setReminderTime] = useState(preferences.reminders.time || '14:30');

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleFinish = (enableReminders: boolean) => {
    onComplete({
      name: name.trim() || 'Alex',
      onboarded: true,
      focusAreas: selectedAreas.length > 0 ? selectedAreas : ['Stress'],
      preferredDuration: selectedDuration,
      reminders: {
        ...preferences.reminders,
        enabled: enableReminders,
        time: reminderTime,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/75 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] shadow-2xl p-6 sm:p-9 text-[#1E2621] dark:text-[#ECF0ED] transition-all">
        {/* Top bar: progress dots + skip */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2" aria-label={`Step ${step} of 4`}>
            {[1, 2, 3, 4].map((s) => (
              <span
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  s === step
                    ? 'w-8 bg-[#3A6B56] dark:bg-[#528B72]'
                    : s < step
                    ? 'w-2.5 bg-[#3A6B56]/50'
                    : 'w-2.5 bg-[#D5CFC4] dark:bg-[#34423B]'
                }`}
              />
            ))}
          </div>
          <button
            onClick={onSkip}
            className="text-sm font-medium text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white px-3 py-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition"
          >
            Skip
          </button>
        </div>

        {/* Screen 1 */}
        {step === 1 && (
          <div className="space-y-6 py-2">
            <div className="w-16 h-16 rounded-2xl bg-[#3A6B56]/15 dark:bg-[#528B72]/20 flex items-center justify-center text-3xl">
              🌿
            </div>
            <div className="space-y-3">
              <h1
                id="onboarding-title"
                className="text-3xl sm:text-4xl font-normal tracking-tight text-[#1E2621] dark:text-[#ECF0ED]"
              >
                Welcome to CalmNow 🌿
              </h1>
              <p className="text-lg text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
                Small moments of calm can make a difference. Take 1 to 10 minutes whenever you need a peaceful pause.
              </p>
            </div>

            <div className="pt-2">
              <label
                htmlFor="onboarding-name"
                className="block text-sm font-medium text-[#5A655E] dark:text-[#9CA8A1] mb-2"
              >
                What should we call you? (Optional)
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alex"
                className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] focus:outline-none focus:ring-2 focus:ring-[#3A6B56]"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-4 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Screen 2 */}
        {step === 2 && (
          <div className="space-y-6 py-2">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
                <Sparkles className="w-4 h-4" /> Personalize Your Sanctuary
              </div>
              <h2
                id="onboarding-title"
                className="text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]"
              >
                What would you like help with?
              </h2>
              <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
                Choose as many as feel helpful right now.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HELP_OPTIONS.map((opt) => {
                const active = selectedAreas.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleArea(opt.id)}
                    className={`text-left p-4 rounded-2xl border transition flex items-start justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#3A6B56]/12 border-[#3A6B56] dark:bg-[#528B72]/20 dark:border-[#78B096]'
                        : 'bg-white dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56]/50'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#1E2621] dark:text-[#ECF0ED]">
                        {opt.label}
                      </div>
                      <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        active
                          ? 'bg-[#3A6B56] text-white'
                          : 'border border-[#C7C0B5] dark:border-[#3E4C44]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3.5 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Screen 3 */}
        {step === 3 && (
          <div className="space-y-6 py-2">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
                <Clock className="w-4 h-4" /> Your Pace
              </div>
              <h2
                id="onboarding-title"
                className="text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]"
              >
                How much time do you usually have?
              </h2>
              <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
                We will tailor our daily recommendations to fit comfortably in your schedule.
              </p>
            </div>

            <div className="space-y-3">
              {TIME_OPTIONS.map((opt) => {
                const active = selectedDuration === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedDuration(opt.value)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#3A6B56]/12 border-[#3A6B56] dark:bg-[#528B72]/20 dark:border-[#78B096]'
                        : 'bg-white dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56]/50'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-base text-[#1E2621] dark:text-[#ECF0ED]">
                        {opt.label}
                      </div>
                      <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        active
                          ? 'border-[#3A6B56] bg-[#3A6B56] text-white'
                          : 'border-[#C7C0B5] dark:border-[#3E4C44]'
                      }`}
                    >
                      {active && <span className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-3.5 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Screen 4 */}
        {step === 4 && (
          <div className="space-y-6 py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#D98A6C]/15 text-[#D98A6C] flex items-center justify-center">
              <Bell className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2
                id="onboarding-title"
                className="text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]"
              >
                Would you like gentle reminders?
              </h2>
              <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
                A single, supportive nudge like “Take a 2-minute breathing break 🌿” during the day. Never excessive, and always respectful of quiet hours.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-[#1E2621] dark:text-[#ECF0ED]">
                  Preferred check-in time
                </div>
                <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                  You can change this anytime in Settings
                </div>
              </div>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                aria-label="Preferred reminder time"
                className="px-3 py-2 rounded-xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-mono-tabular"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="flex-1 py-4 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold shadow-md transition cursor-pointer"
              >
                Yes, enable gentle reminders
              </button>
              <button
                type="button"
                onClick={() => handleFinish(false)}
                className="py-4 px-6 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] bg-white dark:bg-[#151A17] text-[#1E2621] dark:text-[#ECF0ED] font-medium hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
              >
                Not now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
