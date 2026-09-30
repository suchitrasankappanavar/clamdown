import {
  Exercise,
  AudioTrack,
  DailyGoal,
  MoodType,
  StressTrigger,
  MoodCheckIn,
  JournalEntry,
  ExerciseSession,
  UserPreferences,
} from '../types';

export const MOOD_OPTIONS: {
  mood: MoodType;
  emoji: string;
  label: string;
  homeQuick?: boolean;
  colorClass: string;
}[] = [
  { mood: 'Happy', emoji: '😊', label: 'Good', homeQuick: true, colorClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800' },
  { mood: 'Calm', emoji: '🌿', label: 'Calm', homeQuick: false, colorClass: 'bg-teal-50 text-teal-900 border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800' },
  { mood: 'Okay', emoji: '😐', label: 'Okay', homeQuick: true, colorClass: 'bg-stone-100 text-stone-800 border-stone-300 dark:bg-stone-800/60 dark:text-stone-200 dark:border-stone-700' },
  { mood: 'Stressed', emoji: '😟', label: 'Stressed', homeQuick: true, colorClass: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800' },
  { mood: 'Anxious', emoji: '😰', label: 'Anxious', homeQuick: false, colorClass: 'bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-800' },
  { mood: 'Sad', emoji: '😔', label: 'Low', homeQuick: true, colorClass: 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800' },
  { mood: 'Angry', emoji: '😡', label: 'Angry', homeQuick: true, colorClass: 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800' },
  { mood: 'Tired', emoji: '😴', label: 'Tired', homeQuick: true, colorClass: 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800' },
  { mood: 'Overwhelmed', emoji: '🌊', label: 'Overwhelmed', homeQuick: false, colorClass: 'bg-red-50 text-red-900 border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-800' },
];

export const STRESS_TRIGGERS: StressTrigger[] = [
  'Work',
  'School',
  'Exams',
  'Relationships',
  'Family',
  'Money',
  'Sleep',
  'Social situations',
  'Time pressure',
  'Health worries',
  'Other',
];

export const JOURNAL_PROMPTS: string[] = [
  'What is stressing you right now?',
  'What is within your control?',
  'What is outside your control?',
  'What is one small thing you can do next?',
  'What was one good thing about today?',
];

export const DAILY_GOALS: DailyGoal[] = [
  {
    id: 'goal-breathing',
    title: 'Complete one breathing session',
    description: 'Even 1 minute of slow breathing helps settle your nervous system.',
    category: 'breathing',
  },
  {
    id: 'goal-relax',
    title: 'Spend 5 minutes relaxing',
    description: 'Practice grounding, body relaxation, or mindfulness.',
    category: 'relax',
  },
  {
    id: 'goal-checkin',
    title: 'Complete a mood check-in',
    description: 'Notice how you feel without judgment.',
    category: 'checkin',
  },
  {
    id: 'goal-journal',
    title: 'Write one journal entry',
    description: 'Put your thoughts on paper to clear mental clutter.',
    category: 'journal',
  },
  {
    id: 'goal-audio',
    title: 'Listen to calming audio',
    description: 'Rest with nature sounds or guided relaxation.',
    category: 'audio',
  },
];

export const EXERCISES: Exercise[] = [
  // Quick Breathing Sessions (Featured on Home & Breathing screen)
  {
    id: 'breath-1min',
    title: '1-Minute Breathing',
    category: 'Breathing',
    durationMinutes: 1,
    difficulty: 'Easy',
    description: 'Simple slow breathing to gently interrupt stress in just 60 seconds.',
    benefits: ['Lowers heart rate', 'Quick mental pause', 'Easy anywhere'],
    breathingPattern: { inhale: 4, holdIn: 2, exhale: 6 },
  },
  {
    id: 'breath-3min',
    title: '3-Minute Calm',
    category: 'Breathing',
    durationMinutes: 3,
    difficulty: 'Easy',
    description: 'Longer relaxation breathing with a soothing extended exhale to release tension.',
    benefits: ['Settles nervous system', 'Reduces restlessness', 'Restores focus'],
    breathingPattern: { inhale: 4, holdIn: 4, exhale: 6 },
  },
  {
    id: 'breath-5min',
    title: '5-Minute Deep Relaxation',
    category: 'Breathing',
    durationMinutes: 5,
    difficulty: 'Gentle',
    description: 'Extended rhythmic breathing session for deep physical and emotional calm.',
    benefits: ['Deep parasympathetic activation', 'Relieves muscle tightness', 'Supports sleep'],
    breathingPattern: { inhale: 4, holdIn: 7, exhale: 8 },
  },
  // Library: Breathing
  {
    id: 'breath-box',
    title: 'Box Breathing',
    category: 'Breathing',
    durationMinutes: 3,
    difficulty: 'Beginner',
    description: 'Equal 4-second inhale, hold, exhale, and hold used to regain steady composure.',
    benefits: ['Sharpens concentration', 'Balances breath rhythm', 'Calms acute stress'],
    breathingPattern: { inhale: 4, holdIn: 4, exhale: 4, holdOut: 4 },
  },
  {
    id: 'breath-slow',
    title: 'Slow Breathing',
    category: 'Breathing',
    durationMinutes: 2,
    difficulty: 'Beginner',
    description: 'Gentle unhurried 4-second inhale and 6-second exhale with no breath holds.',
    benefits: ['Comfortable and natural', 'Soothes racing thoughts', 'No holding required'],
    breathingPattern: { inhale: 4, exhale: 6 },
  },
  {
    id: 'breath-deep',
    title: 'Deep Belly Breathing',
    category: 'Breathing',
    durationMinutes: 4,
    difficulty: 'Gentle',
    description: 'Diaphragmatic 5-second inhale, 2-second pause, and 7-second slow release.',
    benefits: ['Full oxygen exchange', 'Softens chest tightness', 'Grounds the body'],
    breathingPattern: { inhale: 5, holdIn: 2, exhale: 7 },
  },

  // Library: Grounding
  {
    id: 'ground-54321',
    title: '5-4-3-2-1 Grounding',
    category: 'Grounding',
    durationMinutes: 3,
    difficulty: 'Easy',
    description: 'Anchor yourself in the present room using all five of your physical senses.',
    benefits: ['Stops spiraling thoughts', 'Reconnects with surroundings', 'Immediate relief'],
    steps: [
      {
        title: '5 Things You Can See',
        instruction: 'Look around slowly. Notice 5 distinct objects, colors, or shapes in your space right now.',
        durationSeconds: 40,
        senseCue: 'Sight • Notice light, shadow, and texture',
      },
      {
        title: '4 Things You Can Touch',
        instruction: 'Bring awareness to 4 tactile sensations—your feet on the floor, fabric on your skin, or the surface beneath your hands.',
        durationSeconds: 40,
        senseCue: 'Touch • Notice warmth, coolness, or softness',
      },
      {
        title: '3 Things You Can Hear',
        instruction: 'Listen quietly for 3 sounds near or far—perhaps a gentle hum, distant traffic, or your own breath.',
        durationSeconds: 35,
        senseCue: 'Sound • Let sounds come and go without judging them',
      },
      {
        title: '2 Things You Can Smell',
        instruction: 'Take a slow breath through your nose. Notice 2 subtle scents in the air or simply the coolness of the air itself.',
        durationSeconds: 35,
        senseCue: 'Scent • Inhale gently and slowly',
      },
      {
        title: '1 Thing About Your Breathing',
        instruction: 'Place a hand on your chest or belly. Notice 1 steady, supportive breath moving in and out.',
        durationSeconds: 30,
        senseCue: 'Presence • You are safe right here in this moment',
      },
    ],
  },
  {
    id: 'ground-sensory',
    title: 'Sensory Awareness',
    category: 'Grounding',
    durationMinutes: 3,
    difficulty: 'Beginner',
    description: 'Shift attention from internal worries to calm physical sensations in your hands and feet.',
    benefits: ['Eases mental overwhelm', 'Simple seated practice', 'Gentle focus'],
    steps: [
      {
        title: 'Feel Your Feet on the Ground',
        instruction: 'Rest both feet flat on the floor. Notice the solid support of the earth holding your weight effortlessly.',
        durationSeconds: 60,
        senseCue: 'Foundation • Steady and supported',
      },
      {
        title: 'Warmth in Your Hands',
        instruction: 'Rest your hands palms-up or palms-down on your lap. Notice the temperature and subtle tingling in your fingertips.',
        durationSeconds: 60,
        senseCue: 'Touch • Let your fingers uncurl and soften',
      },
      {
        title: 'Widen Your Gaze',
        instruction: 'Soften your eyes and take in the periphery of the room. Let your shoulders drop an inch as you exhale.',
        durationSeconds: 60,
        senseCue: 'Space • You have room to breathe',
      },
    ],
  },
  {
    id: 'ground-present',
    title: 'Present-Moment Exercise',
    category: 'Grounding',
    durationMinutes: 2,
    difficulty: 'Easy',
    description: 'A gentle orientation practice to remind your mind and body that you are safe right now.',
    benefits: ['Calms anticipatory worry', 'Quick 2-minute anchor', 'Restores clarity'],
    steps: [
      {
        title: 'Orient to Here and Now',
        instruction: 'Silently name where you are right now, the day of the week, and remind yourself: "Right now, in this moment, I am safe."',
        durationSeconds: 40,
        senseCue: 'Orientation • Anchor in the present',
      },
      {
        title: 'Release the Next Hour',
        instruction: 'For the next 60 seconds, give yourself permission to set aside your to-do list. Nothing else is required of you right now.',
        durationSeconds: 40,
        senseCue: 'Permission • It is okay to pause',
      },
      {
        title: 'Three Grounding Breaths',
        instruction: 'Take three slow, deliberate breaths, feeling your ribs expand and your shoulders settle down.',
        durationSeconds: 40,
        senseCue: 'Breath • Steady and unhurried',
      },
    ],
  },

  // Library: Body Relaxation
  {
    id: 'body-shoulder',
    title: 'Shoulder & Jaw Relaxation',
    category: 'Body Relaxation',
    durationMinutes: 2,
    difficulty: 'Easy',
    description: 'Release the hidden physical tension we carry in our neck, shoulders, and jaw.',
    benefits: ['Relieves upper-body tightness', 'Great for desk breaks', 'Softens facial tension'],
    steps: [
      {
        title: 'Lift and Drop Shoulders',
        instruction: 'Inhale and gently lift your shoulders toward your ears. Exhale with a sigh and let them drop completely.',
        durationSeconds: 40,
        senseCue: 'Shoulders • Let gravity do the work',
      },
      {
        title: 'Unclench Your Jaw',
        instruction: 'Allow a small space between your upper and lower teeth. Let your tongue rest softly at the bottom of your mouth.',
        durationSeconds: 40,
        senseCue: 'Jaw & Face • Soften around your eyes and forehead',
      },
      {
        title: 'Gentle Neck Release',
        instruction: 'Lower your chin slightly toward your chest and breathe into the back of your neck.',
        durationSeconds: 40,
        senseCue: 'Neck • Easy, unforced stillness',
      },
    ],
  },
  {
    id: 'body-pmr',
    title: 'Progressive Muscle Relaxation',
    category: 'Body Relaxation',
    durationMinutes: 5,
    difficulty: 'Gentle',
    description: 'Gently tense and release major muscle groups to help your body recognize deep relaxation.',
    benefits: ['Releases deep physical stress', 'Helps before sleep', 'Full-body relief'],
    isPremium: true,
    steps: [
      {
        title: 'Hands & Forearms',
        instruction: 'Gently clench both fists for 4 seconds... now release completely and notice the warm wave of relaxation for 20 seconds.',
        durationSeconds: 60,
        senseCue: 'Upper limbs • Notice the contrast between tension and ease',
      },
      {
        title: 'Shoulders & Upper Back',
        instruction: 'Draw your shoulder blades slightly together for 4 seconds... now exhale and let them melt down and apart.',
        durationSeconds: 75,
        senseCue: 'Torso • Let your back sink into your chair or bed',
      },
      {
        title: 'Stomach & Core',
        instruction: 'Soften your abdomen completely. Let your belly rise naturally as you breathe in and settle as you breathe out.',
        durationSeconds: 75,
        senseCue: 'Core • No need to hold your stomach in',
      },
      {
        title: 'Legs & Feet',
        instruction: 'Point your toes gently for 4 seconds... now let your legs, ankles, and feet go completely heavy and limp.',
        durationSeconds: 90,
        senseCue: 'Lower body • Heavy, warm, and rested',
      },
    ],
  },
  {
    id: 'body-full',
    title: 'Full-Body Relaxation',
    category: 'Body Relaxation',
    durationMinutes: 5,
    difficulty: 'Gentle',
    description: 'A soothing head-to-toe wave of relaxation to melt away accumulated stress.',
    benefits: ['Head-to-toe calm', 'Soothes physical fatigue', 'Deeply restorative'],
    steps: [
      {
        title: 'Crown, Forehead & Eyes',
        instruction: 'Imagine a warm, peaceful light softening your forehead, temples, and the tiny muscles around your eyes.',
        durationSeconds: 75,
        senseCue: 'Head • Smooth and quiet',
      },
      {
        title: 'Chest, Heart & Arms',
        instruction: 'Feel warmth spreading across your chest and down through your upper arms, elbows, wrists, and fingertips.',
        durationSeconds: 110,
        senseCue: 'Heart center • Open and unhurried',
      },
      {
        title: 'Hips, Legs & Soles of Feet',
        instruction: 'Allow your hips, thighs, calves, and feet to feel heavy and completely supported.',
        durationSeconds: 115,
        senseCue: 'Whole Body • Resting as one whole system',
      },
    ],
  },

  // Library: Mindfulness
  {
    id: 'mind-2min',
    title: '2-Minute Mindfulness',
    category: 'Mindfulness',
    durationMinutes: 2,
    difficulty: 'Beginner',
    description: 'Observe your thoughts like clouds passing in the sky without needing to follow them.',
    benefits: ['Creates mental space', 'Non-judgmental awareness', 'Quick daily habit'],
    steps: [
      {
        title: 'Settle Into Stillness',
        instruction: 'Find a comfortable posture. Notice the natural rhythm of your breath without trying to change it.',
        durationSeconds: 40,
        senseCue: 'Awareness • Simply observing',
      },
      {
        title: 'Thoughts as Passing Clouds',
        instruction: 'When a thought or worry appears, gently note "thinking" and let it drift by like a leaf on a stream.',
        durationSeconds: 40,
        senseCue: 'Non-judgment • Every thought is allowed to pass',
      },
      {
        title: 'Return to Kindness',
        instruction: 'Offer yourself one kind phrase: "May I be patient with myself today."',
        durationSeconds: 40,
        senseCue: 'Self-compassion • Gentle and supportive',
      },
    ],
  },
  {
    id: 'mind-body',
    title: 'Body Awareness Scan',
    category: 'Mindfulness',
    durationMinutes: 4,
    difficulty: 'Gentle',
    description: 'Check in with your physical body with curiosity and kindness.',
    benefits: ['Improves mind-body connection', 'Spots early stress signals', 'Calming presence'],
    isPremium: true,
    steps: [
      {
        title: 'Notice Your Posture',
        instruction: 'Bring gentle curiosity to how your body is resting right now. Where do you feel most supported?',
        durationSeconds: 80,
        senseCue: 'Posture • Supported and grounded',
      },
      {
        title: 'Breathe Into Tight Areas',
        instruction: 'Scan for any area holding tightness. Imagine your next inhale bringing space and warmth right to that spot.',
        durationSeconds: 80,
        senseCue: 'Softening • No force needed',
      },
      {
        title: 'Gratitude for Your Body',
        instruction: 'Take a quiet moment to thank your body for carrying you through today.',
        durationSeconds: 80,
        senseCue: 'Appreciation • Resting in stillness',
      },
    ],
  },
  {
    id: 'mind-focus',
    title: 'Calm Focus Exercise',
    category: 'Mindfulness',
    durationMinutes: 3,
    difficulty: 'Easy',
    description: 'Clear mental fog and gently gather scattered attention onto a single calm anchor.',
    benefits: ['Reduces overwhelm before tasks', 'Gently restores focus', 'Great for work/study'],
    steps: [
      {
        title: 'Clear the Mental Desk',
        instruction: 'Imagine placing all open tabs and tasks gently to the side for the next 3 minutes.',
        durationSeconds: 60,
        senseCue: 'Clarity • One thing at a time',
      },
      {
        title: 'Count Five Quiet Breaths',
        instruction: 'Follow five complete breaths from the very beginning of the inhale to the very end of the exhale.',
        durationSeconds: 60,
        senseCue: 'Anchor • Steady attention',
      },
      {
        title: 'Choose One Small Intention',
        instruction: 'Ask yourself gently: "What is one small, calm step I can take when I finish this exercise?"',
        durationSeconds: 60,
        senseCue: 'Intention • Calm and capable',
      },
    ],
  },

  // Library: Quick Reset
  {
    id: 'reset-60s',
    title: '60-Second Reset',
    category: 'Quick Reset',
    durationMinutes: 1,
    difficulty: 'Easy',
    description: 'An ultra-fast sigh, shoulder drop, and breath reset between busy moments.',
    benefits: ['Takes only 1 minute', 'Instant transition tool', 'Zero friction'],
    steps: [
      {
        title: 'Physiological Sigh',
        instruction: 'Take two quick inhales through your nose (one deep, one top-up), then a long, slow exhale through your mouth.',
        durationSeconds: 20,
        senseCue: 'Release • Fastest natural way to slow heart rate',
      },
      {
        title: 'Drop Shoulders & Soften Hands',
        instruction: 'Let your shoulders sink away from your ears and unclench your hands.',
        durationSeconds: 20,
        senseCue: 'Body • Soften physical armor',
      },
      {
        title: 'Fresh Start Breath',
        instruction: 'Take one slow, steady breath in and out. You are ready to begin fresh.',
        durationSeconds: 20,
        senseCue: 'Reset • Grounded and present',
      },
    ],
  },
  {
    id: 'reset-3m',
    title: '3-Minute Reset',
    category: 'Quick Reset',
    durationMinutes: 3,
    difficulty: 'Easy',
    description: 'Combine breathing, grounding, and posture release for a midday emotional reset.',
    benefits: ['Combines breath + body', 'Breaks afternoon stress buildup', 'Restores energy'],
    steps: [
      {
        title: 'Acknowledge How You Feel',
        instruction: 'Pause and notice how you feel right now without trying to fight or judge it.',
        durationSeconds: 60,
        senseCue: 'Step 1 • Kind acknowledgment',
      },
      {
        title: 'Gather at the Breath',
        instruction: 'Bring all of your attention to the gentle rise and fall of your abdomen for 60 seconds.',
        durationSeconds: 60,
        senseCue: 'Step 2 • Centering',
      },
      {
        title: 'Expand Into the Room',
        instruction: 'Widen your awareness to your whole body and the quiet space around you.',
        durationSeconds: 60,
        senseCue: 'Step 3 • Renewed perspective',
      },
    ],
  },
  {
    id: 'reset-5m',
    title: '5-Minute Deep Reset',
    category: 'Quick Reset',
    durationMinutes: 5,
    difficulty: 'Gentle',
    description: 'A complete mini-retreat to step away from high pressure and return to emotional balance.',
    benefits: ['Full nervous system reset', 'Ideal after stressful events', 'Deeply supportive'],
    steps: [
      {
        title: 'Arrive and Unplug',
        instruction: 'Settle into a comfortable position. Let your body know that for the next 5 minutes, you are off duty.',
        durationSeconds: 75,
        senseCue: 'Arrival • Safe to rest',
      },
      {
        title: 'Slow Extended Exhales',
        instruction: 'Breathe in gently for 4 seconds, and breathe out slowly for 6 seconds.',
        durationSeconds: 90,
        senseCue: 'Breath • Calming the vagus nerve',
      },
      {
        title: 'Release Head, Neck & Chest',
        instruction: 'Soften your forehead, jaw, throat, and chest with each exhale.',
        durationSeconds: 75,
        senseCue: 'Body • Letting go of pressure',
      },
      {
        title: 'Gentle Re-entry',
        instruction: 'Notice the quiet steadiness inside you. Carry this unhurried pace into your next moment.',
        durationSeconds: 60,
        senseCue: 'Closing • Take things at your own pace',
      },
    ],
  },
];

export const AUDIO_TRACKS: AudioTrack[] = [
  // Nature Sounds
  {
    id: 'audio-rain',
    title: 'Gentle Rain on Leaves',
    subtitle: 'Steady warm rainfall in a quiet sanctuary',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 10,
    synthPreset: 'rain',
  },
  {
    id: 'audio-ocean',
    title: 'Slow Ocean Waves',
    subtitle: 'Rhythmic shoreline swells receding over sand',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 15,
    synthPreset: 'ocean',
  },
  {
    id: 'audio-forest',
    title: 'Peaceful Forest Breeze',
    subtitle: 'Woodland canopy rustle and distant songbirds',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 10,
    synthPreset: 'forest',
  },
  {
    id: 'audio-wind',
    title: 'Soft Meadow Wind',
    subtitle: 'Warm sweeping air currents across open hills',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 10,
    synthPreset: 'wind',
  },
  {
    id: 'audio-birds',
    title: 'Morning Sanctuary Birds',
    subtitle: 'Gentle dawn bird calls with light air ambiance',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 10,
    synthPreset: 'birds',
    isPremium: true,
  },
  {
    id: 'audio-waterfall',
    title: 'Mountain Stream & Waterfall',
    subtitle: 'Continuous cascading water in a mossy valley',
    category: 'Nature Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 20,
    synthPreset: 'waterfall',
    isPremium: true,
  },

  // Ambient Sounds
  {
    id: 'audio-brown',
    title: 'Deep Warm Brown Noise',
    subtitle: 'Low-frequency soothing blanket for racing minds',
    category: 'Ambient Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 20,
    synthPreset: 'brownnoise',
  },
  {
    id: 'audio-white',
    title: 'Filtered Soft White Noise',
    subtitle: 'Smooth acoustic masking for quiet focus',
    category: 'Ambient Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 15,
    synthPreset: 'whitenoise',
  },
  {
    id: 'audio-ambient',
    title: 'Harmonic Sanctuary Drone',
    subtitle: 'Warm 432Hz harmonic pads that gently swell',
    category: 'Ambient Sounds',
    durationLabel: 'Continuous',
    defaultMinutes: 15,
    synthPreset: 'ambientpad',
    isPremium: true,
  },

  // Guided Relaxation
  {
    id: 'audio-guided-short',
    title: 'Short Relaxation Guide',
    subtitle: '3-minute voice-guided pause with ambient backing',
    category: 'Guided Relaxation',
    durationLabel: '3 min',
    defaultMinutes: 3,
    synthPreset: 'guided_short',
    transcript: [
      'Welcome. Find a comfortable position and allow your gaze to soften or your eyes to close.',
      'Take a slow, gentle breath in through your nose... and let it out slowly with a soft sigh.',
      'Notice where your body meets the chair or floor. You are fully supported right here.',
      'Allow your shoulders to drop away from your ears. Unclench your jaw and soften your hands.',
      'You do not have to solve everything in this moment. For right now, simply breathing is enough.',
      'Take one more steady breath in... and as you exhale, carry this quiet calm with you.',
    ],
  },
  {
    id: 'audio-guided-stress',
    title: 'Guided Stress Release',
    subtitle: '5-minute soothing guidance to let go of pressure',
    category: 'Guided Relaxation',
    durationLabel: '5 min',
    defaultMinutes: 5,
    synthPreset: 'guided_stress',
    transcript: [
      'Settle in gently. Thank yourself for taking these few minutes just for your own wellbeing.',
      'When we carry stress, our body often braces as if an emergency is happening right now.',
      'Let us gently tell your nervous system that you are safe. Inhale slowly for four... and exhale for six.',
      'With each exhale, imagine letting go of one layer of tightness in your forehead, neck, and chest.',
      'If thoughts about work, tasks, or conversations arise, acknowledge them kindly and let them drift past.',
      'Rest in this quiet space. You can handle things one small, calm step at a time.',
    ],
  },
  {
    id: 'audio-guided-sleep',
    title: 'Evening Sleep Unwind',
    subtitle: '10-minute gentle wind-down for restful sleep',
    category: 'Guided Relaxation',
    durationLabel: '10 min',
    defaultMinutes: 10,
    synthPreset: 'guided_sleep',
    isPremium: true,
    transcript: [
      'The day is complete. Whatever was done today is enough, and whatever remains can wait until tomorrow.',
      'Feel the weight of your head resting on the pillow and the warmth spreading through your limbs.',
      'Breathe in quiet coolness... and breathe out any lingering restlessness from the day.',
      'Allow your feet, calves, thighs, and hips to grow heavy and deeply relaxed.',
      'Let your breathing become effortless and natural as you drift into peaceful rest.',
    ],
  },
  {
    id: 'audio-guided-mindfulness',
    title: 'Mindful Presence Session',
    subtitle: '5-minute guided awareness of breath and kindness',
    category: 'Guided Relaxation',
    durationLabel: '5 min',
    defaultMinutes: 5,
    synthPreset: 'guided_mindfulness',
    isPremium: true,
    transcript: [
      'Bring your awareness gently to this present moment, just as it is.',
      'Notice the subtle sensation of air moving in and out with every breath.',
      'There is no right or wrong way to feel right now. Meet yourself with warmth and patience.',
      'Notice the stillness underneath the busyness of the mind.',
      'When you are ready, gently widen your attention back to the room, feeling grounded and refreshed.',
    ],
  },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  uid: 'guest-user',
  name: 'Alex',
  onboarded: true,
  isPremium: false,
  focusAreas: ['Stress', 'Relaxation', 'Emotional balance'],
  preferredDuration: 3,
  preferredActivity: 'Breathing',
  favorites: ['breath-3min', 'ground-54321', 'audio-rain', 'body-shoulder'],
  completedGoalsToday: ['goal-checkin', 'goal-breathing'],
  lastGoalDate: new Date().toISOString().split('T')[0],
  darkMode: false,
  hapticFeedback: true,
  soundEffects: true,
  voiceGuidance: true,
  fontSize: 'normal',
  highContrast: false,
  reducedMotion: false,
  reminders: {
    enabled: true,
    time: '14:30',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    message: 'Take a 2-minute breathing break 🌿',
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
  },
};

function getPastDateString(daysAgo: number): { date: string; timestamp: number } {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(14, 15, 0, 0);
  return {
    date: d.toISOString().split('T')[0],
    timestamp: d.getTime(),
  };
}

export function getInitialDemoData(uid = 'guest-user'): {
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  sessions: ExerciseSession[];
} {
  const d0 = getPastDateString(0);
  const d1 = getPastDateString(1);
  const d2 = getPastDateString(2);
  const d3 = getPastDateString(3);
  const d4 = getPastDateString(4);
  const d5 = getPastDateString(5);
  const d6 = getPastDateString(6);
  const d8 = getPastDateString(8);
  const d10 = getPastDateString(10);

  const checkIns: MoodCheckIn[] = [
    {
      id: 'ci-1',
      uid,
      date: d0.date,
      time: '09:30',
      timestamp: d0.timestamp,
      mood: 'Calm',
      stressLevel: 4,
      triggers: ['Work', 'Time pressure'],
      note: 'Did a 3-minute breathing session before starting my morning meetings. Feeling much steadier.',
    },
    {
      id: 'ci-2',
      uid,
      date: d1.date,
      time: '16:45',
      timestamp: d1.timestamp,
      mood: 'Stressed',
      stressLevel: 7,
      triggers: ['Work', 'Time pressure'],
      note: 'Back-to-back deadlines this afternoon, shoulders felt tight.',
    },
    {
      id: 'ci-3',
      uid,
      date: d2.date,
      time: '20:10',
      timestamp: d2.timestamp,
      mood: 'Tired',
      stressLevel: 5,
      triggers: ['Sleep', 'Work'],
      note: 'Long day, ready to unwind with rain sounds.',
    },
    {
      id: 'ci-4',
      uid,
      date: d3.date,
      time: '13:15',
      timestamp: d3.timestamp,
      mood: 'Okay',
      stressLevel: 5,
      triggers: ['Work', 'Social situations'],
      note: 'Midday check-in. Taking things one step at a time.',
    },
    {
      id: 'ci-5',
      uid,
      date: d4.date,
      time: '11:20',
      timestamp: d4.timestamp,
      mood: 'Anxious',
      stressLevel: 8,
      triggers: ['Work', 'Exams', 'Time pressure'],
      note: 'Big presentation prep. Used 5-4-3-2-1 grounding and felt my heart rate slow down.',
    },
    {
      id: 'ci-6',
      uid,
      date: d5.date,
      time: '18:00',
      timestamp: d5.timestamp,
      mood: 'Happy',
      stressLevel: 3,
      triggers: ['Family'],
      note: 'Evening walk outside made a big difference.',
    },
    {
      id: 'ci-7',
      uid,
      date: d6.date,
      time: '15:00',
      timestamp: d6.timestamp,
      mood: 'Stressed',
      stressLevel: 6,
      triggers: ['Work', 'Money'],
      note: 'Planning out the week helped me focus on what is within my control.',
    },
    {
      id: 'ci-8',
      uid,
      date: d8.date,
      time: '14:00',
      timestamp: d8.timestamp,
      mood: 'Stressed',
      stressLevel: 7,
      triggers: ['Work', 'Time pressure'],
      note: 'Busy Tuesday afternoon.',
    },
    {
      id: 'ci-9',
      uid,
      date: d10.date,
      time: '10:00',
      timestamp: d10.timestamp,
      mood: 'Calm',
      stressLevel: 4,
      triggers: ['Sleep'],
      note: 'Rested well over the weekend.',
    },
  ];

  const journals: JournalEntry[] = [
    {
      id: 'jr-1',
      uid,
      date: d0.date,
      time: '09:45',
      timestamp: d0.timestamp + 60000,
      prompt: 'What is one small thing you can do next?',
      content:
        'I have three project deadlines this week, which felt overwhelming when I looked at everything at once. What is within my control right now is finishing the first draft outline over the next 45 minutes and letting the rest wait.',
      mood: 'Calm',
      stressLevel: 4,
      triggers: ['Work', 'Time pressure'],
    },
    {
      id: 'jr-2',
      uid,
      date: d2.date,
      time: '20:20',
      timestamp: d2.timestamp + 60000,
      prompt: 'What was one good thing about today?',
      content:
        'Even though work deadlines were busy, I stepped outside for 10 minutes in the afternoon sun and had a really kind catch-up call with my sister.',
      mood: 'Tired',
      stressLevel: 5,
      triggers: ['Work', 'Family'],
    },
    {
      id: 'jr-3',
      uid,
      date: d4.date,
      time: '11:35',
      timestamp: d4.timestamp + 60000,
      prompt: 'What is within your control?',
      content:
        'I cannot control every question people might ask during tomorrow’s work presentation, but I can control preparing my main three talking points and getting to bed on time tonight.',
      mood: 'Anxious',
      stressLevel: 7,
      triggers: ['Work', 'Time pressure'],
    },
  ];

  const sessions: ExerciseSession[] = [
    {
      id: 'ses-1',
      uid,
      date: d0.date,
      time: '09:25',
      timestamp: d0.timestamp - 30000,
      exerciseId: 'breath-3min',
      title: '3-Minute Calm',
      category: 'Breathing',
      durationMinutes: 3,
      stressBefore: 6,
      stressAfter: 4,
    },
    {
      id: 'ses-2',
      uid,
      date: d1.date,
      time: '16:50',
      timestamp: d1.timestamp + 30000,
      exerciseId: 'body-shoulder',
      title: 'Shoulder & Jaw Relaxation',
      category: 'Body Relaxation',
      durationMinutes: 2,
      stressBefore: 7,
      stressAfter: 5,
    },
    {
      id: 'ses-3',
      uid,
      date: d2.date,
      time: '20:30',
      timestamp: d2.timestamp + 120000,
      exerciseId: 'audio-rain',
      title: 'Gentle Rain on Leaves',
      category: 'Audio',
      durationMinutes: 10,
      stressBefore: 5,
      stressAfter: 3,
    },
    {
      id: 'ses-4',
      uid,
      date: d4.date,
      time: '11:25',
      timestamp: d4.timestamp + 20000,
      exerciseId: 'ground-54321',
      title: '5-4-3-2-1 Grounding',
      category: 'Grounding',
      durationMinutes: 3,
      stressBefore: 8,
      stressAfter: 5,
    },
    {
      id: 'ses-5',
      uid,
      date: d5.date,
      time: '08:40',
      timestamp: d5.timestamp,
      exerciseId: 'breath-1min',
      title: '1-Minute Breathing',
      category: 'Breathing',
      durationMinutes: 1,
      stressBefore: 5,
      stressAfter: 3,
    },
  ];

  return { checkIns, journals, sessions };
}
