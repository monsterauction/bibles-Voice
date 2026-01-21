/**
 * useKaraoke - React hook for word-by-word text highlighting
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getKaraokeHighlighter,
  KaraokeHighlighter,
  KaraokeConfig,
  KaraokeCallbacks,
  HighlightState,
  WordTiming,
} from './karaoke';

export interface UseKaraokeOptions {
  config?: Partial<KaraokeConfig>;
  onWordChange?: (word: WordTiming, index: number) => void;
  onSentenceChange?: (sentenceIndex: number) => void;
  onParagraphChange?: (paragraphIndex: number) => void;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
}

export interface UseKaraokeReturn {
  // State
  isActive: boolean;
  currentWordIndex: number;
  currentSentenceIndex: number;
  currentParagraphIndex: number;
  highlightedWords: number[];
  progress: number;

  // Actions
  parseText: (text: string, audioDuration?: number) => WordTiming[];
  start: (audioCurrentTime?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seek: (timeMs: number) => void;
  syncWithAudio: (audioCurrentTimeMs: number) => void;

  // Styling helpers
  getWordStyle: (wordIndex: number) => React.CSSProperties;
  isWordHighlighted: (wordIndex: number) => boolean;
  isCurrentWord: (wordIndex: number) => boolean;

  // Data
  wordTimings: WordTiming[];
  duration: number;

  // Configuration
  updateConfig: (config: Partial<KaraokeConfig>) => void;
}

export function useKaraoke(options: UseKaraokeOptions = {}): UseKaraokeReturn {
  const {
    config,
    onWordChange,
    onSentenceChange,
    onParagraphChange,
    onProgress,
    onComplete,
  } = options;

  const highlighterRef = useRef<KaraokeHighlighter | null>(null);
  const [state, setState] = useState<HighlightState>({
    isActive: false,
    currentWordIndex: -1,
    currentSentenceIndex: -1,
    currentParagraphIndex: -1,
    highlightedWords: [],
    progress: 0,
  });
  const [wordTimings, setWordTimings] = useState<WordTiming[]>([]);
  const [duration, setDuration] = useState<number>(0);

  // Initialize highlighter
  useEffect(() => {
    highlighterRef.current = getKaraokeHighlighter(config);

    // Set callbacks
    const callbacks: KaraokeCallbacks = {
      onWordChange,
      onSentenceChange,
      onParagraphChange,
      onProgress,
      onComplete,
    };
    highlighterRef.current.setCallbacks(callbacks);

    // Subscribe to state changes
    const unsubscribe = highlighterRef.current.subscribe((newState) => {
      setState(newState);
    });

    return () => {
      unsubscribe();
      highlighterRef.current?.dispose();
    };
  }, []);

  // Update callbacks when they change
  useEffect(() => {
    if (highlighterRef.current) {
      highlighterRef.current.setCallbacks({
        onWordChange,
        onSentenceChange,
        onParagraphChange,
        onProgress,
        onComplete,
      });
    }
  }, [onWordChange, onSentenceChange, onParagraphChange, onProgress, onComplete]);

  // Parse text
  const parseText = useCallback((text: string, audioDuration?: number) => {
    if (!highlighterRef.current) return [];

    const timings = highlighterRef.current.parseText(text, audioDuration);
    setWordTimings(timings);
    setDuration(highlighterRef.current.getDuration());
    return timings;
  }, []);

  // Start
  const start = useCallback((audioCurrentTime: number = 0) => {
    highlighterRef.current?.start(audioCurrentTime);
  }, []);

  // Pause
  const pause = useCallback(() => {
    highlighterRef.current?.pause();
  }, []);

  // Resume
  const resume = useCallback(() => {
    highlighterRef.current?.resume();
  }, []);

  // Stop
  const stop = useCallback(() => {
    highlighterRef.current?.stop();
  }, []);

  // Seek
  const seek = useCallback((timeMs: number) => {
    highlighterRef.current?.seek(timeMs);
  }, []);

  // Sync with audio
  const syncWithAudio = useCallback((audioCurrentTimeMs: number) => {
    highlighterRef.current?.syncWithAudio(audioCurrentTimeMs);
  }, []);

  // Get word style
  const getWordStyle = useCallback((wordIndex: number): React.CSSProperties => {
    return highlighterRef.current?.getWordStyle(wordIndex) || {};
  }, [state]); // Re-run when state changes

  // Is word highlighted
  const isWordHighlighted = useCallback((wordIndex: number): boolean => {
    return highlighterRef.current?.isWordHighlighted(wordIndex) || false;
  }, [state]);

  // Is current word
  const isCurrentWord = useCallback((wordIndex: number): boolean => {
    return highlighterRef.current?.isCurrentWord(wordIndex) || false;
  }, [state]);

  // Update config
  const updateConfig = useCallback((newConfig: Partial<KaraokeConfig>) => {
    highlighterRef.current?.updateConfig(newConfig);
  }, []);

  return {
    // State
    isActive: state.isActive,
    currentWordIndex: state.currentWordIndex,
    currentSentenceIndex: state.currentSentenceIndex,
    currentParagraphIndex: state.currentParagraphIndex,
    highlightedWords: state.highlightedWords,
    progress: state.progress,

    // Actions
    parseText,
    start,
    pause,
    resume,
    stop,
    seek,
    syncWithAudio,

    // Styling helpers
    getWordStyle,
    isWordHighlighted,
    isCurrentWord,

    // Data
    wordTimings,
    duration,

    // Configuration
    updateConfig,
  };
}
