/**
 * useSoundscapes - React hook for ambient audio backgrounds
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getSoundscapePlayer,
  SoundscapePlayer,
  SoundscapeState,
  Soundscape,
  SoundscapeCategory,
  SOUNDSCAPES,
} from './soundscapes';

export interface UseSoundscapesOptions {
  isPro?: boolean;
  autoPlay?: boolean;
  initialSoundscape?: string; // ID of soundscape to start with
  initialVolume?: number;
}

export interface UseSoundscapesReturn {
  // State
  isPlaying: boolean;
  currentSoundscape: Soundscape | null;
  volume: number;
  isMuted: boolean;
  isFading: boolean;

  // Actions
  play: (soundscape: Soundscape, fadeIn?: boolean) => Promise<void>;
  playById: (id: string, fadeIn?: boolean) => Promise<void>;
  stop: (fadeOut?: boolean) => Promise<void>;
  pause: () => void;
  resume: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;

  // TTS integration
  duckForTTS: () => void;
  restoreFromTTS: () => void;
  setTTSMixing: (mix: boolean, reduction?: number) => void;

  // Browse soundscapes
  soundscapes: Soundscape[];
  categories: SoundscapeCategory[];
  getSoundscapesByCategory: (category: SoundscapeCategory) => Soundscape[];
  getSuggestedSoundscapes: (bookType: string) => Soundscape[];

  // Helpers
  getCategoryName: (category: SoundscapeCategory) => string;
}

export function useSoundscapes(options: UseSoundscapesOptions = {}): UseSoundscapesReturn {
  const {
    isPro = false,
    autoPlay = false,
    initialSoundscape,
    initialVolume = 0.3,
  } = options;

  const playerRef = useRef<SoundscapePlayer | null>(null);
  const [state, setState] = useState<SoundscapeState>({
    isPlaying: false,
    currentSoundscape: null,
    volume: initialVolume,
    isMuted: false,
    isFading: false,
    mixWithTTS: true,
    ttsVolumeReduction: 0.5,
  });

  // Initialize player
  useEffect(() => {
    playerRef.current = getSoundscapePlayer();

    // Set initial volume
    playerRef.current.setVolume(initialVolume);

    // Subscribe to state changes
    const unsubscribe = playerRef.current.subscribe((newState) => {
      setState(newState);
    });

    // Auto-play initial soundscape if specified
    if (autoPlay && initialSoundscape) {
      const soundscape = SOUNDSCAPES.find(s => s.id === initialSoundscape);
      if (soundscape && (!soundscape.isPremium || isPro)) {
        playerRef.current.play(soundscape, true);
      }
    }

    return () => {
      unsubscribe();
    };
  }, []);

  // Play soundscape
  const play = useCallback(async (soundscape: Soundscape, fadeIn: boolean = true) => {
    if (!playerRef.current) return;

    // Check if premium content requires pro
    if (soundscape.isPremium && !isPro) {
      console.warn('Premium soundscape requires PRO subscription');
      return;
    }

    await playerRef.current.play(soundscape, fadeIn);
  }, [isPro]);

  // Play by ID
  const playById = useCallback(async (id: string, fadeIn: boolean = true) => {
    const soundscape = SOUNDSCAPES.find(s => s.id === id);
    if (soundscape) {
      await play(soundscape, fadeIn);
    } else {
      console.warn(`Soundscape not found: ${id}`);
    }
  }, [play]);

  // Stop
  const stop = useCallback(async (fadeOut: boolean = true) => {
    if (!playerRef.current) return;
    await playerRef.current.stop(fadeOut);
  }, []);

  // Pause
  const pause = useCallback(() => {
    playerRef.current?.pause();
  }, []);

  // Resume
  const resume = useCallback(() => {
    playerRef.current?.resume();
  }, []);

  // Set volume
  const setVolume = useCallback((volume: number) => {
    playerRef.current?.setVolume(volume);
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    playerRef.current?.toggleMute();
  }, []);

  // Duck for TTS
  const duckForTTS = useCallback(() => {
    playerRef.current?.duckForTTS();
  }, []);

  // Restore from TTS
  const restoreFromTTS = useCallback(() => {
    playerRef.current?.restoreFromTTS();
  }, []);

  // Set TTS mixing
  const setTTSMixing = useCallback((mix: boolean, reduction?: number) => {
    playerRef.current?.setTTSMixing(mix, reduction);
  }, []);

  // Get available soundscapes
  const soundscapes = playerRef.current?.getSoundscapes(isPro) ||
    SOUNDSCAPES.filter(s => isPro || !s.isPremium);

  // Get categories
  const categories = playerRef.current?.getCategories() ||
    ['nature', 'weather', 'urban', 'indoor', 'spiritual', 'fantasy', 'focus'] as SoundscapeCategory[];

  // Get soundscapes by category
  const getSoundscapesByCategory = useCallback((category: SoundscapeCategory) => {
    return playerRef.current?.getSoundscapesByCategory(category, isPro) ||
      soundscapes.filter(s => s.category === category);
  }, [isPro, soundscapes]);

  // Get suggested soundscapes
  const getSuggestedSoundscapes = useCallback((bookType: string) => {
    return playerRef.current?.getSuggestedSoundscapes(bookType, isPro) || [];
  }, [isPro]);

  // Get category name
  const getCategoryName = useCallback((category: SoundscapeCategory) => {
    return SoundscapePlayer.getCategoryName(category);
  }, []);

  return {
    // State
    isPlaying: state.isPlaying,
    currentSoundscape: state.currentSoundscape,
    volume: state.volume,
    isMuted: state.isMuted,
    isFading: state.isFading,

    // Actions
    play,
    playById,
    stop,
    pause,
    resume,
    setVolume,
    toggleMute,

    // TTS integration
    duckForTTS,
    restoreFromTTS,
    setTTSMixing,

    // Browse
    soundscapes,
    categories,
    getSoundscapesByCategory,
    getSuggestedSoundscapes,

    // Helpers
    getCategoryName,
  };
}
