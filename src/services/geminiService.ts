import { GoogleGenAI } from '@google/genai';
import { JournalEntry, MoodType } from '../types';

const CRISIS_KEYWORDS = [
  'suicide',
  'suicidal',
  'kill myself',
  'end my life',
  'want to die',
  'self-harm',
  'self harm',
  'hurt myself',
  'cutting myself',
  'overdose',
  'no reason to live',
  'better off dead',
  'harm someone',
];

export function containsCrisisSignal(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

export const CRISIS_RESPONSE_MESSAGE = `It sounds like you are going through a very difficult moment, and your safety matters deeply. CalmNow is a self-guided wellness tool and cannot provide crisis or emergency care, so please reach out to someone who can support you right now:

• **In the US & Canada:** Call or text **988** to reach the Suicide & Crisis Lifeline (free, confidential, 24/7), or text **HOME to 741741** for the Crisis Text Line.
• **In the UK:** Call **111** to reach NHS mental health services, or call **116 123** for the Samaritans.
• **In Australia:** Call **13 11 14** for Lifeline.
• **Anywhere else:** Please contact your local emergency services (like 911, 999, or 112) or visit **[findahelpline.com](https://findahelpline.com)** to find free, confidential support in your country.

You don't have to carry this alone. Please reach out to one of these resources or a trusted person near you right now.`;

export async function generateCoachResponse(params: {
  userMessage: string;
  currentMood: MoodType;
  stressLevel: number;
  userName: string;
}): Promise<{
  reply: string;
  suggestedExerciseId: string;
  isCrisisAlert: boolean;
}> {
  const { userMessage, currentMood, stressLevel, userName } = params;

  if (containsCrisisSignal(userMessage)) {
    return {
      reply: CRISIS_RESPONSE_MESSAGE,
      suggestedExerciseId: 'breath-1min',
      isCrisisAlert: true,
    };
  }

  // Determine an appropriate exercise ID based on context
  let suggestedExerciseId = 'breath-3min';
  const lower = userMessage.toLowerCase();
  if (lower.includes('panic') || lower.includes('overwhelm') || lower.includes('exam')) {
    suggestedExerciseId = 'ground-54321';
  } else if (lower.includes('work') || lower.includes('think') || lower.includes('focus')) {
    suggestedExerciseId = 'breath-box';
  } else if (lower.includes('angry') || lower.includes('conversation') || lower.includes('argue')) {
    suggestedExerciseId = 'body-shoulder';
  } else if (lower.includes('sleep') || lower.includes('tired') || lower.includes('exhausted')) {
    suggestedExerciseId = 'body-full';
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('Fallback to local supportive coach');
    }

    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = `You are the CalmNow Wellness Coach—a warm, calm, non-judgmental everyday stress-relief companion.
Strict safety and tone rules:
- NEVER claim to be a therapist, psychologist, or doctor.
- NEVER diagnose any mental-health or medical condition or prescribe medication.
- Always respond in 4 concise, gentle parts (around 90–130 words total):
  1. Warmly acknowledge the user's feelings without diagnosing them.
  2. Suggest a short 1–3 minute calming activity from CalmNow (such as 5-4-3-2-1 Grounding, Box Breathing, 3-Minute Calm, or Shoulder & Jaw Relaxation).
  3. Offer 1 or 2 small, practical, low-pressure next steps they can take today.
  4. Gently ask whether they would like to start that exercise now or try a different one.
User context: Name="${userName}", Current Mood="${currentMood}", Stress Level=${stressLevel}/10.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });

    const text = response.text?.trim();
    if (text) {
      return {
        reply: text,
        suggestedExerciseId,
        isCrisisAlert: false,
      };
    }
  } catch {
    // Graceful offline / fallback supportive response following the exact 4-step pattern
  }

  if (lower.includes('exam') || lower.includes('panic')) {
    return {
      reply: `It is completely understandable that you are feeling a wave of pressure before tomorrow's exam—when a big test is close, our mind tries to rehearse everything at once.\n\n**Suggested Activity:** Let's start with a **3-Minute 5-4-3-2-1 Grounding** exercise or **1-Minute Slow Breathing** to help your body step out of alarm mode.\n\n**Practical Next Steps:**\n1. Pick just **one** small topic or summary sheet to review for 20 minutes, rather than looking at the whole syllabus.\n2. Set a clear stopping time tonight so you can rest—sleep helps memory consolidation.\n\nWould you like to try the grounding exercise right now, or would you prefer a gentle breathing session?`,
      suggestedExerciseId: 'ground-54321',
      isCrisisAlert: false,
    };
  }

  if (lower.includes('work') || lower.includes('stop thinking')) {
    return {
      reply: `It can be really exhausting when work thoughts keep looping after you want to rest. You've been carrying a lot of mental tabs today.\n\n**Suggested Activity:** Try **Box Breathing (3 minutes)** or **Shoulder & Jaw Relaxation** to signal to your nervous system that you are off the clock.\n\n**Practical Next Steps:**\n1. Do a 60-second "brain dump" in your Journal—write down the top 2 tasks for tomorrow so your mind knows they won't be forgotten.\n2. Step away from your screen for a glass of water.\n\nWould you like to begin Box Breathing now, or try another calming activity?`,
      suggestedExerciseId: 'breath-box',
      isCrisisAlert: false,
    };
  }

  if (lower.includes('conversation') || lower.includes('difficult')) {
    return {
      reply: `Difficult conversations often leave a lingering tightness in our chest and shoulders long after the conversation ends. Be gentle with yourself right now.\n\n**Suggested Activity:** Let's try **Shoulder & Jaw Relaxation (2 minutes)** to release the physical tension your body held onto during that moment.\n\n**Practical Next Steps:**\n1. Give yourself permission to pause before sending any follow-up messages.\n2. Write down what is within your control and what is outside your control.\n\nWould you like to try Shoulder & Jaw Relaxation now, or would you prefer a quiet breathing exercise?`,
      suggestedExerciseId: 'body-shoulder',
      isCrisisAlert: false,
    };
  }

  return {
    reply: `Thank you for sharing what's on your mind, ${userName}. It makes complete sense that you're feeling this way right now, and taking a pause is a wonderful first step.\n\n**Suggested Activity:** Try our **3-Minute Calm Breathing** exercise to gently settle your breathing and create a little bit of breathing room.\n\n**Practical Next Steps:**\n1. Focus on just one small, manageable action you can do in the next 15 minutes.\n2. Let everything else wait until you've taken a slow breath.\n\nWould you like to start this 3-minute breathing session, or try another exercise?`,
    suggestedExerciseId,
    isCrisisAlert: false,
  };
}

