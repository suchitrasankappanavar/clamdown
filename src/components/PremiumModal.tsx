import React from 'react';
import { X, Check, Sparkles, ShieldCheck } from 'lucide-react';

interface PremiumModalProps {
  isOpen: boolean;
  isPremium: boolean;
  onClose: () => void;
  onTogglePremium: (val: boolean) => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  isPremium,
  onClose,
  onTogglePremium,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151A17]/75 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#F7F5F0] dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-[#1E2621] dark:text-[#ECF0ED] shadow-2xl p-6 sm:p-8 my-8">
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#D98A6C]/15 text-[#B56548] dark:text-[#EAB69F] text-xs font-semibold">
            <Sparkles className="w-4 h-4" /> CalmNow Membership Plans
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plans modal"
            className="p-2 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 mb-6">
          <h2 id="premium-modal-title" className="text-3xl font-normal">
            Essential stress relief is always free.
          </h2>
          <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
            Emergency Calm, core breathing, grounding, mood check-ins, and private journaling are always free for everyone. Upgrade to CalmNow Sanctuary Plus anytime to unlock the full audio library and deeper insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Free Plan */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">CalmNow Free</h3>
                <span className="text-sm font-mono-tabular font-semibold text-[#5A655E] dark:text-[#9CA8A1]">
                  $0 / forever
                </span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#5A655E] dark:text-[#9CA8A1]">
                {[
                  '1-Tap Emergency Calm ("I Feel Overwhelmed")',
                  '1-Min, 3-Min & 5-Min Breathing Exercises',
                  '5-4-3-2-1 Sensory Grounding',
                  'Daily Mood & Stress Tracking',
                  'Essential Nature & Ambient Sounds',
                  'Private Journal & Daily Goals',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#3A6B56] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                onTogglePremium(false);
                onClose();
              }}
              className={`w-full py-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                !isPremium
                  ? 'bg-[#F7F5F0] dark:bg-[#1E2622] border-[#3A6B56] text-[#3A6B56] dark:text-[#78B096]'
                  : 'border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5'
              }`}
            >
              {!isPremium ? 'Current Plan (Free)' : 'Switch to Free Plan'}
            </button>
          </div>

          {/* Premium Plan */}
          <div className="p-5 rounded-2xl bg-[#3A6B56]/10 dark:bg-[#528B72]/15 border-2 border-[#3A6B56] dark:border-[#78B096] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-[#3A6B56] dark:text-[#78B096]">
                  Sanctuary Plus
                </h3>
                <span className="text-sm font-mono-tabular font-semibold">
                  $4.99 / mo
                </span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm">
                {[
                  'Everything in Free',
                  'Full Nature, Ambient & Sleep Audio Library',
                  'Unlimited AI Stress Coach Conversations',
                  'AI Journal Recurring Theme Reflections',
                  'Progressive Muscle Relaxation & Body Scans',
                  'Advanced Stress Trigger & Monthly Analytics',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#3A6B56] dark:text-[#78B096] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                onTogglePremium(true);
                onClose();
              }}
              className="w-full py-3 rounded-xl bg-[#3A6B56] hover:bg-[#2F5947] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              {isPremium ? 'Active (Sanctuary Plus Unlocked)' : 'Unlock Sanctuary Plus (Free Demo Trial)'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[#5A655E] dark:text-[#9CA8A1]">
          <ShieldCheck className="w-4 h-4 text-[#3A6B56]" />
          <span>No credit card required in preview — toggle between Free and Premium anytime to test all features.</span>
        </div>
      </div>
    </div>
  );
};
