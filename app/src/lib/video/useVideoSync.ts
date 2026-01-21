/**
 * useVideoSync Hook
 * React hook for video synchronization
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AnimatedPage,
  VideoPlaybackState,
  VideoSyncState,
  VideoSegment,
  VideoGesture,
} from './types';
import { VideoSyncEngine, createVideoSyncEngine } from './video-sync';

interface UseVideoSyncOptions {
  /** Page with video segments */
  page?: AnimatedPage | null;
  /** Auto-play when page loads */
  autoPlay?: boolean;
  /** Sync mode */
  mode?: 'tts' | 'manual' | 'video-only';
  /** Callback when word changes (for karaoke) */
  onWordChange?: (wordIndex: number) => void;
  /** Callback when segment changes */
  onSegmentChange?: (segment: VideoSegment, index: number) => void;
  /** Callback when gesture detected */
  onGesture?: (gesture: VideoGesture) => void;
  /** Callback on error */
  onError?: (error: string) => void;
}

interface UseVideoSyncReturn {
  /** Video element ref - attach to your <video> element */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** Current playback state */
  playbackState: VideoPlaybackState;
  /** Current sync state */
  syncState: VideoSyncState;
  /** Whether video has segments */
  hasVideo: boolean;
  /** Current segment */
  currentSegment: VideoSegment | null;
  /** Current word index for karaoke */
  currentWordIndex: number;
  /** Play video */
  play: () => void;
  /** Pause video */
  pause: () => void;
  /** Toggle play/pause */
  togglePlayPause: () => void;
  /** Play specific segment */
  playSegment: (index: number) => void;
  /** Seek to time in ms */
  seekTo: (timeMs: number) => void;
  /** Seek to word index */
  seekToWord: (wordIndex: number) => void;
  /** Skip forward/backward by ms */
  skip: (deltaMs: number) => void;
  /** Set playback rate */
  setPlaybackRate: (rate: number) => void;
  /** Show video panel */
  showVideo: () => void;
  /** Hide video panel */
  hideVideo: () => void;
  /** Toggle video visibility */
  toggleVisibility: () => void;
  /** Handle gesture */
  handleGesture: (gesture: VideoGesture) => void;
  /** Sync from external TTS position */
  syncFromTTS: (timeMs: number) => void;
  /** Set sync mode */
  setSyncMode: (mode: 'tts' | 'manual' | 'video-only') => void;
}

export function useVideoSync(options: UseVideoSyncOptions = {}): UseVideoSyncReturn {
  const {
    page,
    autoPlay = false,
    mode = 'manual',
    onWordChange,
    onSegmentChange,
    onGesture,
    onError,
  } = options;

  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<VideoSyncEngine | null>(null);

  const [playbackState, setPlaybackState] = useState<VideoPlaybackState>({
    isPlaying: false,
    isVisible: false,
    currentTime: 0,
    duration: 0,
    activeSegment: null,
    activeSegmentIndex: -1,
    isBuffering: false,
    playbackRate: 1.0,
    isMuted: true,
    error: null,
  });

  const [syncState, setSyncState] = useState<VideoSyncState>({
    currentWordIndex: 0,
    isSyncing: false,
    mode: mode,
    ttsControlled: mode === 'tts',
  });

  // Initialize engine when video element and page are ready
  useEffect(() => {
    if (!videoRef.current || !page) {
      return;
    }

    // Create engine
    const engine = createVideoSyncEngine({
      onPlaybackStateChange: setPlaybackState,
      onSyncStateChange: setSyncState,
      onWordChange: (index) => {
        setSyncState((prev) => ({ ...prev, currentWordIndex: index }));
        onWordChange?.(index);
      },
      onSegmentChange,
      onGesture,
      onError,
    });

    // Initialize with video element and page
    engine.initialize(videoRef.current, page);
    engine.setSyncMode(mode);
    engineRef.current = engine;

    // Auto-play if enabled
    if (autoPlay && page.segments.length > 0) {
      engine.play();
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [page, autoPlay, mode, onWordChange, onSegmentChange, onGesture, onError]);

  // Update sync mode when it changes
  useEffect(() => {
    engineRef.current?.setSyncMode(mode);
  }, [mode]);

  // Actions
  const play = useCallback(() => {
    engineRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const togglePlayPause = useCallback(() => {
    engineRef.current?.togglePlayPause();
  }, []);

  const playSegment = useCallback((index: number) => {
    engineRef.current?.playSegment(index);
  }, []);

  const seekTo = useCallback((timeMs: number) => {
    engineRef.current?.seekTo(timeMs);
  }, []);

  const seekToWord = useCallback((wordIndex: number) => {
    engineRef.current?.seekToWord(wordIndex);
  }, []);

  const skip = useCallback((deltaMs: number) => {
    engineRef.current?.skip(deltaMs);
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    engineRef.current?.setPlaybackRate(rate);
  }, []);

  const showVideo = useCallback(() => {
    engineRef.current?.setVisible(true);
  }, []);

  const hideVideo = useCallback(() => {
    engineRef.current?.setVisible(false);
  }, []);

  const toggleVisibility = useCallback(() => {
    engineRef.current?.toggleVisibility();
  }, []);

  const handleGesture = useCallback((gesture: VideoGesture) => {
    engineRef.current?.handleGesture(gesture);
  }, []);

  const syncFromTTS = useCallback((timeMs: number) => {
    engineRef.current?.syncFromExternal(timeMs);
  }, []);

  const setSyncModeCallback = useCallback((newMode: 'tts' | 'manual' | 'video-only') => {
    engineRef.current?.setSyncMode(newMode);
  }, []);

  return {
    videoRef,
    playbackState,
    syncState,
    hasVideo: !!page && page.segments.length > 0,
    currentSegment: playbackState.activeSegment,
    currentWordIndex: syncState.currentWordIndex,
    play,
    pause,
    togglePlayPause,
    playSegment,
    seekTo,
    seekToWord,
    skip,
    setPlaybackRate,
    showVideo,
    hideVideo,
    toggleVisibility,
    handleGesture,
    syncFromTTS,
    setSyncMode: setSyncModeCallback,
  };
}
