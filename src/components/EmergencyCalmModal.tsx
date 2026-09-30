import React, { useState, useEffect } from 'react';
import { X, Wind, Eye, Sparkles, HeartHandshake, CheckCircle2, ArrowRight } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface EmergencyCalmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteSession: (durationMinutes: number) => void;
  onTryAnotherExercise: () => void;
  soundEnabled: boolean;
  hapticEnabled: boolean;
}

const GROUNDING_ITEMS = [
  { count: 5, label: '5 things you can see', detail: 'Look around slowly and notice 5 comforting objects or colors near you.' },
  { count: 4, label: '4 things you can touch', detail: 'Feel your feet on the floor, your clothes, or the warmth of your hands.' },
  { count: 3, label: '3 things you can hear', detail: 'Listen quietly to 3 sounds in the room or outside.' },
  { count: 2, label: '2 things you can smell', detail: 'Notice 2 subtle scents in the air, or simply the fresh air as you inhale.' },
  { count: 1, label: '1 thing about your breathing', detail: 'Notice 1 steady, supportive breath moving gently in and out.' },
];

const BODY_RELAX_AREAS = [
  { area: 'Shoulders', cue: 'Exhale and let both shoulders drop an inch away from your ears.' },
  { area: 'Jaw & Face', cue: 'Unclench your teeth and let your tongue rest softly in your mouth.' },
  { area: 'Hands & Fingers', cue: 'Uncurl your fingers and let your palms rest open and heavy.' },
  { area: 'Whole Body', cue: 'Feel the chair or floor supporting your full weight effortlessly.' },
];

