/**
 * useMultiVoice React Hook
 * Easy integration of multi-voice narration in components
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MultiVoiceEngine,
  getMultiVoiceEngine,
  type MultiVoiceState,
  type MultiVoiceConfig,
  type PlaybackSegment,
} from './multi-voice-engine';
import type { ScanResult, CharacterInfo } from './context-scanner';
import type { VoiceAssignment } from './character-voice-assigner';
import type { EmotionResult } from '../tts/emotion-detector';

// Hook options
export interface UseMultiVoiceOptions {
  isPro?: boolean;
  enableEmotionDetection?: boolean;
  useMLEmotionDetection?: boolean;
  autoInitialize?: boolean;
  onSpeakerChange?: (speaker: string | null, voiceId: string) => void;
  onEmotionChange?: (emotion: EmotionResult) => void;
  onSegmentChange?: (segment: PlaybackSegment, index: number, total: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

// Hook return type
export interface UseMultiVoiceReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  currentSegmentIndex: number;
  totalSegments: number;
  currentSpeaker: string | null;
  currentVoice: string | null;
  error: Error | null;

  // Analysis results
  scanResult: ScanResult | null;
  characters: Map<string, CharacterInfo>;
  assignments: Map<string, VoiceAssignment>;
  playbackSegments: PlaybackSegment[];

  // Actions
  initialize: () => Promise<void>;
  analyzeText: (text: string) => Promise<ScanResult>;
  play: (fromIndex?: number) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  skipTo: (index: number) => void;
  setCharacterVoice: (characterName: string, voiceId: string) => void;
  setNarratorVoice: (voiceId: string) => void;
  previewVoice: (text: string, voiceId: string) => Promise<void>;
  exportVoiceMappings: () => Record<string, string>;
  importVoiceMappings: (mappings: Record<string, string>) => void;
}

/**
 * useMultiVoice - React hook for multi-voice narration
 */
export function useMultiVoice(options: UseMultiVoiceOptions = {}): UseMultiVoiceReturn {
  const {
    isPro = false,
    enableEmotionDetection = true,
    useMLEmotionDetection = false,
    autoInitialize = true,
    onSpeakerChange,
    onEmotionChange,
    onSegmentChange,
    onComplete,
    onError,
  } = options;

  // Engine ref
  const engineRef = useRef<MultiVoiceEngine | null>(null);

  // State
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [totalSegments, setTotalSegments] = useState(0);
  const [currentSpeaker, setCurrentSpeaker] = useState<string | null>(null);
  const [currentVoice, setCurrentVoice] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [characters, setCharacters] = useState<Map<string, CharacterInfo>>(new Map());
  const [assignments, setAssignments] = useState<Map<string, VoiceAssignment>>(new Map());
  const [playbackSegments, setPlaybackSegments] = useState<PlaybackSegment[]>([]);

  // Initialize engine
  useEffect(() => {
    const config: Partial<MultiVoiceConfig> = {
      isPro,
      enableEmotionDetection,
      useMLEmotionDetection,
    };

    engineRef.current = getMultiVoiceEngine(config);

    // Set up callbacks
    engineRef.current.setCallbacks({
      onStateChange: (state: MultiVoiceState) => {
        setIsPlaying(state.isPlaying);
        setIsPaused(state.isPaused);
        setCurrentSegmentIndex(state.currentSegmentIndex);
        setTotalSegments(state.totalSegments);
        setCurrentSpeaker(state.currentSpeaker);
        setCurrentVoice(state.currentVoice);
        setScanResult(state.scanResult);
        setAssignments(state.assignments);
      },
      onSpeakerChange: (speaker, voiceId) => {
        onSpeakerChange?.(speaker, voiceId);
      },
      onEmotionChange: (emotion) => {
        onEmotionChange?.(emotion);
      },
      onSegmentStart: (segment, index, total) => {
        onSegmentChange?.(segment, index, total);
      },
      onComplete: () => {
        onComplete?.();
      },
      onError: (err) => {
        setError(err);
        onError?.(err);
      },
    });

    // Auto-initialize if enabled
    if (autoInitialize) {
      initialize();
    }

    return () => {
      engineRef.current?.dispose();
    };
  }, [isPro, enableEmotionDetection, useMLEmotionDetection]);

  // Initialize
  const initialize = useCallback(async () => {
    if (!engineRef.current || isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      await engineRef.current.initialize();
      setIsInitialized(true);
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized, onError]);

  // Auto-initialize when autoInitialize changes to true
  useEffect(() => {
    if (autoInitialize && !isInitialized && engineRef.current) {
      initialize();
    }
  }, [autoInitialize, isInitialized, initialize]);

  // Analyze text
  const analyzeText = useCallback(async (text: string): Promise<ScanResult> => {
    if (!engineRef.current) {
      throw new Error('Engine not initialized');
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await engineRef.current.analyzeText(text);
      setScanResult(result);
      setCharacters(result.characters);
      setAssignments(engineRef.current.getAssignments());
      setPlaybackSegments(engineRef.current.getPlaybackSegments());
      setTotalSegments(result.segments.length);
      return result;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Play
  const play = useCallback(async (fromIndex?: number) => {
    if (!engineRef.current) return;

    setError(null);
    try {
      await engineRef.current.play(fromIndex);
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  // Pause
  const pause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  // Resume
  const resume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  // Stop
  const stop = useCallback(() => {
    engineRef.current?.stop();
  }, []);

  // Next
  const next = useCallback(() => {
    engineRef.current?.next();
  }, []);

  // Previous
  const previous = useCallback(() => {
    engineRef.current?.previous();
  }, []);

  // Skip to
  const skipTo = useCallback((index: number) => {
    engineRef.current?.skipTo(index);
  }, []);

  // Set character voice
  const setCharacterVoice = useCallback((characterName: string, voiceId: string) => {
    engineRef.current?.setCharacterVoice(characterName, voiceId);
    if (engineRef.current) {
      setAssignments(engineRef.current.getAssignments());
      setPlaybackSegments(engineRef.current.getPlaybackSegments());
    }
  }, []);

  // Set narrator voice
  const setNarratorVoice = useCallback((voiceId: string) => {
    engineRef.current?.setNarratorVoice(voiceId);
    if (engineRef.current) {
      setPlaybackSegments(engineRef.current.getPlaybackSegments());
    }
  }, []);

  // Preview voice
  const previewVoice = useCallback(async (text: string, voiceId: string) => {
    if (!engineRef.current) return;
    await engineRef.current.previewVoice(text, voiceId);
  }, []);

  // Export voice mappings
  const exportVoiceMappings = useCallback(() => {
    return engineRef.current?.exportVoiceMappings() || {};
  }, []);

  // Import voice mappings
  const importVoiceMappings = useCallback((mappings: Record<string, string>) => {
    engineRef.current?.importVoiceMappings(mappings);
    if (engineRef.current) {
      setAssignments(engineRef.current.getAssignments());
      setPlaybackSegments(engineRef.current.getPlaybackSegments());
    }
  }, []);

  return {
    // State
    isInitialized,
    isLoading,
    isPlaying,
    isPaused,
    currentSegmentIndex,
    totalSegments,
    currentSpeaker,
    currentVoice,
    error,

    // Analysis results
    scanResult,
    characters,
    assignments,
    playbackSegments,

    // Actions
    initialize,
    analyzeText,
    play,
    pause,
    resume,
    stop,
    next,
    previous,
    skipTo,
    setCharacterVoice,
    setNarratorVoice,
    previewVoice,
    exportVoiceMappings,
    importVoiceMappings,
  };
}
