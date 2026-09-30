import { Exercise, AudioTrack, MoodType, ExerciseSession } from '../types';
import { EXERCISES, AUDIO_TRACKS } from '../data/wellnessData';

export interface SmartRecommendationItem {
  id: string;
  type: 'exercise' | 'audio' | 'emergency' | 'journal';
  title: string;
  subtitle: string;
  durationMinutes: number;
  reason: string;
  badge: string;
  exercise?: Exercise;
  audio?: AudioTrack;
}

export function getSmartRecommendations(params: {
  mood: MoodType;
  stressLevel: number;
  availableMinutes: 1 | 3 | 5 | 10;
  recentSessions: ExerciseSession[];
}): SmartRecommendationItem[] {
  const { mood, stressLevel, availableMinutes, recentSessions } = params;
  const results: SmartRecommendationItem[] = [];

  const findEx = (id: string) => EXERCISES.find((e) => e.id === id);
  const findAudio = (id: string) => AUDIO_TRACKS.find((a) => a.id === id);

  // Rule 1: High stress (8-10) or Overwhelmed
  if (stressLevel >= 8 || mood === 'Overwhelmed') {
    results.push({
      id: 'rec-emergency',
      type: 'emergency',
      title: 'Emergency Calm Sequence',
      subtitle: 'Step-by-step breathe, 5-4-3-2-1 ground, and body release',
      durationMinutes: 2,
      reason: 'Recommended for high stress (8–10/10)',
      badge: 'Immediate Relief',
    });

    const breathEx =
      availableMinutes === 1
        ? findEx('breath-1min')
        : findEx('breath-3min');
    if (breathEx) {
      results.push({
        id: breathEx.id,
        type: 'exercise',
        title: breathEx.title,
        subtitle: breathEx.description,
        durationMinutes: breathEx.durationMinutes,
        reason: 'Slows heart rate and calms acute tension',
        badge: `${breathEx.durationMinutes} min • Breathing`,
        exercise: breathEx,
      });
    }

    const groundEx = findEx('ground-54321');
    if (groundEx) {
      results.push({
        id: groundEx.id,
        type: 'exercise',
        title: groundEx.title,
        subtitle: groundEx.description,
        durationMinutes: groundEx.durationMinutes,
        reason: 'Anchors your senses in the present room',
        badge: '3 min • Grounding',
        exercise: groundEx,
      });
    }
    return results;
  }

  // Rule 2: Tired mood
  if (mood === 'Tired') {
    const rain = findAudio('audio-rain');
    if (rain) {
      results.push({
        id: rain.id,
        type: 'audio',
        title: rain.title,
        subtitle: rain.subtitle,
        durationMinutes: availableMinutes,
        reason: 'Soothing nature soundscape for low energy',
        badge: 'Nature Sounds',
        audio: rain,
      });
    }

    const bodyEx = findEx('body-full') || findEx('body-shoulder');
    if (bodyEx) {
      results.push({
        id: bodyEx.id,
        type: 'exercise',
        title: bodyEx.title,
        subtitle: bodyEx.description,
        durationMinutes: bodyEx.durationMinutes,
        reason: 'Gentle physical rest when feeling tired',
        badge: `${bodyEx.durationMinutes} min • Body Relaxation`,
        exercise: bodyEx,
      });
    }

    const sleepAudio = findAudio('audio-guided-sleep') || findAudio('audio-guided-short');
    if (sleepAudio) {
      results.push({
        id: sleepAudio.id,
        type: 'audio',
        title: sleepAudio.title,
        subtitle: sleepAudio.subtitle,
        durationMinutes: sleepAudio.defaultMinutes,
        reason: 'Guided rest to recharge without effort',
        badge: 'Guided Audio',
        audio: sleepAudio,
      });
    }
    return results;
  }

  // Rule 3: Angry mood
  if (mood === 'Angry') {
    const slowBreath = findEx('breath-slow');
    if (slowBreath) {
      results.push({
        id: slowBreath.id,
        type: 'exercise',
        title: slowBreath.title,
        subtitle: slowBreath.description,
        durationMinutes: slowBreath.durationMinutes,
        reason: 'Extended exhales cool frustration and heat',
        badge: '2 min • Slow Breathing',
        exercise: slowBreath,
      });
    }

    const shoulderEx = findEx('body-shoulder');
    if (shoulderEx) {
      results.push({
        id: shoulderEx.id,
        type: 'exercise',
        title: shoulderEx.title,
        subtitle: shoulderEx.description,
        durationMinutes: shoulderEx.durationMinutes,
        reason: 'Unclenches jaw, neck, and shoulder tension',
        badge: '2 min • Muscle Relaxation',
        exercise: shoulderEx,
      });
    }

    const groundEx = findEx('ground-54321');
    if (groundEx) {
      results.push({
        id: groundEx.id,
        type: 'exercise',
        title: groundEx.title,
        subtitle: groundEx.description,
        durationMinutes: groundEx.durationMinutes,
        reason: 'Creates space before responding',
        badge: '3 min • Grounding',
        exercise: groundEx,
      });
    }
    return results;
  }

  // Rule 4: Sad / Low mood
  if (mood === 'Sad') {
    const mindEx = findEx('mind-2min');
    if (mindEx) {
      results.push({
        id: mindEx.id,
        type: 'exercise',
        title: mindEx.title,
        subtitle: mindEx.description,
        durationMinutes: mindEx.durationMinutes,
        reason: 'Gentle self-kindness for low mood',
        badge: '2 min • Mindfulness',
        exercise: mindEx,
      });
    }

    results.push({
      id: 'rec-journal',
      type: 'journal',
      title: 'Gentle Reflection Journal',
      subtitle: 'Write down what is on your mind in a private, non-judgmental space',
      durationMinutes: 3,
      reason: 'Helps process emotions softly',
      badge: '3 min • Private Journal',
    });

    const guidedShort = findAudio('audio-guided-short');
    if (guidedShort) {
      results.push({
        id: guidedShort.id,
        type: 'audio',
        title: guidedShort.title,
        subtitle: guidedShort.subtitle,
        durationMinutes: 3,
        reason: 'Supportive voice guidance',
        badge: '3 min • Guided Audio',
        audio: guidedShort,
      });
    }
    return results;
  }

  // Rule 5: Moderate stress (5-7) or Stressed / Anxious
  if (stressLevel >= 5 || mood === 'Stressed' || mood === 'Anxious') {
    const timeMatchedBreath =
      availableMinutes === 1
        ? findEx('breath-1min')
        : availableMinutes >= 5
        ? findEx('breath-5min')
        : findEx('breath-3min');

    if (timeMatchedBreath) {
      results.push({
        id: timeMatchedBreath.id,
        type: 'exercise',
        title: timeMatchedBreath.title,
        subtitle: timeMatchedBreath.description,
        durationMinutes: timeMatchedBreath.durationMinutes,
        reason: `Tailored for your ${availableMinutes}-minute window & stress level (${stressLevel}/10)`,
        badge: `${timeMatchedBreath.durationMinutes} min • Breathing`,
        exercise: timeMatchedBreath,
      });
    }

    const bodyOrReset =
      availableMinutes === 1
        ? findEx('reset-60s')
        : findEx('body-shoulder');
    if (bodyOrReset) {
      results.push({
        id: bodyOrReset.id,
        type: 'exercise',
        title: bodyOrReset.title,
        subtitle: bodyOrReset.description,
        durationMinutes: bodyOrReset.durationMinutes,
        reason: 'Releases physical tension carried in shoulders',
        badge: `${bodyOrReset.durationMinutes} min • Relaxation`,
        exercise: bodyOrReset,
      });
    }

    results.push({
      id: 'rec-journal',
      type: 'journal',
      title: 'Quick Control Check Journal',
      subtitle: 'Prompt: "What is within your control right now?"',
      durationMinutes: 3,
      reason: 'Turns vague worry into one small step',
      badge: '3 min • Journal',
    });

    return results;
  }

  // Default: Calm / Happy / Okay (Stress 1-4)
  const timeExercises = EXERCISES.filter((e) => e.durationMinutes <= availableMinutes);
  const primary =
    timeExercises.find((e) => e.id === 'mind-focus') ||
    timeExercises[0] ||
    EXERCISES[0];

  results.push({
    id: primary.id,
    type: 'exercise',
    title: primary.title,
    subtitle: primary.description,
    durationMinutes: primary.durationMinutes,
    reason: `Great ${availableMinutes}-minute maintenance practice while feeling ${mood.toLowerCase()}`,
    badge: `${primary.durationMinutes} min • ${primary.category}`,
    exercise: primary,
  });

  const favBreath = findEx('breath-box') || EXERCISES[1];
  results.push({
    id: favBreath.id,
    type: 'exercise',
    title: favBreath.title,
    subtitle: favBreath.description,
    durationMinutes: favBreath.durationMinutes,
    reason:
      recentSessions.length > 0
        ? 'Builds on your steady breathing habit'
        : 'Keeps your mind clear and balanced',
    badge: `${favBreath.durationMinutes} min • Breathing`,
    exercise: favBreath,
  });

  const ocean = findAudio('audio-ocean');
  if (ocean) {
    results.push({
      id: ocean.id,
      type: 'audio',
      title: ocean.title,
      subtitle: ocean.subtitle,
      durationMinutes: availableMinutes,
      reason: 'Peaceful background ambiance',
      badge: 'Nature Sounds',
      audio: ocean,
    });
  }

  return results;
}