export const EmergencyCalmModal: React.FC<EmergencyCalmModalProps> = ({
  isOpen,
  onClose,
  onCompleteSession,
  onTryAnotherExercise,
  soundEnabled,
  hapticEnabled,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(40);
  const [breathPhase, setBreathPhase] = useState<'Breathe in' | 'Hold' | 'Breathe out'>('Breathe in');
  const [checkedGrounding, setCheckedGrounding] = useState<number[]>([]);
  const [relaxedAreas, setRelaxedAreas] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setBreathSecondsLeft(40);
    setBreathPhase('Breathe in');
    setCheckedGrounding([]);
    setRelaxedAreas([]);
    if (soundEnabled) {
      audioEngine.playGentleChime(432, 2);
    }
    audioEngine.triggerHaptic(50, hapticEnabled);
  }, [isOpen, soundEnabled, hapticEnabled]);

  // Step 1 timer: 40-second guided breathing (4s inhale, 2s hold, 4s exhale = 10s cycle)
  useEffect(() => {
    if (!isOpen || step !== 1) return;
    const timer = window.setInterval(() => {
      setBreathSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStep(2);
          if (soundEnabled) audioEngine.playGentleChime(528, 1.5);
          return 0;
        }
        const elapsed = 40 - (prev - 1);
        const cycleSec = elapsed % 10;
        if (cycleSec < 4) {
          setBreathPhase('Breathe in');
        } else if (cycleSec < 6) {
          setBreathPhase('Hold');
        } else {
          setBreathPhase('Breathe out');
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step, soundEnabled]);

  if (!isOpen) return null;

  const toggleGrounding = (count: number) => {
    audioEngine.triggerHaptic(25, hapticEnabled);
    setCheckedGrounding((prev) =>
      prev.includes(count) ? prev.filter((c) => c !== count) : [...prev, count]
    );
  };

  const toggleRelaxArea = (area: string) => {
    audioEngine.triggerHaptic(25, hapticEnabled);
    setRelaxedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleFinishBetter = () => {
    if (soundEnabled) audioEngine.playGentleChime(639, 2);
    onCompleteSession(3);
    onClose();
  };

  const handleTryAnother = () => {
    onCompleteSession(3);
    onTryAnotherExercise();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/90 backdrop-blur-lg p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-calm-title"
    >
      <div className="relative w-full max-w-xl rounded-3xl bg-[#1E2622] border border-[#2C3731] text-[#ECF0ED] shadow-2xl p-6 sm:p-9">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#D98A6C]/20 text-[#EAB69F] border border-[#D98A6C]/30">
              Emergency Calm • Step {step} of 4
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Exit Emergency Calm"
            className="p-2 rounded-xl text-[#9CA8A1] hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step progress bar */}
        <div className="grid grid-cols-4 gap-2 mb-8">
          {['1. Breathe', '2. Ground', '3. Relax', '4. Closing'].map((label, idx) => {
            const s = (idx + 1) as 1 | 2 | 3 | 4;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(s)}
                className={`text-left py-2 px-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  step === s
                    ? 'bg-[#3A6B56]/30 border-[#78B096] text-white'
                    : step > s
                    ? 'bg-[#3A6B56]/15 border-[#3A6B56]/40 text-[#9CA8A1]'
                    : 'bg-white/5 border-white/10 text-[#9CA8A1]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* STEP 1: BREATHE */}
        {step === 1 && (
          <div className="text-center space-y-6 py-2">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#78B096] font-semibold">
                <Wind className="w-4 h-4" /> Step 1 — Breathe
              </div>
              <h2 id="emergency-calm-title" className="text-3xl font-normal text-white">
                You are safe right here. Let’s slow your breath.
              </h2>
              <p className="text-sm text-[#9CA8A1]">
                Follow the gentle circle for {breathSecondsLeft} seconds.
              </p>
            </div>

            {/* Breathing Circle */}
            <div className="relative flex items-center justify-center py-8">
              <div
                className={`w-52 h-52 rounded-full flex flex-col items-center justify-center transition-all duration-[3500ms] ease-in-out border-2 ${
                  breathPhase === 'Breathe in'
                    ? 'scale-110 bg-[#3A6B56]/35 border-[#78B096] shadow-[0_0_60px_rgba(82,139,114,0.35)]'
                    : breathPhase === 'Hold'
                    ? 'scale-110 bg-[#D98A6C]/25 border-[#EAB69F]'
                    : 'scale-90 bg-[#3A6B56]/15 border-[#528B72]/60'
                }`}
              >
                <span className="text-2xl font-serif-display tracking-wide text-white">
                  {breathPhase}
                </span>
                <span className="text-xs font-mono-tabular text-[#9CA8A1] mt-2">
                  {breathSecondsLeft}s remaining
                </span>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-3.5 px-7 rounded-2xl bg-[#3A6B56] hover:bg-[#49826A] text-white font-semibold inline-flex items-center gap-2 transition cursor-pointer"
              >
                <span>Continue to Step 2 (Grounding)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: GROUND (5-4-3-2-1) */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#78B096] font-semibold">
                <Eye className="w-4 h-4" /> Step 2 — Ground Your Senses
              </div>
              <h2 id="emergency-calm-title" className="text-2xl sm:text-3xl font-normal text-white">
                5-4-3-2-1 Sensory Grounding
              </h2>
              <p className="text-sm text-[#9CA8A1]">
                Tap each sense as you gently notice it in the space around you.
              </p>
            </div>

            <div className="space-y-2.5">
              {GROUNDING_ITEMS.map((item) => {
                const isDone = checkedGrounding.includes(item.count);
                return (
                  <button
                    key={item.count}
                    type="button"
                    onClick={() => toggleGrounding(item.count)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 cursor-pointer ${
                      isDone
                        ? 'bg-[#3A6B56]/25 border-[#78B096] text-white'
                        : 'bg-white/5 border-white/10 hover:border-white/25 text-[#ECF0ED]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono-tabular font-bold text-sm shrink-0 ${
                        isDone
                          ? 'bg-[#78B096] text-[#151A17]'
                          : 'bg-white/10 text-[#EAB69F]'
                      }`}
                    >
                      {isDone ? '✓' : item.count}
                    </div>
                    <div>
                      <div className="font-semibold text-sm sm:text-base">{item.label}</div>
                      <div className="text-xs text-[#9CA8A1] mt-0.5">{item.detail}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full sm:w-auto py-3.5 px-7 rounded-2xl bg-[#3A6B56] hover:bg-[#49826A] text-white font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Continue to Step 3 (Relax Body)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: RELAX */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#78B096] font-semibold">
                <Sparkles className="w-4 h-4" /> Step 3 — Release Physical Tension
              </div>
              <h2 id="emergency-calm-title" className="text-2xl sm:text-3xl font-normal text-white">
                Soften your shoulders, jaw, hands, and body
              </h2>
              <p className="text-sm text-[#9CA8A1]">
                Tap each area as you consciously let go of tightness.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BODY_RELAX_AREAS.map((item) => {
                const isDone = relaxedAreas.includes(item.area);
                return (
                  <button
                    key={item.area}
                    type="button"
                    onClick={() => toggleRelaxArea(item.area)}
                    className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between gap-2 cursor-pointer ${
                      isDone
                        ? 'bg-[#3A6B56]/25 border-[#78B096] text-white'
                        : 'bg-white/5 border-white/10 hover:border-white/25 text-[#ECF0ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-base">{item.area}</span>
                      <CheckCircle2
                        className={`w-5 h-5 ${
                          isDone ? 'text-[#78B096]' : 'text-white/20'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-[#9CA8A1] leading-relaxed">{item.cue}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="w-full sm:w-auto py-3.5 px-7 rounded-2xl bg-[#3A6B56] hover:bg-[#49826A] text-white font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Continue to Closing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CLOSING */}
        {step === 4 && (
          <div className="text-center space-y-6 py-4">
            <div className="w-16 h-16 rounded-2xl bg-[#3A6B56]/25 border border-[#78B096]/40 text-[#78B096] flex items-center justify-center mx-auto">
              <HeartHandshake className="w-8 h-8" />
            </div>

            <div className="space-y-3 max-w-md mx-auto">
              <h2
                id="emergency-calm-title"
                className="text-3xl font-normal text-white leading-snug"
              >
                You've taken a moment for yourself.
              </h2>
              <p className="text-lg text-[#D5DFD9] leading-relaxed">
                “You've taken a moment for yourself. You don't have to solve everything right now.”
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={handleFinishBetter}
                className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-[#3A6B56] hover:bg-[#49826A] text-white font-semibold transition cursor-pointer"
              >
                I'm feeling better
              </button>
              <button
                type="button"
                onClick={handleTryAnother}
                className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium transition cursor-pointer"
              >
                Try another exercise
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto py-3.5 px-6 rounded-2xl text-[#9CA8A1] hover:text-white font-medium transition cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
