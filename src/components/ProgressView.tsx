import React, { useState } from 'react';
import {
  TrendingDown,
  Clock,
  Activity,
  Sparkles,
  Calendar,
  Tag,
  Heart,
} from 'lucide-react';
import { MoodCheckIn, ExerciseSession, MoodType, StressTrigger } from '../types';
import { MOOD_OPTIONS, STRESS_TRIGGERS } from '../data/wellnessData';

interface ProgressViewProps {
  checkIns: MoodCheckIn[];
  sessions: ExerciseSession[];
  onLogTriggerQuick: (trigger: StressTrigger) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  checkIns,
  sessions,
  onLogTriggerQuick,
}) => {
  const [chartRange, setChartRange] = useState<'7d' | '30d'>('7d');

  // Compute Weekly Average Stress
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyCheckIns = checkIns.filter((c) => c.timestamp >= sevenDaysAgo);
  const weeklyAvgStress =
    weeklyCheckIns.length > 0
      ? (
          weeklyCheckIns.reduce((acc, c) => acc + c.stressLevel, 0) /
          weeklyCheckIns.length
        ).toFixed(1)
      : '4.8';

  const dailyStress = checkIns[0]?.stressLevel ?? 4;

  // Mood distribution
  const moodCounts: Record<string, number> = {};
  checkIns.forEach((c) => {
    moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
  });
  const sortedMoods = Object.entries(moodCounts).sort((a, b) => b[1] - a[1]);
  const mostCommonMood = (sortedMoods[0]?.[0] as MoodType) || 'Stressed';

  // Stress Trigger distribution
  const triggerCounts: Record<string, number> = {};
  checkIns.forEach((c) => {
    c.triggers.forEach((t) => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
  });
  const sortedTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]);
  const topTrigger = sortedTriggers[0];

  // Sessions & Total Minutes
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const categoryCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  });
  const topActivityCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    'Breathing';

  // Chart points
  const chartData = (chartRange === '7d' ? checkIns.slice(0, 7) : checkIns.slice(0, 14))
    .slice()
    .reverse();

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
          Gentle Insights & Patterns
        </span>
        <h1 className="text-3xl sm:text-4xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
          Your Wellness Progress
        </h1>
        <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] mt-1">
          Friendly observations to help you notice what supports your calm. No judgment, and never a medical diagnosis.
        </p>
      </div>

      {/* Friendly Natural-Language Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-[#3A6B56]/10 dark:bg-[#528B72]/15 border border-[#3A6B56]/30 space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
            Weekly Stress Average
          </div>
          <p className="text-base font-medium text-[#1E2621] dark:text-[#ECF0ED]">
            “This week your average stress level was <strong className="font-mono-tabular">{weeklyAvgStress}/10</strong>.”
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
            Common Check-In
          </div>
          <p className="text-base font-medium text-[#1E2621] dark:text-[#ECF0ED]">
            “Your most common check-in was <strong>‘{mostCommonMood}’</strong>.”
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#5A655E] dark:text-[#9CA8A1]">
            Favorite Practice
          </div>
          <p className="text-base font-medium text-[#1E2621] dark:text-[#ECF0ED]">
            “<strong>{topActivityCategory}</strong> sessions were your most-used activity.”
          </p>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
          <div className="flex items-center justify-between text-[#5A655E] dark:text-[#9CA8A1]">
            <span className="text-xs font-semibold uppercase">Today's Stress</span>
            <Activity className="w-4 h-4 text-[#3A6B56]" />
          </div>
          <div className="text-3xl font-mono-tabular font-bold text-[#1E2621] dark:text-[#ECF0ED]">
            {dailyStress}<span className="text-lg font-normal text-[#5A655E]">/10</span>
          </div>
          <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
            Latest check-in: {checkIns[0]?.mood || 'Calm'}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
          <div className="flex items-center justify-between text-[#5A655E] dark:text-[#9CA8A1]">
            <span className="text-xs font-semibold uppercase">Weekly Average</span>
            <TrendingDown className="w-4 h-4 text-[#3A6B56]" />
          </div>
          <div className="text-3xl font-mono-tabular font-bold text-[#1E2621] dark:text-[#ECF0ED]">
            {weeklyAvgStress}<span className="text-lg font-normal text-[#5A655E]">/10</span>
          </div>
          <div className="text-xs text-[#3A6B56] dark:text-[#78B096]">
            Across {weeklyCheckIns.length} check-ins
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
          <div className="flex items-center justify-between text-[#5A655E] dark:text-[#9CA8A1]">
            <span className="text-xs font-semibold uppercase">Relaxation Sessions</span>
            <Sparkles className="w-4 h-4 text-[#D98A6C]" />
          </div>
          <div className="text-3xl font-mono-tabular font-bold text-[#1E2621] dark:text-[#ECF0ED]">
            {totalSessions}
          </div>
          <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
            Completed moments of calm
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
          <div className="flex items-center justify-between text-[#5A655E] dark:text-[#9CA8A1]">
            <span className="text-xs font-semibold uppercase">Total Calm Time</span>
            <Clock className="w-4 h-4 text-[#3A6B56]" />
          </div>
          <div className="text-3xl font-mono-tabular font-bold text-[#1E2621] dark:text-[#ECF0ED]">
            {totalMinutes} <span className="text-base font-normal">min</span>
          </div>
          <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
            Invested in your wellbeing
          </div>
        </div>
      </div>

      {/* Stress Trend Chart & Mood Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stress Level Bar Chart */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-normal">Stress Level Trend</h2>
              <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
                Daily & monthly trend (1 = Peaceful, 10 = High Stress)
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731]">
              <button
                type="button"
                onClick={() => setChartRange('7d')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartRange === '7d' ? 'bg-[#3A6B56] text-white' : 'text-[#5A655E]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setChartRange('30d')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartRange === '30d' ? 'bg-[#3A6B56] text-white' : 'text-[#5A655E]'
                }`}
              >
                Monthly Trend
              </button>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 pt-6 px-2 border-b border-[#E2DDD5] dark:border-[#2C3731]">
            {chartData.map((item) => {
              const heightPct = Math.max(12, item.stressLevel * 10);
              const isHigh = item.stressLevel >= 7;
              const isLow = item.stressLevel <= 4;
              return (
                <div
                  key={item.id}
                  className="flex-1 flex flex-col items-center gap-2 group"
                >
                  <span className="text-[11px] font-mono-tabular font-semibold text-[#5A655E] dark:text-[#9CA8A1]">
                    {item.stressLevel}
                  </span>
                  <div className="w-full max-w-[38px] h-36 bg-[#F7F5F0] dark:bg-[#151A17] rounded-t-xl flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        isHigh
                          ? 'bg-[#D98A6C]'
                          : isLow
                          ? 'bg-[#3A6B56]'
                          : 'bg-[#689983]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${item.date}: Stress ${item.stressLevel}/10 (${item.mood})`}
                    />
                  </div>
                  <span className="text-[10px] font-mono-tabular text-[#5A655E] dark:text-[#9CA8A1] pb-2">
                    {item.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[#5A655E] dark:text-[#9CA8A1]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3A6B56]" /> 1–4 Calm
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#689983]" /> 5–6 Moderate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D98A6C]" /> 7–10 High Stress
            </span>
          </div>
        </div>

        {/* Mood Distribution */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div>
            <h2 className="text-2xl font-normal">Mood Distribution</h2>
            <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
              All emotional check-ins recorded
            </p>
          </div>

          <div className="space-y-3">
            {sortedMoods.map(([moodName, count]) => {
              const moodInfo = MOOD_OPTIONS.find((m) => m.mood === moodName);
              const pct = Math.round((count / Math.max(1, checkIns.length)) * 100);
              return (
                <div key={moodName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2">
                      <span>{moodInfo?.emoji || '🌿'}</span>
                      <span>{moodName}</span>
                    </span>
                    <span className="font-mono-tabular text-[#5A655E] dark:text-[#9CA8A1]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#F7F5F0] dark:bg-[#151A17] overflow-hidden">
                    <div
                      className="h-full bg-[#3A6B56] dark:bg-[#78B096] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stress Trigger Tracking & Session History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stress Trigger Tracking */}
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B56548] dark:text-[#EAB69F]">
              <Tag className="w-3.5 h-3.5" /> Stress Trigger Tracking
            </div>
            <h2 className="text-2xl font-normal">Common Stress Triggers</h2>
            {topTrigger && (
              <p className="text-sm font-medium text-[#3A6B56] dark:text-[#78B096]">
                “{topTrigger[0]} was selected as a stress trigger {topTrigger[1]} times recently.”
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            {sortedTriggers.map(([trig, count]) => {
              const maxCount = sortedTriggers[0]?.[1] || 1;
              const pct = Math.round((count / maxCount) * 100);
              return (
                <div key={trig} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{trig}</span>
                    <span className="font-mono-tabular text-[#5A655E] dark:text-[#9CA8A1]">
                      {count}×
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F7F5F0] dark:bg-[#151A17] overflow-hidden">
                    <div
                      className="h-full bg-[#D98A6C] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E2DDD5] dark:border-[#2C3731] space-y-2">
            <div className="text-xs font-semibold text-[#5A655E] dark:text-[#9CA8A1]">
              Quickly log a trigger you noticed today:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STRESS_TRIGGERS.map((trig) => (
                <button
                  key={trig}
                  type="button"
                  onClick={() => onLogTriggerQuick(trig)}
                  className="px-2.5 py-1 rounded-xl text-xs font-medium bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] hover:border-[#3A6B56] transition cursor-pointer"
                >
                  + {trig}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Before & After Exercise Impact */}
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
              <Calendar className="w-3.5 h-3.5" /> Recent Calming Sessions
            </div>
            <h2 className="text-2xl font-normal">How Activities Helped</h2>
            <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1]">
              Stress levels recorded before and after your completed exercises
            </p>
          </div>

          <div className="space-y-3">
            {sessions.slice(0, 5).map((ses) => (
              <div
                key={ses.id}
                className="p-4 rounded-2xl bg-[#F7F5F0] dark:bg-[#151A17] border border-[#E2DDD5] dark:border-[#2C3731] flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-semibold">{ses.title}</div>
                  <div className="text-xs text-[#5A655E] dark:text-[#9CA8A1] font-mono-tabular">
                    {ses.date} • {ses.durationMinutes} min • {ses.category}
                  </div>
                </div>
                {ses.stressBefore !== undefined && ses.stressAfter !== undefined && (
                  <div className="px-3 py-1.5 rounded-xl bg-[#3A6B56]/12 text-[#3A6B56] dark:text-[#78B096] font-mono-tabular text-xs font-bold shrink-0">
                    {ses.stressBefore}/10 → {ses.stressAfter}/10
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
