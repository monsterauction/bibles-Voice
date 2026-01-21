/**
 * useEmotionTTS - React hook for emotion-aware text-to-speech
 *
 * Provides emotion detection and contextual TTS in React components
 *
 * Created: browneyes07 session - Jan 2026
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  EmotionAwareTTS,
  getEmotionAwareTTS,
  type EmotionTTSConfig,
  type EmotionParagraph,
} from './emotion-aware-tts';
import { type EmotionResult } from './emotion-detector';

export interface UseEmotionTTSOptions extends Partial<EmotionTTSConfig> {
  autoInitialize?: boolean;
}

export interface UseEmotionTTSReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  isPlaying: boolean;
  error: string | null;
  currentEmotion: EmotionResult | null;
  progress: { current: number; total: number } | null;

  // Actions
  initialize: () => Promise<void>;
  speak: (text: string, voiceOverride?: string) => Promise<void>;
  speakParagraphs: (paragraphs: string[], voiceOverride?: string) => Promise<void>;
  stop: () => void;
  analyzeText: (text: string) => Promise<EmotionParagraph>;
  analyzeParagraphs: (paragraphs: string[]) => Promise<EmotionParagraph[]>;
  updateConfig: (config: Partial<EmotionTTSConfig>) => void;
}

export function useEmotionTTS(options: UseEmotionTTSOptions = {}): UseEmotionTTSReturn {
  const { autoInitialize = true, ...config } = options;

  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionResult | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const ttsRef = useRef<EmotionAwareTTS | null>(null);

  // Get or create TTS instance
  const getTTS = useCallback(() => {
    if (!ttsRef.current) {
      ttsRef.current = getEmotionAwareTTS(config);
    }
    return ttsRef.current;
  }, []);

  // Initialize
  const initialize = useCallback(async () => {
    if (isInitialized || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const tts = getTTS();
      await tts.initialize();
      setIsInitialized(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize';
      setError(message);
      console.error('EmotionTTS initialization failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized, isLoading, getTTS]);

  // Auto-initialize
  useEffect(() => {
    if (autoInitialize && typeof window !== 'undefined') {
      initialize();
    }
  }, [autoInitialize, initialize]);

  // Update config when options change
  useEffect(() => {
    if (ttsRef.current) {
      ttsRef.current.updateConfig(config);
    }
  }, [config.isPro, config.baseVoice, config.useMLDetection, config.dynamicVoiceSelection]);

  // Speak single text
  const speak = useCallback(async (text: string, voiceOverride?: string) => {
    if (!isInitialized) {
      await initialize();
    }

    const tts = getTTS();
    setIsPlaying(true);
    setError(null);

    try {
      // Analyze for emotion first
      const analyzed = await tts.analyzeText(text);
      setCurrentEmotion(analyzed.emotion);

      // Speak
      await tts.speak(text, voiceOverride);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Speech failed';
      setError(message);
    } finally {
      setIsPlaying(false);
      setCurrentEmotion(null);
    }
  }, [isInitialized, initialize, getTTS]);

  // Speak paragraphs
  const speakParagraphs = useCallback(async (paragraphs: string[], voiceOverride?: string) => {
    if (!isInitialized) {
      await initialize();
    }

    const tts = getTTS();
    setIsPlaying(true);
    setError(null);
    setProgress({ current: 0, total: paragraphs.length });

    try {
      await tts.speakParagraphs(paragraphs, {
        voiceOverride,
        onProgress: (current, total, paragraph) => {
          setProgress({ current, total });
        },
        onEmotionChange: (emotion) => {
          setCurrentEmotion(emotion);
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Speech failed';
      setError(message);
    } finally {
      setIsPlaying(false);
      setCurrentEmotion(null);
      setProgress(null);
    }
  }, [isInitialized, initialize, getTTS]);

  // Stop playback
  const stop = useCallback(() => {
    const tts = getTTS();
    tts.stop();
    setIsPlaying(false);
    setCurrentEmotion(null);
    setProgress(null);
  }, [getTTS]);

  // Analyze text without speaking
  const analyzeText = useCallback(async (text: string): Promise<EmotionParagraph> => {
    if (!isInitialized) {
      await initialize();
    }
    const tts = getTTS();
    return tts.analyzeText(text);
  }, [isInitialized, initialize, getTTS]);

  // Analyze multiple paragraphs
  const analyzeParagraphs = useCallback(async (paragraphs: string[]): Promise<EmotionParagraph[]> => {
    if (!isInitialized) {
      await initialize();
    }
    const tts = getTTS();
    return tts.analyzeParagraphs(paragraphs);
  }, [isInitialized, initialize, getTTS]);

  // Update config
  const updateConfig = useCallback((newConfig: Partial<EmotionTTSConfig>) => {
    const tts = getTTS();
    tts.updateConfig(newConfig);
  }, [getTTS]);

  return {
    isInitialized,
    isLoading,
    isPlaying,
    error,
    currentEmotion,
    progress,
    initialize,
    speak,
    speakParagraphs,
    stop,
    analyzeText,
    analyzeParagraphs,
    updateConfig,
  };
}
