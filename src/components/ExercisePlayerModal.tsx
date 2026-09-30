import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Heart,
  CheckCircle2,
  Volume2,
  VolumeX,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Exercise } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface ExercisePlayerModalProps {
  exercise: Exercise | null;
  onClose: () => void;
  onComplete: (exercise: Exercise, stressAfter: number) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  initialStressLevel: number;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  onSelectBreathingPreset?: (exerciseId: string) => void;
}

export const ExercisePlayerModal: React.FC<ExercisePlayerModalProps> = ({
  exercise,
  onClose,
  onComplete,
  isFavorite,
  onToggleFavorite,
  initialStressLevel,
  soundEnabled,
  hapticEnabled,
  onSelectBreathingPreset,
}) => {
  const [isRunning, setIsRunning] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [phaseLabel, setPhaseLabel] = useState<'Breathe in' | 'Hold' | 'Breathe out'>('Breathe in');
  const [phaseCountdown, setPhaseCountdown] = useState(4);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [postStressLevel, setPostStressLevel] = useState(Math.max(1, initialStressLevel - 2));
  const [localSound, setLocalSound] = useState(soundEnabled);

  useEffect(() => {
    if (!exercise) return;
    const totalSecs = exercise.durationMinutes * 60;
    setSecondsRemaining(totalSecs);
    setIsRunning(true);
    setIsCompleted(false);
    setCurrentStepIndex(0);
    setPostStressLevel(Math.max(1, initialStressLevel - 2));

    if (exercise.breathingPattern) {
      setPhaseLabel('Breathe in');
      setPhaseCountdown(exercise.breathingPattern.inhale);
    }

    if (localSound) {
      audioEngine.playGentleChime(432, 1.6);
    }
  }, [exercise, initialStressLevel]);

  // Timer loop for breathing or step-based exercises
  useEffect(() => {
    if (!exercise || !isRunning || isCompleted) return;

    const totalSecs = exercise.durationMinutes * 60;
    const pattern = exercise.breathingPattern;

    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          setIsCompleted(true);
          if (localSound) audioEngine.playGentleChime(528, 2.4);
          audioEngine.triggerHaptic([60, 80, 60], hapticEnabled);
          return 0;
        }

        const nextRemaining = prev - 1;
        const elapsed = totalSecs - nextRemaining;

        if (pattern) {
          const inhale = pattern.inhale;
          const holdIn = pattern.holdIn || 0;
          const exhale = pattern.exhale;
          const holdOut = pattern.holdOut || 0;
          const cycleLength = inhale + holdIn + exhale + holdOut;
          const pos = elapsed % cycleLength;

          if (pos < inhale) {
            if (pos === 0) {
              setPhaseLabel('Breathe in');
              if (localSound) audioEngine.playGentleChime(440, 0.9);
              audioEngine.triggerHaptic(30, hapticEnabled);
            }
            setPhaseCountdown(inhale - pos);
          } else if (pos < inhale + holdIn) {
            if (pos === inhale) {
              setPhaseLabel('Hold');
              audioEngine.triggerHaptic(20, hapticEnabled);
            }
            setPhaseCountdown(inhale + holdIn - pos);
          } else if (pos < inhale + holdIn + exhale) {
            if (pos === inhale + holdIn) {
              setPhaseLabel('Breathe out');
              if (localSound) audioEngine.playGentleChime(396, 1.1);
              audioEngine.triggerHaptic(30, hapticEnabled);
            }
            setPhaseCountdown(inhale + holdIn + exhale - pos);
          } else {
            if (pos === inhale + holdIn + exhale) {
              setPhaseLabel('Hold');
            }
            setPhaseCountdown(cycleLength - pos);
          }
        } else if (exercise.steps && exercise.steps.length > 0) {
          let accumulated = 0;
          for (let i = 0; i < exercise.steps.length; i++) {
            accumulated += exercise.steps[i].durationSeconds;
            if (elapsed < accumulated) {
              setCurrentStepIndex(i);
              break;
            }
          }
        }

        return nextRemaining;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [exercise, isRunning, isCompleted, localSound, hapticEnabled]);

  if (!exercise) return null;

  const handleRestart = () => {
    setSecondsRemaining(exercise.durationMinutes * 60);
    setIsCompleted(false);
    setIsRunning(true);
    setCurrentStepIndex(0);
    if (exercise.breathingPattern) {
      setPhaseLabel('Breathe in');
      setPhaseCountdown(exercise.breathingPattern.inhale);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isBreathing = Boolean(exercise.breathingPattern);
  const currentStep = exercise.steps?.[currentStepIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/85 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
    >
      <div className="relative w-full max-w-xl rounded-3xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] shadow-2xl p-6 sm:p-8">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              {exercise.category} • {exercise.durationMinutes} min
            </span>
            <h2
              id="exercise-modal-title"
              className="text-2xl sm:text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]"
            >
              {exercise.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLocalSound((s) => !s)}
              aria-label={localSound ? 'Mute chimes' : 'Enable chimes'}
              className="p-2.5 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
            >
              {localSound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(exercise.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                isFavorite
                  ? 'bg-rose-500/10 border-rose-400 text-rose-500'
                  : 'border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit exercise"
              className="p-2.5 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Duration Switcher for Breathing Sessions */}
        {isBreathing && !isCompleted && onSelectBreathingPreset && (
          <div className="flex items-center justify-center gap-2 mb-4">
            {[
              { id: 'breath-1min', label: '1-Min Breathing' },
              { id: 'breath-3min', label: '3-Min Calm' },
              { id: 'breath-5min', label: '5-Min Deep Relaxation' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectBreathingPreset(preset.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  exercise.id === preset.id
                    ? 'bg-[#3A6B56] text-white'
                    : 'bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-[#5A655E] dark:text-[#9CA8A1] hover:border-[#3A6B56]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        {/* ACTIVE SESSION VIEW */}
        {!isCompleted ? (
          <div className="space-y-6">
            {isBreathing ? (
              /* Animated Breathing Circle */
              <div className="flex flex-col items-center justify-center py-8">
                <div className="relative flex items-center justify-center w-64 h-64">
                  {/* Outer ambient halo */}
                  <div
                    className={`absolute inset-0 rounded-full transition-all duration-[3500ms] ease-in-out ${
                      !isRunning
                        ? 'scale-95 bg-[#3A6B56]/10'
                        : phaseLabel === 'Breathe in'
                        ? 'scale-115 bg-[#3A6B56]/20 dark:bg-[#528B72]/20'
                        : phaseLabel === 'Hold'
                        ? 'scale-115 bg-[#D98A6C]/20'
                        : 'scale-80 bg-[#3A6B56]/10'
                    }`}
                  />
                  {/* Middle ring */}
                  <div
                    className={`w-52 h-52 rounded-full flex flex-col items-center justify-center border-2 transition-all duration-[3500ms] ease-in-out shadow-inner ${
                      !isRunning
                        ? 'scale-95 bg-white/80 dark:bg-[#151A17]/80 border-[#E2DDD5] dark:border-[#2C3731]'
                        : phaseLabel === 'Breathe in'
                        ? 'scale-110 bg-[#3A6B56] text-white border-[#78B096] shadow-lg'
                        : phaseLabel === 'Hold'
                        ? 'scale-110 bg-[#4A7C66] text-white border-[#EAB69F] shadow-lg'
                        : 'scale-85 bg-[#E6EFEA] dark:bg-[#23332B] text-[#1E2621] dark:text-[#ECF0ED] border-[#3A6B56]/40'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl font-serif-display tracking-wide">
                      {isRunning ? phaseLabel : 'Paused'}
                    </span>
                    <span className="text-2xl font-mono-tabular font-semibold mt-1 opacity-90">
                      {isRunning ? `${phaseCountdown}s` : formatTime(secondsRemaining)}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] mt-4 text-center max-w-sm">
                  {exercise.description}
                </p>
              </div>
            ) : (
              /* Step-by-step Grounding / Body Relaxation / Mindfulness / Reset */
              <div className="p-6 rounded-3xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
                {exercise.steps && (
                  <div className="flex items-center justify-between text-xs font-medium text-[#5A655E] dark:text-[#9CA8A1]">
                    <span>
                      Step {currentStepIndex + 1} of {exercise.steps.length}
                    </span>
                    <div className="flex gap-1.5">
                      {exercise.steps.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentStepIndex(idx)}
                          aria-label={`Go to step ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === currentStepIndex
                              ? 'w-6 bg-[#3A6B56]'
                              : idx < currentStepIndex
                              ? 'w-2 bg-[#3A6B56]/50'
                              : 'w-2 bg-[#E2DDD5] dark:bg-[#2C3731]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {currentStep ? (
                  <div className="space-y-3 py-4">
                    {currentStep.senseCue && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#3A6B56]/10 text-[#3A6B56] dark:text-[#78B096] text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        {currentStep.senseCue}
                      </div>
                    )}
                    <h3 className="text-2xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
                      {currentStep.title}
                    </h3>
                    <p className="text-base sm:text-lg text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
                      {currentStep.instruction}
                    </p>
                  </div>
                ) : (
                  <p className="text-base text-[#5A655E] dark:text-[#9CA8A1]">
                    {exercise.description}
                  </p>
                )}

                {exercise.steps && exercise.steps.length > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-[#E2DDD5] dark:border-[#2C3731]">
                    <button
                      type="button"
                      disabled={currentStepIndex === 0}
                      onClick={() => setCurrentStepIndex((i) => Math.max(0, i - 1))}
                      className="text-xs font-semibold text-[#5A655E] disabled:opacity-40 hover:text-[#1E2621] dark:hover:text-white cursor-pointer"
                    >
                      ← Previous Step
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (exercise.steps && currentStepIndex < exercise.steps.length - 1) {
                          setCurrentStepIndex((i) => i + 1);
                        } else {
                          setIsRunning(false);
                          setIsCompleted(true);
                        }
                      }}
                      className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>
                        {exercise.steps && currentStepIndex < exercise.steps.length - 1
                          ? 'Next Step'
                          : 'Complete Exercise'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Time Remaining & Controls (Start / Pause / Resume / Restart / Exit) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="text-sm font-mono-tabular text-[#5A655E] dark:text-[#9CA8A1]">
                Time remaining: <strong className="text-[#1E2621] dark:text-white">{formatTime(secondsRemaining)}</strong>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="py-3 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold inline-flex items-center gap-2 shadow-sm transition cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="py-3 px-4 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] bg-white dark:bg-[#151A17] hover:bg-black/5 dark:hover:bg-white/5 text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setIsCompleted(true);
                  }}
                  className="py-3 px-4 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-semibold text-[#3A6B56] dark:text-[#78B096] hover:bg-[#3A6B56]/10 transition cursor-pointer"
                >
                  Finish Now
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* COMPLETED VIEW */
          <div className="space-y-6 py-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="text-3xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
                Nice work. Take a moment to notice how you feel.
              </h3>
              <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
                You completed <strong>{exercise.title}</strong> ({exercise.durationMinutes} min).
              </p>
            </div>

            {/* Post-exercise stress check */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-left space-y-3 max-w-md mx-auto">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="post-stress-slider"
                  className="text-sm font-semibold text-[#1E2621] dark:text-[#ECF0ED]"
                >
                  How stressed do you feel after this exercise?
                </label>
                <span className="font-mono-tabular font-bold text-base text-[#3A6B56] dark:text-[#78B096]">
                  {postStressLevel} / 10
                </span>
              </div>
              <input
                id="post-stress-slider"
                type="range"
                min={1}
                max={10}
                value={postStressLevel}
                onChange={(e) => setPostStressLevel(Number(e.target.value))}
                className="w-full calm-slider bg-[#E2DDD5] dark:bg-[#2C3731] rounded-lg"
              />
              <div className="flex justify-between text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                <span>1 • Very calm</span>
                <span>5 • Moderate</span>
                <span>10 • Very stressed</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onComplete(exercise, postStressLevel)}
                className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] text-white font-semibold shadow-md transition cursor-pointer"
              >
                Save & Return
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full sm:w-auto py-3.5 px-6 rounded-2xl border border-[#E2DDD5] dark:border-[#2C3731] text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
              >
                Repeat Exercise
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
