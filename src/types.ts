export type MoodType =
  | 'Happy'
  | 'Calm'
  | 'Okay'
  | 'Stressed'
  | 'Anxious'
  | 'Sad'
  | 'Angry'
  | 'Tired'
  | 'Overwhelmed';

export type StressTrigger =
  | 'Work'
  | 'School'
  | 'Exams'
  | 'Relationships'
  | 'Family'
  | 'Money'
  | 'Sleep'
  | 'Social situations'
  | 'Time pressure'
  | 'Health worries'
  | 'Other';

export type ExerciseCategory =
  | 'Breathing'
  | 'Grounding'
  | 'Body Relaxation'
  | 'Mindfulness'
  | 'Quick Reset';

export interface BreathingPattern {
  inhale: number;
  holdIn?: number;
  exhale: number;
  holdOut?: number;
}

export interface ExerciseStep {
  title: string;
  instruction: string;
  durationSeconds: number;
  senseCue?: string;
}

export interface Exercise {
  id: string;
  title: string;
  category: ExerciseCategory;
  durationMinutes: number;
  difficulty: 'Beginner' | 'Easy' | 'Gentle';
  description: string;
  benefits: string[];
  isPremium?: boolean;
  breathingPattern?: BreathingPattern;
  steps?: ExerciseStep[];
}

export type AudioCategory = 'Nature Sounds' | 'Ambient Sounds' | 'Guided Relaxation';

export type SoundSynthPreset =
  | 'rain'
  | 'ocean'
  | 'forest'
  | 'wind'
  | 'birds'
  | 'waterfall'
  | 'whitenoise'
  | 'brownnoise'
  | 'ambientpad'
  | 'guided_short'
  | 'guided_sleep'
  | 'guided_stress'
  | 'guided_mindfulness';

export interface AudioTrack {
  id: string;
  title: string;
  subtitle: string;
  category: AudioCategory;
  durationLabel: string;
  defaultMinutes: number;
  synthPreset: SoundSynthPreset;
  isPremium?: boolean;
  transcript?: string[];
}

export interface MoodCheckIn {
  id: string;
  uid: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  timestamp: number;
  mood: MoodType;
  stressLevel: number; // 1-10
  triggers: StressTrigger[];
  note?: string;
}

export interface JournalEntry {
  id: string;
  uid: string;
  date: string;
  time: string;
  timestamp: number;
  prompt: string;
  content: string;
  mood: MoodType;
  stressLevel: number;
  triggers: StressTrigger[];
}

export interface ExerciseSession {
  id: string;
  uid: string;
  date: string;
  time: string;
  timestamp: number;
  exerciseId: string;
  title: string;
  category: ExerciseCategory | 'Audio' | 'Emergency Calm';
  durationMinutes: number;
  stressBefore?: number;
  stressAfter?: number;
}

export interface DailyGoal {
  id: string;
  title: string;
  description: string;
  category: 'breathing' | 'relax' | 'checkin' | 'journal' | 'audio';
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // e.g. "14:00"
  days: string[]; // ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  message: string;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string; // "08:00"
}

export interface UserPreferences {
  uid: string;
  name: string;
  email?: string;
  onboarded: boolean;
  isPremium: boolean;
  focusAreas: string[];
  preferredDuration: 1 | 3 | 5 | 10;
  preferredActivity: ExerciseCategory;
  favorites: string[]; // IDs of exercises, audio tracks, or prompts
  completedGoalsToday: string[];
  lastGoalDate: string;
  darkMode: boolean;
  hapticFeedback: boolean;
  soundEffects: boolean;
  voiceGuidance: boolean;
  fontSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
  reminders: ReminderSettings;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestedExerciseId?: string;
  isCrisisAlert?: boolean;
}

export type NavTab = 'home' | 'explore' | 'journal' | 'progress' | 'profile';
