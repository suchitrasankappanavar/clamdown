import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Heart,
  Clock,
  Sparkles,
  Subtitles,
  Lock,
  Wind,
  Compass,
  Headphones,
} from 'lucide-react';
import {
  Exercise,
  ExerciseCategory,
  AudioTrack,
  AudioCategory,
  UserPreferences,
} from '../types';
import { EXERCISES, AUDIO_TRACKS } from '../data/wellnessData';
import { audioEngine } from '../utils/audioEngine';

interface ExploreViewProps {
  preferences: UserPreferences;
  activeAudioTrack: AudioTrack | null;
  onStartExercise: (exercise: Exercise) => void;
  onToggleFavorite: (id: string) => void;
  onRecordAudioSession: (track: AudioTrack, minutes: number) => void;
  onOpenPremiumModal: () => void;
  initialSubTab?: 'activities' | 'audio' | 'favorites';
}

const EXERCISE_CATEGORIES: ('All' | ExerciseCategory)[] = [
  'All',
  'Breathing',
  'Grounding',
  'Body Relaxation',
  'Mindfulness',
  'Quick Reset',
];

const AUDIO_CATEGORIES: ('All' | AudioCategory)[] = [
  'All',
  'Nature Sounds',
  'Ambient Sounds',
  'Guided Relaxation',
];

const SLEEP_TIMER_OPTIONS = [5, 10, 20, 30, 60] as const;

