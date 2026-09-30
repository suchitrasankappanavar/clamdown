import React, { useState } from 'react';
import {
  Wind,
  Volume2,
  BookHeart,
  Sparkles,
  HeartHandshake,
  CheckCircle2,
  Clock,
  Play,
  Heart,
  MessageCircleHeart,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Exercise,
  AudioTrack,
  MoodType,
  MoodCheckIn,
  ExerciseSession,
  UserPreferences,
} from '../types';
import { MOOD_OPTIONS, EXERCISES, DAILY_GOALS, AUDIO_TRACKS } from '../data/wellnessData';
import { getSmartRecommendations } from '../utils/recommendations';

interface HomeViewProps {
  preferences: UserPreferences;
  checkIns: MoodCheckIn[];
  sessions: ExerciseSession[];
  onOpenEmergencyCalm: () => void;
  onOpenMoodCheckIn: (initialMood?: MoodType) => void;
  onQuickStressUpdate: (level: number) => void;
  onStartExercise: (exercise: Exercise) => void;
  onOpenAudioTrack: (track?: AudioTrack) => void;
  onOpenJournal: (prompt?: string) => void;
  onOpenCoach: () => void;
  onToggleGoal: (goalId: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  preferences,
  checkIns,
  sessions,
  onOpenEmergencyCalm,
  onOpenMoodCheckIn,
  onQuickStressUpdate,
  onStartExercise,
  onOpenAudioTrack,
  onOpenJournal,
  onOpenCoach,
  onToggleGoal,
  onToggleFavorite,
}) => {
  const [availableMinutes, setAvailableMinutes] = useState<1 | 3 | 5 | 10>(
    preferences.preferredDuration || 3
  );

  const latestCheckIn = checkIns[0];
  const currentMood: MoodType = latestCheckIn?.mood || 'Calm';
  const currentStress: number = latestCheckIn?.stressLevel ?? 4;

  const recommendations = getSmartRecommendations({
    mood: currentMood,
    stressLevel: currentStress,
    availableMinutes,
    recentSessions: sessions,
  });

  const homeMoodButtons = MOOD_OPTIONS.filter((m) => m.homeQuick);

  const completedGoalsCount = preferences.completedGoalsToday.length;
  const totalGoalsCount = DAILY_GOALS.length;

  const quickBreathing1 = EXERCISES.find((e) => e.id === 'breath-1min')!;
  const quickBreathing3 = EXERCISES.find((e) => e.id === 'breath-3min')!;
  const quickRelax5 = EXERCISES.find((e) => e.id === 'breath-5min')!;

  return (
    <div className="space-y-8 pb-10">
      {/* Top Hero Greeting & Emergency Calm Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Calming Greeting Card */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              Take a moment for yourself 🌿
            </span>
            <h1 className="text-3xl sm:text-4xl font-normal text-[#1E2621] dark:text-[#ECF0ED] leading-tight">
              Hello, {preferences.name}. How are you feeling today?
            </h1>
            <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
              Every small pause counts. Choose a mood below to check in or start a 1-minute reset.
            </p>
          </div>

          {/* 6 Quick Mood Buttons from Spec */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {homeMoodButtons.map((item) => {
                const isSelected = latestCheckIn?.mood === item.mood;
                return (
                  <button
                    key={item.mood}
                    type="button"
                    onClick={() => onOpenMoodCheckIn(item.mood)}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#3A6B56] text-white border-[#3A6B56] shadow-sm'
                        : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56]'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Today's Stress Level Bar */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
                  Today's Stress Level:
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] font-mono-tabular font-bold text-sm">
                  {currentStress} / 10
                </span>
              </div>

              <div className="flex items-center gap-3 flex-1 max-w-xs">
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={currentStress}
                  aria-label="Adjust today's stress level"
                  onChange={(e) => onQuickStressUpdate(Number(e.target.value))}
                  className="w-full calm-slider bg-[#E2DDD5] dark:bg-[#2C3731] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => onOpenMoodCheckIn(currentMood)}
                  className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096] hover:underline shrink-0 cursor-pointer"
                >
                  Full Check-In →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Prominent "I FEEL OVERWHELMED" Emergency-Calm Card */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#233D32] via-[#1E2E27] to-[#17221D] text-white border border-[#3A6B56]/40 shadow-lg flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#D98A6C]/25 text-[#F4C4B2] text-xs font-semibold">
              <HeartHandshake className="w-4 h-4" /> Immediate 1-Tap Support
            </div>
            <h2 className="text-2xl sm:text-3xl font-normal text-white leading-snug">
              Need a calm anchor right this second?
            </h2>
            <p className="text-sm text-[#C6D4CD] leading-relaxed">
              Starts an immediate, gentle 4-step sequence: slow breathing, 5-4-3-2-1 sensory grounding, and shoulder & jaw release.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenEmergencyCalm}
            className="w-full py-5 px-6 rounded-2xl bg-[#D98A6C] hover:bg-[#C97859] text-[#151A17] font-bold text-base sm:text-lg tracking-wide shadow-lg transition transform active:scale-[0.99] flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>I FEEL OVERWHELMED</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Quick Actions Strip (1-Min Breathing, 3-Min Calm, 5-Min Relaxation, Sounds, Journal) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
            Quick Actions
          </h2>
          <span className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
            1–5 minute instant stress relief
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <button
            type="button"
            onClick={() => onStartExercise(quickBreathing1)}
            className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-left transition group flex flex-col justify-between gap-4 cursor-pointer shadow-2xs"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center group-hover:bg-[#3A6B56] group-hover:text-white transition">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base text-[#1E2621] dark:text-[#ECF0ED]">
                1-Minute Breathing
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                Simple slow breath
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartExercise(quickBreathing3)}
            className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-left transition group flex flex-col justify-between gap-4 cursor-pointer shadow-2xs"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center group-hover:bg-[#3A6B56] group-hover:text-white transition">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base text-[#1E2621] dark:text-[#ECF0ED]">
                3-Minute Calm
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                Settle nervous system
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartExercise(quickRelax5)}
            className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-left transition group flex flex-col justify-between gap-4 cursor-pointer shadow-2xs"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center group-hover:bg-[#3A6B56] group-hover:text-white transition">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base text-[#1E2621] dark:text-[#ECF0ED]">
                5-Minute Relaxation
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                Deep extended calm
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenAudioTrack(AUDIO_TRACKS[0])}
            className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-left transition group flex flex-col justify-between gap-4 cursor-pointer shadow-2xs"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#D98A6C]/15 text-[#B56548] dark:text-[#EAB69F] flex items-center justify-center group-hover:bg-[#D98A6C] group-hover:text-white transition">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base text-[#1E2621] dark:text-[#ECF0ED]">
                Sounds
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                Rain, ocean & ambient
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenJournal()}
            className="col-span-2 sm:col-span-1 p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-left transition group flex flex-col justify-between gap-4 cursor-pointer shadow-2xs"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center group-hover:bg-[#3A6B56] group-hover:text-white transition">
              <BookHeart className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base text-[#1E2621] dark:text-[#ECF0ED]">
                Journal
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-0.5">
                Private reflection
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Smart Recommendations + Available Time Selector */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Smart Recommendations
            </div>
            <h2 className="text-2xl sm:text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
              Recommended for you right now
            </h2>
            <p className="text-xs sm:text-sm text-[#5A655E] dark:text-[#9CA8A1]">
              Tailored to your mood (<strong>{currentMood}</strong>), stress level (<strong>{currentStress}/10</strong>), and available time.
            </p>
          </div>

          {/* Time selector: [1 min] [3 min] [5 min] [10 min] */}
          <div className="flex flex-col sm:items-end gap-1.5">
            <span className="text-xs font-medium text-[#5A655E] dark:text-[#9CA8A1]">
              How much time do you have?
            </span>
            <div className="inline-flex p-1 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731]">
              {([1, 3, 5, 10] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setAvailableMinutes(mins)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    availableMinutes === mins
                      ? 'bg-[#3A6B56] text-white shadow-2xs'
                      : 'text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, idx) => {
            const isFav = preferences.favorites.includes(rec.id);
            return (
              <div
                key={rec.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition ${
                  idx === 0
                    ? 'bg-[#3A6B56]/8 dark:bg-[#528B72]/15 border-[#3A6B56]/40'
                    : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E2622] text-[#3A6B56] dark:text-[#78B096] text-xs font-semibold border border-[#E2DDD5] dark:border-[#2C3731]">
                      {rec.badge}
                    </span>
                    {rec.type !== 'emergency' && rec.type !== 'journal' && (
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(rec.id)}
                        aria-label="Toggle favorite"
                        className="p-1.5 rounded-lg text-[#5A655E] hover:text-rose-500 transition cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-rose-500 text-rose-500' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-[#1E2621] dark:text-[#ECF0ED]">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
                    {rec.subtitle}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#E2DDD5]/70 dark:border-[#2C3731]">
                  <div className="text-[11px] text-[#3A6B56] dark:text-[#78B096] font-medium">
                    ✦ {rec.reason}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (rec.type === 'emergency') onOpenEmergencyCalm();
                      else if (rec.type === 'journal')
                        onOpenJournal('What is within your control?');
                      else if (rec.type === 'audio' && rec.audio)
                        onOpenAudioTrack(rec.audio);
                      else if (rec.exercise) onStartExercise(rec.exercise);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#3A6B56] hover:bg-[#2F5947] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start ({rec.durationMinutes} min)</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Grid: Daily Goals (Non-judgmental) & AI Stress Coach Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Wellness Goals */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
                Gentle Daily Intentions
              </h2>
              <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                It's okay to take things at your own pace. That's okay—you can start again whenever you're ready.
              </p>
            </div>
            <div className="px-3.5 py-1.5 rounded-2xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] font-mono-tabular text-xs font-bold self-start sm:self-auto">
              {completedGoalsCount} of {totalGoalsCount} moments taken
            </div>
          </div>

          {/* Gentle progress bar */}
          <div className="w-full h-2.5 rounded-full bg-[#F7F5F0] dark:bg-[#151A17] overflow-hidden">
            <div
              className="h-full bg-[#3A6B56] dark:bg-[#78B096] rounded-full transition-all duration-500"
              style={{ width: `${(completedGoalsCount / totalGoalsCount) * 100}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {DAILY_GOALS.map((goal) => {
              const done = preferences.completedGoalsToday.includes(goal.id);
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onToggleGoal(goal.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between gap-4 cursor-pointer ${
                    done
                      ? 'bg-[#3A6B56]/10 border-[#3A6B56]/40 text-[#1E2621] dark:text-[#ECF0ED]'
                      : 'bg-[#F7F5F0] dark:bg-[#151A17] border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56]/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        done
                          ? 'text-[#3A6B56] dark:text-[#78B096]'
                          : 'text-[#C7C0B5] dark:text-[#3E4C44]'
                      }`}
                    />
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          done ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {goal.title}
                      </div>
                      <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                        {goal.description}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#3A6B56] dark:text-[#78B096] shrink-0">
                    {done ? 'Completed' : 'Mark done'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Stress Coach Card */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center">
              <MessageCircleHeart className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
              AI Stress Coach
            </h2>
            <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
              Need to talk through a stressful moment? Share what’s on your mind—like exam panic, work thoughts, or a difficult conversation—for a supportive pause and practical next step.
            </p>
            <div className="space-y-2 pt-1">
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] italic p-3 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17]">
                “I have an exam tomorrow and I'm panicking.”
              </div>
              <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] italic p-3 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17]">
                “I can't stop thinking about work.”
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCoach}
            className="w-full py-4 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
          >
            <MessageCircleHeart className="w-4 h-4" />
            <span>Open AI Stress Coach</span>
          </button>
        </div>
      </section>
    </div>
  );
};