export async function generateJournalReflection(entries: JournalEntry[]): Promise<string> {
  if (entries.length === 0) {
    return 'Write a few journal entries during the week, and CalmNow will gently highlight recurring themes and supportive wellness ideas here.';
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('Use deterministic reflection');
    }

    const ai = new GoogleGenAI({ apiKey });
    const recentSummary = entries
      .slice(0, 6)
      .map(
        (e) =>
          `[${e.date} | Mood: ${e.mood} | Stress: ${e.stressLevel}/10 | Triggers: ${e.triggers.join(', ')}] Prompt: "${e.prompt}" -> Entry: "${e.content}"`
      )
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Review these recent wellness journal entries and provide a short, warm, non-judgmental 2–3 sentence reflection identifying recurring themes and suggesting one gentle wellness or planning activity. Do NOT diagnose any mental health condition.\n\n${recentSummary}`,
      config: {
        temperature: 0.5,
      },
    });

    if (response.text?.trim()) {
      return response.text.trim();
    }
  } catch {
    // Fallback
  }

  // Deterministic pattern summary from triggers and content
  const triggerCounts: Record<string, number> = {};
  entries.forEach((e) => {
    e.triggers.forEach((t) => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
  });

  const topTrigger = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1])[0];
  if (topTrigger) {
    return `You've mentioned ${topTrigger[0].toLowerCase()} and time pressure several times recently, while also noting how breaking tasks into small steps or stepping outside helps you feel steadier. You may want to try a 3-Minute Calm Reset or the "What is within your control?" prompt before busy mornings.`;
  }

  return `Across your recent entries, taking a pause to focus on one small step at a time has consistently helped lower your tension. Consider pairing your next journal reflection with a 2-minute breathing break.`;
}