export const ExploreView: React.FC<ExploreViewProps> = ({
  preferences,
  activeAudioTrack,
  onStartExercise,
  onToggleFavorite,
  onRecordAudioSession,
  onOpenPremiumModal,
  initialSubTab = 'activities',
}) => {
  const [subTab, setSubTab] = useState<'activities' | 'audio' | 'favorites'>(initialSubTab);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExerciseCategory>('All');
  const [selectedAudioCategory, setSelectedAudioCategory] = useState<'All' | AudioCategory>('All');

  // Audio player state
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(activeAudioTrack);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number>(10);
  const [sleepSecondsRemaining, setSleepSecondsRemaining] = useState<number | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);

  useEffect(() => {
    if (activeAudioTrack) {
      setSubTab('audio');
      handlePlayTrack(activeAudioTrack);
    }
  }, [activeAudioTrack]);

  // Sleep timer countdown
  useEffect(() => {
    if (!isPlayingAudio || sleepSecondsRemaining === null) return;
    const timer = window.setInterval(() => {
      setSleepSecondsRemaining((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          audioEngine.stop();
          setIsPlayingAudio(false);
          if (currentTrack) {
            onRecordAudioSession(currentTrack, sleepTimerMinutes);
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlayingAudio, sleepSecondsRemaining, currentTrack, sleepTimerMinutes, onRecordAudioSession]);

  const handlePlayTrack = (track: AudioTrack) => {
    if (track.isPremium && !preferences.isPremium) {
      onOpenPremiumModal();
      return;
    }

    if (currentTrack?.id === track.id && isPlayingAudio) {
      audioEngine.stop();
      setIsPlayingAudio(false);
      return;
    }

    setCurrentTrack(track);
    setIsPlayingAudio(true);
    setSleepSecondsRemaining(sleepTimerMinutes * 60);
    audioEngine.setVolume(volume);
    audioEngine.startSoundscape(
      track.synthPreset,
      track.transcript,
      preferences.voiceGuidance
    );
  };

  const handleStopAudio = () => {
    audioEngine.stop();
    if (currentTrack && isPlayingAudio) {
      onRecordAudioSession(currentTrack, Math.max(1, Math.round(sleepTimerMinutes / 2)));
    }
    setIsPlayingAudio(false);
    setSleepSecondsRemaining(null);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioEngine.setVolume(newVol);
  };

  const handleSetTimer = (mins: number) => {
    setSleepTimerMinutes(mins);
    if (isPlayingAudio) {
      setSleepSecondsRemaining(mins * 60);
    }
  };

  const filteredExercises = EXERCISES.filter((ex) =>
    selectedCategory === 'All' ? true : ex.category === selectedCategory
  );

  const filteredAudio = AUDIO_TRACKS.filter((tr) =>
    selectedAudioCategory === 'All' ? true : tr.category === selectedAudioCategory
  );

  const favoriteExercises = EXERCISES.filter((ex) =>
    preferences.favorites.includes(ex.id)
  );
  const favoriteAudio = AUDIO_TRACKS.filter((tr) =>
    preferences.favorites.includes(tr.id)
  );

  const formatTimer = (secs: number | null) => {
    if (secs === null) return '';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header & Top Sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#3A6B56] dark:text-[#78B096]">
            Wellness Sanctuary Library
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal text-[#1E2621] dark:text-[#ECF0ED]">
            Explore Calm Activities & Audio
          </h1>
        </div>

        <div className="inline-flex p-1.5 rounded-2xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] self-start">
          <button
            type="button"
            onClick={() => setSubTab('activities')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              subTab === 'activities'
                ? 'bg-[#3A6B56] text-white'
                : 'text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Activities ({EXERCISES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('audio')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              subTab === 'audio'
                ? 'bg-[#3A6B56] text-white'
                : 'text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white'
            }`}
          >
            <Headphones className="w-4 h-4" />
            <span>Audio ({AUDIO_TRACKS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('favorites')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              subTab === 'favorites'
                ? 'bg-[#3A6B56] text-white'
                : 'text-[#5A655E] dark:text-[#9CA8A1] hover:text-[#1E2621] dark:hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>My Favorites ({favoriteExercises.length + favoriteAudio.length})</span>
          </button>
        </div>
      </div>

      {/* Persistent Active Soundscape Player Dock (when audio is selected/playing) */}
      {currentTrack && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#1E2E26] to-[#284236] text-white border border-[#3A6B56]/40 shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handlePlayTrack(currentTrack)}
                aria-label={isPlayingAudio ? 'Pause audio' : 'Play audio'}
                className="w-14 h-14 rounded-2xl bg-[#78B096] hover:bg-[#8BC2A8] text-[#151A17] flex items-center justify-center shadow-md transition shrink-0 cursor-pointer"
              >
                {isPlayingAudio ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9BD1B8]">
                    {currentTrack.category}
                  </span>
                  {isPlayingAudio && sleepSecondsRemaining !== null && (
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-xs font-mono-tabular text-[#EAB69F]">
                      Sleep Timer: {formatTimer(sleepSecondsRemaining)}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-normal text-white">{currentTrack.title}</h3>
                <p className="text-xs text-[#C6D4CD]">{currentTrack.subtitle}</p>
              </div>
            </div>

            {/* Volume & Sleep Timer Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-2xl">
                <Volume2 className="w-4 h-4 text-[#9BD1B8]" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  aria-label="Audio volume"
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-24 accent-[#78B096] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1 bg-white/10 p-1 rounded-2xl">
                <Clock className="w-3.5 h-3.5 text-[#9BD1B8] ml-2 mr-1" />
                {SLEEP_TIMER_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSetTimer(mins)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-mono-tabular font-medium transition cursor-pointer ${
                      sleepTimerMinutes === mins
                        ? 'bg-[#78B096] text-[#151A17] font-bold'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              {currentTrack.transcript && (
                <button
                  type="button"
                  onClick={() => setShowCaptions((c) => !c)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                    showCaptions
                      ? 'bg-white/20 border-white/40 text-white'
                      : 'border-white/15 text-white/70'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                  <span>Transcript</span>
                </button>
              )}

              {isPlayingAudio && (
                <button
                  type="button"
                  onClick={handleStopAudio}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
                >
                  Stop
                </button>
              )}
            </div>
          </div>

          {/* Accessible Captions / Transcript for Guided Audio */}
          {currentTrack.transcript && showCaptions && (
            <div className="p-4 rounded-2xl bg-black/25 border border-white/10 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9BD1B8]">
                Guided Audio Transcript & Captions
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm text-[#ECF0ED] leading-relaxed">
                {currentTrack.transcript.map((line, i) => (
                  <p key={i}>“{line}”</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 1: RELAXATION ACTIVITIES */}
      {subTab === 'activities' && (
        <div className="space-y-6">
          {/* Category Filter Bar */}
          <div className="flex flex-wrap gap-2">
            {EXERCISE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#3A6B56] text-white border-[#3A6B56]'
                    : 'bg-white dark:bg-[#1E2622] border-[#E2DDD5] dark:border-[#2C3731] text-[#5A655E] dark:text-[#9CA8A1] hover:border-[#3A6B56]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Exercise Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredExercises.map((ex) => {
              const isFav = preferences.favorites.includes(ex.id);
              const isLocked = ex.isPremium && !preferences.isPremium;
              return (
                <div
                  key={ex.id}
                  className="p-6 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] flex flex-col justify-between gap-5 shadow-2xs hover:border-[#3A6B56]/60 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#3A6B56]/10 text-[#3A6B56] dark:text-[#78B096] text-xs font-semibold">
                          {ex.category}
                        </span>
                        <span className="text-xs font-mono-tabular text-[#5A655E] dark:text-[#9CA8A1]">
                          {ex.durationMinutes} min • {ex.difficulty}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(ex.id)}
                        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                        className="p-1.5 rounded-xl text-[#5A655E] hover:text-rose-500 transition cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-rose-500 text-rose-500' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <h3 className="text-xl font-normal text-[#1E2621] dark:text-[#ECF0ED] flex items-center gap-2">
                      <span>{ex.title}</span>
                      {ex.isPremium && (
                        <span className="text-[11px] font-sans font-semibold px-2 py-0.5 rounded-md bg-[#D98A6C]/20 text-[#B56548] dark:text-[#EAB69F]">
                          Plus
                        </span>
                      )}
                    </h3>

                    <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] leading-relaxed">
                      {ex.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ex.benefits.map((b) => (
                        <span
                          key={b}
                          className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#F7F5F0] dark:bg-[#151A17] text-[#5A655E] dark:text-[#9CA8A1]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isLocked) {
                        onOpenPremiumModal();
                      } else {
                        onStartExercise(ex);
                      }
                    }}
                    className={`w-full py-3 px-4 rounded-2xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                      isLocked
                        ? 'bg-[#D98A6C]/20 text-[#9E5236] dark:text-[#EAB69F] hover:bg-[#D98A6C]/30'
                        : 'bg-[#3A6B56] hover:bg-[#2F5947] text-white'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Unlock with Sanctuary Plus</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Start Exercise</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: RELAXATION AUDIO */}
      {subTab === 'audio' && (
        <div className="space-y-6">
          {/* Audio Category Filter */}
          <div className="flex flex-wrap gap-2">
            {AUDIO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedAudioCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  selectedAudioCategory === cat
                    ? 'bg-[#3A6B56] text-white border-[#3A6B56]'
                    : 'bg-white dark:bg-[#1E2622] border-[#E2DDD5] dark:border-[#2C3731] text-[#5A655E] dark:text-[#9CA8A1] hover:border-[#3A6B56]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAudio.map((track) => {
              const active = currentTrack?.id === track.id && isPlayingAudio;
              const isFav = preferences.favorites.includes(track.id);
              const isLocked = track.isPremium && !preferences.isPremium;

              return (
                <div
                  key={track.id}
                  className={`p-6 rounded-3xl border flex flex-col justify-between gap-5 transition ${
                    active
                      ? 'bg-[#3A6B56]/10 dark:bg-[#528B72]/20 border-[#3A6B56] dark:border-[#78B096]'
                      : 'bg-white dark:bg-[#1E2622] border-[#E2DDD5] dark:border-[#2C3731]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg bg-[#F7F5F0] dark:bg-[#151A17] text-xs font-semibold text-[#3A6B56] dark:text-[#78B096]">
                        {track.category} • {track.durationLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(track.id)}
                        aria-label="Favorite audio track"
                        className="p-1.5 rounded-xl text-[#5A655E] hover:text-rose-500 transition cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-rose-500 text-rose-500' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <h3 className="text-xl font-normal text-[#1E2621] dark:text-[#ECF0ED] flex items-center gap-2">
                      <span>{track.title}</span>
                      {track.isPremium && (
                        <span className="text-[11px] font-sans font-semibold px-2 py-0.5 rounded-md bg-[#D98A6C]/20 text-[#B56548] dark:text-[#EAB69F]">
                          Plus
                        </span>
                      )}
                    </h3>

                    <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1]">
                      {track.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlayTrack(track)}
                    className={`w-full py-3 px-4 rounded-2xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                      isLocked
                        ? 'bg-[#D98A6C]/20 text-[#9E5236] dark:text-[#EAB69F]'
                        : active
                        ? 'bg-[#D98A6C] text-[#151A17]'
                        : 'bg-[#3A6B56] hover:bg-[#2F5947] text-white'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Unlock Audio</span>
                      </>
                    ) : active ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>Pause Soundscape</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Play Soundscape</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: MY FAVORITES */}
      {subTab === 'favorites' && (
        <div className="space-y-6">
          {favoriteExercises.length === 0 && favoriteAudio.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] text-center space-y-3">
              <Heart className="w-10 h-10 text-[#3A6B56] mx-auto opacity-60" />
              <h3 className="text-2xl font-normal">No favorites saved yet</h3>
              <p className="text-sm text-[#5A655E] dark:text-[#9CA8A1] max-w-md mx-auto">
                Tap the heart icon on any breathing exercise, relaxation activity, or soundscape to keep it handy here.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {favoriteExercises.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xl font-normal flex items-center gap-2">
                    <Wind className="w-5 h-5 text-[#3A6B56]" />
                    <span>Saved Exercises ({favoriteExercises.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteExercises.map((ex) => (
                      <div
                        key={ex.id}
                        className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096]">
                              {ex.category} • {ex.durationMinutes} min
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(ex.id)}
                              className="text-rose-500 cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          </div>
                          <h4 className="text-lg font-semibold mt-1">{ex.title}</h4>
                          <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-1">
                            {ex.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onStartExercise(ex)}
                          className="w-full py-2.5 rounded-xl bg-[#3A6B56] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Start</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {favoriteAudio.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xl font-normal flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#3A6B56]" />
                    <span>Saved Audio Tracks ({favoriteAudio.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteAudio.map((tr) => (
                      <div
                        key={tr.id}
                        className="p-5 rounded-3xl bg-white dark:bg-[#1E2622] border border-[#E2DDD5] dark:border-[#2C3731] flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#3A6B56] dark:text-[#78B096]">
                              {tr.category}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(tr.id)}
                              className="text-rose-500 cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          </div>
                          <h4 className="text-lg font-semibold mt-1">{tr.title}</h4>
                          <p className="text-xs text-[#5A655E] dark:text-[#9CA8A1] mt-1">
                            {tr.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePlayTrack(tr)}
                          className="w-full py-2.5 rounded-xl bg-[#3A6B56] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Play Audio</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
