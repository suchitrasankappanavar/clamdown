import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { MoodType, StressTrigger, MoodCheckIn, Exercise } from '../types';
import { MOOD_OPTIONS, STRESS_TRIGGERS, EXERCISES } from '../data/wellnessData';

interface MoodCheckInModalProps {
  isOpen: boolean;
  initialMood?: MoodType;
  onClose: () => void;
  onSaveCheckIn: (data: Omit<MoodCheckIn, 'id' | 'uid' | 'date' | 'time' | 'timestamp'>) => void;
  onStartRecommendedExercise: (exercise: Exercise) => void;
  onOpenAudioTab: () => void;
  onOpenJournalTab: () => void;
}

export const MoodCheckInModal: React.FC<MoodCheckInModalProps> = ({
  isOpen,
  initialMood = 'Calm',
  onClose,
  onSaveCheckIn,
  onStartRecommendedExercise,
  onOpenAudioTab,
  onOpenJournalTab,
}) => {
  const [selectedMood, setSelectedMood] = useState<MoodType>(initialMood);
  const [stressLevel, setStressLevel] = useState<number>(5);
  const [selectedTriggers, setSelectedTriggers] = useState<StressTrigger[]>([]);
  const [note, setNote] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedMood(initialMood);
      // Set sensible default stress level based on mood
      if (initialMood === 'Stressed' || initialMood === 'Anxious' || initialMood === 'Angry') {
        setStressLevel(7);
      } else if (initialMood === 'Overwhelmed') {
        setStressLevel(9);
      } else if (initialMood === 'Happy' || initialMood === 'Calm') {
        setStressLevel(3);
      } else {
        setStressLevel(5);
      }
      setSelectedTriggers([]);
      setNote('');
      setSavedSuccess(false);
    }
  }, [isOpen, initialMood]);

  if (!isOpen) return null;

  const toggleTrigger = (t: StressTrigger) => {
    setSelectedTriggers((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCheckIn({
      mood: selectedMood,
      stressLevel,
      triggers: selectedTriggers,
      note: note.trim() || undefined,
    });
    setSavedSuccess(true);
  };

  // Post-check-in recommendation logic matching spec:
  // High stress -> breathing + grounding
  // Low mood (Sad) -> relaxation + journaling
  // Anger -> breathing + muscle relaxation
  // Tired -> relaxing sounds
  const getPostCheckInSuggestion = () => {
    if (stressLevel >= 7 || selectedMood === 'Overwhelmed' || selectedMood === 'Anxious') {
      return {
        heading: 'High stress noticed — let’s gently slow things down',
        summary: 'We recommend starting with a short breathing or 5-4-3-2-1 grounding exercise.',
        primaryExercise: EXERCISES.find((e) => e.id === 'ground-54321') || EXERCISES[0],
        secondaryExercise: EXERCISES.find((e) => e.id === 'breath-3min') || EXERCISES[1],
        actionType: 'exercise' as const,
      };
    }
    if (selectedMood === 'Sad') {
      return {
        heading: 'Be extra gentle with yourself today',
        summary: 'For low mood, gentle mindfulness and writing down your thoughts can feel supportive.',
        primaryExercise: EXERCISES.find((e) => e.id === 'mind-2min') || EXERCISES[0],
        actionType: 'journal' as const,
      };
    }
    if (selectedMood === 'Angry') {
      return {
        heading: 'Let’s release physical heat and tension',
        summary: 'Slow breathing and shoulder/jaw muscle relaxation help cool frustration.',
        primaryExercise: EXERCISES.find((e) => e.id === 'body-shoulder') || EXERCISES[0],
        secondaryExercise: EXERCISES.find((e) => e.id === 'breath-slow') || EXERCISES[1],
        actionType: 'exercise' as const,
      };
    }
    if (selectedMood === 'Tired') {
      return {
        heading: 'Rest without effort',
        summary: 'Soothing nature sounds or a gentle full-body relaxation session can help you recharge.',
        primaryExercise: EXERCISES.find((e) => e.id === 'body-full') || EXERCISES[0],
        actionType: 'audio' as const,
      };
    }
    return {
      heading: 'Thank you for checking in with yourself',
      summary: 'A short 1–3 minute breathing break can help maintain your calm rhythm today.',
      primaryExercise: EXERCISES.find((e) => e.id === 'breath-3min') || EXERCISES[0],
      actionType: 'exercise' as const,
    };
  };

  const suggestion = getPostCheckInSuggestion();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/75 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-modal-title"
    >
      <div className="relative w-full max-w-xl rounded-3xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] shadow-2xl p-6 sm:p-8 my-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              Mood & Stress Check-In
            </span>
            <h2 id="checkin-modal-title" className="text-2xl sm:text-3xl font-normal">
              {savedSuccess ? 'Check-In Saved 🌿' : 'How are you feeling right now?'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in"
            className="p-2 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!savedSuccess ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 9 Mood Options */}
            <div>
              <label className="block text-sm font-semibold mb-3">
                Select your current mood
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-3 gap-2.5">
                {MOOD_OPTIONS.map((item) => {
                  const active = selectedMood === item.mood;
                  return (
                    <button
                      key={item.mood}
                      type="button"
                      onClick={() => setSelectedMood(item.mood)}
                      className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? 'bg-[#3A6B56] text-white border-[#3A6B56] shadow-sm'
                          : 'bg-white dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56]/50'
                      }`}
                    >
                      <span className="text-xl" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {item.mood}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 1-10 Stress Slider */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="checkin-stress-slider" className="text-sm font-semibold">
                  How stressed do you feel right now?
                </label>
                <span className="px-2.5 py-1 rounded-lg bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] font-mono-tabular font-bold text-sm">
                  {stressLevel} / 10
                </span>
              </div>
              <input
                id="checkin-stress-slider"
                type="range"
                min={1}
                max={10}
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full calm-slider bg-[#E2DDD5] dark:bg-[#2C3731] rounded-lg"
              />
              <div className="flex justify-between text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                <span>1 • Peaceful</span>
                <span>5 • Moderate</span>
                <span>10 • Overwhelmed</span>
              </div>
            </div>

            {/* Optional Stress Triggers */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Any stress triggers right now? (Optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {STRESS_TRIGGERS.map((trigger) => {
                  const active = selectedTriggers.includes(trigger);
                  return (
                    <button
                      key={trigger}
                      type="button"
                      onClick={() => toggleTrigger(trigger)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        active
                          ? 'bg-[#D98A6C]/20 border-[#D98A6C] text-[#9E5236] dark:text-[#F2B8A2]'
                          : 'bg-white dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] text-[#5A655E] dark:text-[#9CA8A1] hover:border-[#3A6B56]/40'
                      }`}
                    >
                      {trigger}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label htmlFor="checkin-note" className="block text-sm font-semibold mb-2">
                What’s on your mind? (Optional)
              </label>
              <textarea
                id="checkin-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a quick note for yourself..."
                className="w-full p-3.5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A6B56]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-3.5 px-7 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold shadow-md transition cursor-pointer"
              >
                Save Check-In
              </button>
            </div>
          </form>
        ) : (
          /* Post-Check-In Tailored Recommendation View */
          <div className="space-y-6 py-2">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-semibold">
                  Logged: {selectedMood} • Stress {stressLevel}/10
                </div>
                <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-1">
                  {suggestion.heading}
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#3A6B56]/10 dark:bg-[#528B72]/15 border border-[#3A6B56]/30 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
                <Sparkles className="w-4 h-4" /> Recommended Next Step
              </div>
              <p className="text-sm text-[#1E2621] dark:text-[#ECF0ED] leading-relaxed">
                {suggestion.summary}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartRecommendedExercise(suggestion.primaryExercise);
                  }}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Start {suggestion.primaryExercise.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {suggestion.actionType === 'audio' && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAudioTab();
                    }}
                    className="py-3.5 px-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] font-medium text-sm hover:border-[#3A6B56] transition cursor-pointer"
                  >
                    Listen to Nature Sounds
                  </button>
                )}

                {suggestion.actionType === 'journal' && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenJournalTab();
                    }}
                    className="py-3.5 px-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] font-medium text-sm hover:border-[#3A6B56] transition cursor-pointer"
                  >
                    Open Private Journal
                  </button>
                )}

                {suggestion.secondaryExercise && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartRecommendedExercise(suggestion.secondaryExercise!);
                    }}
                    className="py-3.5 px-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] font-medium text-sm hover:border-[#3A6B56] transition cursor-pointer"
                  >
                    Try {suggestion.secondaryExercise.title}
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-medium text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white px-4 py-2 cursor-pointer"
              >
                Done for now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
