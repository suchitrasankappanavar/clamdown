import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Play, ShieldAlert, MessageCircleHeart } from 'lucide-react';
import { CoachMessage, Exercise, MoodType } from '../types';
import { EXERCISES } from '../data/wellnessData';
import { generateCoachResponse } from '../services/geminiService';

interface CoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  currentMood: MoodType;
  stressLevel: number;
  onStartExercise: (exercise: Exercise) => void;
}

const QUICK_PROMPTS = [
  "I have an exam tomorrow and I'm panicking.",
  "I can't stop thinking about work.",
  'I had a difficult conversation with someone.',
  'My shoulders feel tight and I feel overwhelmed.',
];

export const CoachModal: React.FC<CoachModalProps> = ({
  isOpen,
  onClose,
  userName,
  currentMood,
  stressLevel,
  onStartExercise,
}) => {
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: `Hi ${userName} 🌿 I'm your CalmNow Wellness Coach. Share what's on your mind, and we can walk through a short calming activity and one or two gentle next steps together.`,
      timestamp: Date.now(),
      suggestedExerciseId: 'breath-3min',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || isLoading) return;

    const userMsg: CoachMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    const result = await generateCoachResponse({
      userMessage: query,
      currentMood,
      stressLevel,
      userName,
    });

    const aiMsg: CoachMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: result.reply,
      timestamp: Date.now(),
      suggestedExerciseId: result.suggestedExerciseId,
      isCrisisAlert: result.isCrisisAlert,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coach-modal-title"
    >
      <div className="relative w-full max-w-2xl h-[85vh] max-h-[740px] flex flex-col rounded-3xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:px-7 border-b border-[#E2DDD5] dark:border-[#2C3731] bg-white/80 dark:bg-[#151A17]/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096] flex items-center justify-center">
              <MessageCircleHeart className="w-5 h-5" />
            </div>
            <div>
              <h2 id="coach-modal-title" className="text-xl font-normal">
                AI Stress Coach
              </h2>
              <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                Supportive everyday wellness guide • Not a medical professional
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Stress Coach"
            className="p-2 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {/* Starter Prompts */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
              Try asking:
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-left text-xs px-3.5 py-2 rounded-xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] text-[#1E2621] dark:text-[#ECF0ED] transition cursor-pointer"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>

          {messages.map((msg) => {
            const suggestedExercise = msg.suggestedExerciseId
              ? EXERCISES.find((e) => e.id === msg.suggestedExerciseId)
              : undefined;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#3A6B56] text-white rounded-br-xs'
                      : msg.isCrisisAlert
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-500 text-amber-950 dark:text-amber-100'
                      : 'bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] rounded-bl-xs'
                  }`}
                >
                  {msg.isCrisisAlert && (
                    <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300 mb-2">
                      <ShieldAlert className="w-5 h-5" />
                      <span>Immediate Crisis & Safety Support</span>
                    </div>
                  )}
                  {msg.content}

                  {msg.role === 'assistant' && suggestedExercise && !msg.isCrisisAlert && (
                    <div className="mt-4 pt-3 border-t border-[#E2DDD5] dark:border-[#2C3731] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096]">
                          Suggested Activity
                        </div>
                        <div className="text-xs font-medium">
                          {suggestedExercise.title} ({suggestedExercise.durationMinutes} min)
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onStartExercise(suggestedExercise);
                        }}
                        className="py-2 px-3.5 rounded-xl bg-[#3A6B56] hover:bg-[#2F5947] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Now</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start">
              <div className="px-4 py-3 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] text-xs text-[#5A655E] dark:text-[#9CA8A1] inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-[#3A6B56]" />
                <span>Taking a gentle breath and thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Footer Input + Safety Notice */}
        <div className="p-4 sm:px-6 border-t border-[#E2DDD5] dark:border-[#2C3731] bg-white/90 dark:bg-[#151A17]/90 space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Share what's stressing you right now..."
              aria-label="Message AI Stress Coach"
              className="flex-1 px-4 py-3 rounded-2xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A6B56]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="p-3.5 rounded-2xl bg-[#3A6B56] hover:bg-[#2F5947] disabled:opacity-40 text-white transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[11px] text-center text-[#5A655E] dark:text-[#9CA8A1]">
            CalmNow is a wellness tool and is not a substitute for professional medical or mental-health care. If you are in immediate danger, call local emergency services or 988.
          </p>
        </div>
      </div>
    </div>
  );
};
