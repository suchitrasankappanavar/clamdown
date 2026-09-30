import React, { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Compass,
  BookHeart,
  BarChart3,
  User as UserIcon,
  HeartHandshake,
  MessageCircleHeart,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import {
  NavTab,
  UserPreferences,
  MoodCheckIn,
  JournalEntry,
  ExerciseSession,
  Exercise,
  AudioTrack,
  MoodType,
  StressTrigger,
} from './types';
import {
  DEFAULT_PREFERENCES,
  getInitialDemoData,
  EXERCISES,
} from './data/wellnessData';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  firebaseSignOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
  User,
} from './firebase';

import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { JournalView } from './components/JournalView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { OnboardingModal } from './components/OnboardingModal';
import { EmergencyCalmModal } from './components/EmergencyCalmModal';
import { ExercisePlayerModal } from './components/ExercisePlayerModal';
import { MoodCheckInModal } from './components/MoodCheckInModal';
import { CoachModal } from './components/CoachModal';
import { PremiumModal } from './components/PremiumModal';

const STORAGE_KEYS = {
  PREFS: 'calmnow_prefs_v1',
  CHECKINS: 'calmnow_checkins_v1',
  JOURNALS: 'calmnow_journals_v1',
  SESSIONS: 'calmnow_sessions_v1',
  ONBOARDING_SEEN: 'calmnow_onboarding_seen_v1',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [exploreSubTab, setExploreSubTab] = useState<'activities' | 'audio' | 'favorites'>('activities');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  // Persistent State initialized with realistic demo data
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (saved) return { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) };
    } catch {
      // Fallback
    }
    return DEFAULT_PREFERENCES;
  });

  const [checkIns, setCheckIns] = useState<MoodCheckIn[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHECKINS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return getInitialDemoData().checkIns;
  });

  const [journals, setJournals] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.JOURNALS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return getInitialDemoData().journals;
  });

  const [sessions, setSessions] = useState<ExerciseSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return getInitialDemoData().sessions;
  });

  // Modals State
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return !localStorage.getItem(STORAGE_KEYS.ONBOARDING_SEEN);
  });
  const [showEmergencyCalm, setShowEmergencyCalm] = useState(false);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [activeAudioTrack, setActiveAudioTrack] = useState<AudioTrack | null>(null);
  const [moodModalState, setMoodModalState] = useState<{
    open: boolean;
    initialMood?: MoodType;
  }>({ open: false });
  const [journalInitialPrompt, setJournalInitialPrompt] = useState<string | undefined>(undefined);
  const [showCoach, setShowCoach] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

  // Test Firestore connection on mount
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Apply Accessibility & Dark Mode classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.darkMode);
    root.classList.toggle('high-contrast', preferences.highContrast);
    root.classList.toggle('reduced-motion', preferences.reducedMotion);
    root.classList.remove('font-size-large', 'font-size-xlarge');
    if (preferences.fontSize === 'large') root.classList.add('font-size-large');
    if (preferences.fontSize === 'xlarge') root.classList.add('font-size-xlarge');
  }, [
    preferences.darkMode,
    preferences.highContrast,
    preferences.reducedMotion,
    preferences.fontSize,
  ]);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkIns));
    } catch {
      // Ignore
    }
  }, [checkIns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.JOURNALS, JSON.stringify(journals));
    } catch {
      // Ignore
    }
  }, [journals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    } catch {
      // Ignore
    }
  }, [sessions]);

  // Firebase Auth & Firestore Cloud Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) return;

      const uid = user.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const remotePrefs = userSnap.data() as Partial<UserPreferences>;
          setPreferences((prev) => ({
            ...prev,
            ...remotePrefs,
            uid,
            email: user.email || prev.email,
          }));
        } else {
          // Seed initial user profile in Firestore
          const initialProfile = {
            uid,
            name: user.displayName || preferences.name || 'Alex',
            email: user.email || '',
            onboarded: true,
            isPremium: preferences.isPremium,
            focusAreas: preferences.focusAreas,
            preferredDuration: preferences.preferredDuration,
            preferredActivity: preferences.preferredActivity,
            favorites: preferences.favorites,
            completedGoalsToday: preferences.completedGoalsToday,
            lastGoalDate: preferences.lastGoalDate,
            updatedAt: new Date().toISOString(),
          };
          await setDoc(userRef, initialProfile);
        }

        // Load remote subcollections if any exist
        const ciSnap = await getDocs(
          query(collection(db, 'users', uid, 'moodCheckIns'), orderBy('timestamp', 'desc'))
        );
        if (!ciSnap.empty) {
          setCheckIns(ciSnap.docs.map((d) => d.data() as MoodCheckIn));
        }

        const jrSnap = await getDocs(
          query(collection(db, 'users', uid, 'journalEntries'), orderBy('timestamp', 'desc'))
        );
        if (!jrSnap.empty) {
          setJournals(jrSnap.docs.map((d) => d.data() as JournalEntry));
        }

        const sesSnap = await getDocs(
          query(collection(db, 'users', uid, 'exerciseSessions'), orderBy('timestamp', 'desc'))
        );
        if (!sesSnap.empty) {
          setSessions(sesSnap.docs.map((d) => d.data() as ExerciseSession));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    });

    return () => unsubscribe();
  }, []);

  const syncUserPrefsToFirestore = useCallback(
    async (updated: UserPreferences) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      try {
        await setDoc(
          doc(db, 'users', uid),
          {
            uid,
            name: updated.name,
            email: firebaseUser.email || '',
            onboarded: updated.onboarded,
            isPremium: updated.isPremium,
            focusAreas: updated.focusAreas,
            preferredDuration: updated.preferredDuration,
            preferredActivity: updated.preferredActivity,
            favorites: updated.favorites,
            completedGoalsToday: updated.completedGoalsToday,
            lastGoalDate: updated.lastGoalDate,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [firebaseUser]
  );

  const handleUpdatePreferences = (partial: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...partial };
      syncUserPrefsToFirestore(next);
      return next;
    });
  };

  const markGoalDone = (goalId: string) => {
    setPreferences((prev) => {
      if (prev.completedGoalsToday.includes(goalId)) return prev;
      const next = {
        ...prev,
        completedGoalsToday: [...prev.completedGoalsToday, goalId],
      };
      syncUserPrefsToFirestore(next);
      return next;
    });
  };

  const handleToggleGoal = (goalId: string) => {
    setPreferences((prev) => {
      const exists = prev.completedGoalsToday.includes(goalId);
      const next = {
        ...prev,
        completedGoalsToday: exists
          ? prev.completedGoalsToday.filter((g) => g !== goalId)
          : [...prev.completedGoalsToday, goalId],
      };
      syncUserPrefsToFirestore(next);
      return next;
    });
  };

  const handleToggleFavorite = (id: string) => {
    setPreferences((prev) => {
      const exists = prev.favorites.includes(id);
      const next = {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((f) => f !== id)
          : [...prev.favorites, id],
      };
      syncUserPrefsToFirestore(next);
      return next;
    });
  };

  // Save Mood Check-In
  const handleSaveCheckIn = async (
    data: Omit<MoodCheckIn, 'id' | 'uid' | 'date' | 'time' | 'timestamp'>
  ) => {
    const now = new Date();
    const uid = firebaseUser?.uid || preferences.uid;
    const newCheckIn: MoodCheckIn = {
      id: `ci-${Date.now()}`,
      uid,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5),
      timestamp: now.getTime(),
      ...data,
    };

    setCheckIns((prev) => [newCheckIn, ...prev]);
    markGoalDone('goal-checkin');

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', uid, 'moodCheckIns', newCheckIn.id), {
          ...newCheckIn,
          note: newCheckIn.note || '',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/moodCheckIns`);
      }
    }
  };

  const handleQuickStressUpdate = (level: number) => {
    if (checkIns.length === 0) {
      handleSaveCheckIn({ mood: 'Okay', stressLevel: level, triggers: [] });
      return;
    }
    setCheckIns((prev) => {
      const updatedFirst = { ...prev[0], stressLevel: level };
      return [updatedFirst, ...prev.slice(1)];
    });
  };

  const handleLogTriggerQuick = (trigger: StressTrigger) => {
    const currentMood = checkIns[0]?.mood || 'Stressed';
    const currentStress = checkIns[0]?.stressLevel ?? 6;
    handleSaveCheckIn({
      mood: currentMood,
      stressLevel: currentStress,
      triggers: [trigger],
      note: `Quickly logged trigger: ${trigger}`,
    });
  };

  // Record Completed Exercise Session
  const handleCompleteExercise = async (exercise: Exercise, stressAfter: number) => {
    const now = new Date();
    const uid = firebaseUser?.uid || preferences.uid;
    const stressBefore = checkIns[0]?.stressLevel ?? 6;

    const newSession: ExerciseSession = {
      id: `ses-${Date.now()}`,
      uid,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5),
      timestamp: now.getTime(),
      exerciseId: exercise.id,
      title: exercise.title,
      category: exercise.category,
      durationMinutes: exercise.durationMinutes,
      stressBefore,
      stressAfter,
    };

    setSessions((prev) => [newSession, ...prev]);
    handleQuickStressUpdate(stressAfter);

    if (exercise.category === 'Breathing') {
      markGoalDone('goal-breathing');
    } else {
      markGoalDone('goal-relax');
    }

    setActiveExercise(null);

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', uid, 'exerciseSessions', newSession.id), newSession);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/exerciseSessions`);
      }
    }
  };

  const handleCompleteEmergencySession = async (durationMinutes: number) => {
    const now = new Date();
    const uid = firebaseUser?.uid || preferences.uid;
    const stressBefore = checkIns[0]?.stressLevel ?? 8;
    const stressAfter = Math.max(2, stressBefore - 3);

    const newSession: ExerciseSession = {
      id: `ses-${Date.now()}`,
      uid,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5),
      timestamp: now.getTime(),
      exerciseId: 'emergency-calm',
      title: 'Emergency Calm Sequence',
      category: 'Emergency Calm',
      durationMinutes,
      stressBefore,
      stressAfter,
    };

    setSessions((prev) => [newSession, ...prev]);
    handleQuickStressUpdate(stressAfter);
    markGoalDone('goal-breathing');
    markGoalDone('goal-relax');

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', uid, 'exerciseSessions', newSession.id), newSession);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/exerciseSessions`);
      }
    }
  };

  const handleRecordAudioSession = useCallback(
    async (track: AudioTrack, minutes: number) => {
      const now = new Date();
      const uid = firebaseUser?.uid || preferences.uid;
      const newSession: ExerciseSession = {
        id: `ses-${Date.now()}`,
        uid,
        date: now.toISOString().split('T')[0],
        time: now.toTimeString().slice(0, 5),
        timestamp: now.getTime(),
        exerciseId: track.id,
        title: track.title,
        category: 'Audio',
        durationMinutes: minutes,
      };
      setSessions((prev) => [newSession, ...prev]);
      markGoalDone('goal-audio');

      if (firebaseUser) {
        try {
          await setDoc(doc(db, 'users', uid, 'exerciseSessions', newSession.id), newSession);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/exerciseSessions`);
        }
      }
    },
    [firebaseUser, preferences.uid]
  );

  // Save or Update Journal Entry
  const handleSaveJournal = async (
    entryData: Omit<JournalEntry, 'id' | 'uid' | 'date' | 'time' | 'timestamp'>,
    editingId?: string
  ) => {
    const now = new Date();
    const uid = firebaseUser?.uid || preferences.uid;

    if (editingId) {
      let updatedItem: JournalEntry | null = null;
      setJournals((prev) =>
        prev.map((j) => {
          if (j.id === editingId) {
            updatedItem = { ...j, ...entryData };
            return updatedItem;
          }
          return j;
        })
      );
      if (firebaseUser && updatedItem) {
        try {
          await setDoc(doc(db, 'users', uid, 'journalEntries', editingId), updatedItem);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/journalEntries`);
        }
      }
      return;
    }

    const newEntry: JournalEntry = {
      id: `jr-${Date.now()}`,
      uid,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5),
      timestamp: now.getTime(),
      ...entryData,
    };

    setJournals((prev) => [newEntry, ...prev]);
    markGoalDone('goal-journal');

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', uid, 'journalEntries', newEntry.id), newEntry);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/journalEntries`);
      }
    }
  };

  const handleDeleteJournal = async (id: string) => {
    setJournals((prev) => prev.filter((j) => j.id !== id));
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'journalEntries', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/journalEntries`);
      }
    }
  };

  // Auth & Data Privacy Handlers
  const handleSignInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  const handleDeleteAllData = async () => {
    setCheckIns([]);
    setJournals([]);
    setSessions([]);
    localStorage.removeItem(STORAGE_KEYS.CHECKINS);
    localStorage.removeItem(STORAGE_KEYS.JOURNALS);
    localStorage.removeItem(STORAGE_KEYS.SESSIONS);

    if (firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        const ciDocs = await getDocs(collection(db, 'users', uid, 'moodCheckIns'));
        await Promise.all(ciDocs.docs.map((d) => deleteDoc(d.ref)));
        const jrDocs = await getDocs(collection(db, 'users', uid, 'journalEntries'));
        await Promise.all(jrDocs.docs.map((d) => deleteDoc(d.ref)));
        const sesDocs = await getDocs(collection(db, 'users', uid, 'exerciseSessions'));
        await Promise.all(sesDocs.docs.map((d) => deleteDoc(d.ref)));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
      }
    }
  };

  const handleResetDemoData = () => {
    const demo = getInitialDemoData(firebaseUser?.uid || preferences.uid);
    setCheckIns(demo.checkIns);
    setJournals(demo.journals);
    setSessions(demo.sessions);
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      preferences,
      checkIns,
      journals,
      sessions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calmnow-wellness-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'explore', label: 'Explore', icon: <Compass className="w-5 h-5" /> },
    { id: 'journal', label: 'Journal', icon: <BookHeart className="w-5 h-5" /> },
    { id: 'progress', label: 'Progress', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-5 h-5" /> },
  ];

  const currentMood: MoodType = checkIns[0]?.mood || 'Calm';
  const currentStress: number = checkIns[0]?.stressLevel ?? 4;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F5F0] dark:bg-[#151A17] text-[#1E2621] dark:text-[#ECF0ED] transition-colors">
      {/* DESKTOP SIDEBAR NAVIGATION */}
      <aside className="hidden md:flex md:w-68 lg:w-72 shrink-0 flex-col justify-between p-6 border-r border-[#E2DDD5] dark:border-[#2C3731] bg-white/75 dark:bg-[#1E2622]/80 backdrop-blur-md sticky top-0 h-screen">
        <div className="space-y-8">
          {/* App Brand Logo */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#3A6B56] text-white flex items-center justify-center text-xl shadow-xs">
                🌿
              </div>
              <div>
                <span className="text-2xl font-serif-display tracking-tight block leading-none">
                  CalmNow
                </span>
                <span className="text-[11px] text-[#5A655E] dark:text-[#9CA8A1]">
                  1–10 Min Sanctuary
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleUpdatePreferences({ darkMode: !preferences.darkMode })}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
            >
              {preferences.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#5A655E]" />
              )}
            </button>
          </div>

          {/* Primary Sidebar Navigation */}
          <nav className="space-y-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#3A6B56] text-white shadow-xs'
                      : 'text-[#5A655E] dark:text-[#9CA8A1] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#1E2621] dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Always-Accessible Emergency Calm Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowEmergencyCalm(true)}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#D98A6C] hover:bg-[#C97859] text-[#151A17] font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>I Feel Overwhelmed</span>
            </button>
          </div>
        </div>

        {/* Bottom Sidebar: AI Stress Coach & Safety Note */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowCoach(true)}
            className="w-full p-3.5 rounded-2xl bg-[#3A6B56]/10 dark:bg-[#528B72]/15 border border-[#3A6B56]/30 text-left hover:border-[#3A6B56] transition flex items-center gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#3A6B56] text-white flex items-center justify-center shrink-0">
              <MessageCircleHeart className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#1E2621] dark:text-[#ECF0ED]">
                AI Stress Coach
              </div>
              <div className="text-[11px] text-[#5A655E] dark:text-[#9CA8A1]">
                Talk through stress
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowPremium(true)}
            className="w-full py-2.5 px-3 rounded-xl border border-[#E2DDD5] dark:border-[#2C3731] text-xs font-medium text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D98A6C]" />
            <span>{preferences.isPremium ? 'Sanctuary Plus Active' : 'Free & Plus Plans'}</span>
          </button>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3.5 bg-[#F7F5F0]/90 dark:bg-[#151A17]/90 backdrop-blur-md border-b border-[#E2DDD5] dark:border-[#2C3731]">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-[#3A6B56] text-white flex items-center justify-center text-base">
            🌿
          </div>
          <span className="text-xl font-serif-display">CalmNow</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCoach(true)}
            aria-label="Open AI Stress Coach"
            className="p-2 rounded-xl bg-[#3A6B56]/15 text-[#3A6B56] dark:text-[#78B096]"
          >
            <MessageCircleHeart className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowEmergencyCalm(true)}
            className="px-3 py-1.5 rounded-xl bg-[#D98A6C] text-[#151A17] font-bold text-xs flex items-center gap-1.5"
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Overwhelmed</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT VIEWPORT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-6 pb-24 md:pb-12 flex flex-col justify-between">
        <div>
          {activeTab === 'home' && (
            <HomeView
              preferences={preferences}
              checkIns={checkIns}
              sessions={sessions}
              onOpenEmergencyCalm={() => setShowEmergencyCalm(true)}
              onOpenMoodCheckIn={(initialMood) =>
                setMoodModalState({ open: true, initialMood })
              }
              onQuickStressUpdate={handleQuickStressUpdate}
              onStartExercise={(ex) => setActiveExercise(ex)}
              onOpenAudioTrack={(track) => {
                if (track) setActiveAudioTrack(track);
                setExploreSubTab('audio');
                setActiveTab('explore');
              }}
              onOpenJournal={(prompt) => {
                setJournalInitialPrompt(prompt);
                setActiveTab('journal');
              }}
              onOpenCoach={() => setShowCoach(true)}
              onToggleGoal={handleToggleGoal}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreView
              preferences={preferences}
              activeAudioTrack={activeAudioTrack}
              initialSubTab={exploreSubTab}
              onStartExercise={(ex) => setActiveExercise(ex)}
              onToggleFavorite={handleToggleFavorite}
              onRecordAudioSession={handleRecordAudioSession}
              onOpenPremiumModal={() => setShowPremium(true)}
            />
          )}

          {activeTab === 'journal' && (
            <JournalView
              entries={journals}
              favorites={preferences.favorites}
              initialPrompt={journalInitialPrompt}
              onSaveEntry={handleSaveJournal}
              onDeleteEntry={handleDeleteJournal}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              checkIns={checkIns}
              sessions={sessions}
              onLogTriggerQuick={handleLogTriggerQuick}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              preferences={preferences}
              firebaseUser={firebaseUser}
              onUpdatePreferences={handleUpdatePreferences}
              onSignInGoogle={handleSignInGoogle}
              onSignOut={handleSignOut}
              onDeleteAllData={handleDeleteAllData}
              onResetDemoData={handleResetDemoData}
              onExportData={handleExportData}
              onOpenPremiumModal={() => setShowPremium(true)}
              onOpenOnboarding={() => setShowOnboarding(true)}
            />
          )}
        </div>

        {/* Discreet & Clear Medical Safety Disclaimer */}
        <footer className="mt-8 pt-6 border-t border-[#E2DDD5] dark:border-[#2C3731] text-center space-y-1">
          <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1] font-medium">
            CalmNow is a wellness tool and is not a substitute for professional medical or mental-health care.
          </p>
          <p className="text-[11px] text-[#5A655E]/80 dark:text-[#9CA8A1]/80">
            If you or someone you know is in immediate danger or experiencing a mental-health crisis, please call your local emergency services (like 911) or call/text 988 (US & Canada).
          </p>
        </footer>
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#1E2622]/95 backdrop-blur-md border-t border-[#E2DDD5] dark:border-[#2C3731] px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-semibold transition ${
                active
                  ? 'text-[#3A6B56] dark:text-[#78B096] bg-[#3A6B56]/10'
                  : 'text-[#5A655E] dark:text-[#9CA8A1]'
              }`}
            >
              {item.icon}
              <span className="mt-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* MODALS */}
      {showOnboarding && (
        <OnboardingModal
          preferences={preferences}
          onComplete={(updated) => {
            handleUpdatePreferences(updated);
            localStorage.setItem(STORAGE_KEYS.ONBOARDING_SEEN, 'true');
            setShowOnboarding(false);
          }}
          onSkip={() => {
            localStorage.setItem(STORAGE_KEYS.ONBOARDING_SEEN, 'true');
            setShowOnboarding(false);
          }}
        />
      )}

      <EmergencyCalmModal
        isOpen={showEmergencyCalm}
        onClose={() => setShowEmergencyCalm(false)}
        onCompleteSession={handleCompleteEmergencySession}
        onTryAnotherExercise={() => {
          setShowEmergencyCalm(false);
          setExploreSubTab('activities');
          setActiveTab('explore');
        }}
        soundEnabled={preferences.soundEffects}
        hapticEnabled={preferences.hapticFeedback}
      />

      <ExercisePlayerModal
        exercise={activeExercise}
        onClose={() => setActiveExercise(null)}
        onComplete={handleCompleteExercise}
        isFavorite={
          activeExercise ? preferences.favorites.includes(activeExercise.id) : false
        }
        onToggleFavorite={handleToggleFavorite}
        initialStressLevel={currentStress}
        soundEnabled={preferences.soundEffects}
        hapticEnabled={preferences.hapticFeedback}
        onSelectBreathingPreset={(presetId) => {
          const found = EXERCISES.find((e) => e.id === presetId);
          if (found) setActiveExercise(found);
        }}
      />

      <MoodCheckInModal
        isOpen={moodModalState.open}
        initialMood={moodModalState.initialMood}
        onClose={() => setMoodModalState({ open: false })}
        onSaveCheckIn={handleSaveCheckIn}
        onStartRecommendedExercise={(ex) => setActiveExercise(ex)}
        onOpenAudioTab={() => {
          setExploreSubTab('audio');
          setActiveTab('explore');
        }}
        onOpenJournalTab={() => setActiveTab('journal')}
      />

      <CoachModal
        isOpen={showCoach}
        onClose={() => setShowCoach(false)}
        userName={preferences.name}
        currentMood={currentMood}
        stressLevel={currentStress}
        onStartExercise={(ex) => setActiveExercise(ex)}
      />

      <PremiumModal
        isOpen={showPremium}
        isPremium={preferences.isPremium}
        onClose={() => setShowPremium(false)}
        onTogglePremium={(val) => handleUpdatePreferences({ isPremium: val })}
      />
    </div>
  );
}
