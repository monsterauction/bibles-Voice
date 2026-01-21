/**
 * useVoiceRecorder - React hook for voice recording
 *
 * Provides voice recording capabilities for voice cloning
 *
 * Created: browneyes07 session - Jan 2026
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  VoiceRecorder,
  convertToWav,
  type RecordingConfig,
  type RecordingState,
  type RecordingResult,
  DEFAULT_RECORDING_CONFIG,
} from './recorder';

export interface UseVoiceRecorderOptions extends Partial<RecordingConfig> {
  autoConvertToWav?: boolean;
}

export interface UseVoiceRecorderReturn {
  // State
  isInitialized: boolean;
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  audioLevel: number;
  error: string | null;
  hasPermission: boolean | null;

  // Config
  minDuration: number;
  maxDuration: number;

  // Actions
  initialize: () => Promise<void>;
  start: () => void;
  stop: () => Promise<RecordingResult>;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
  dispose: () => void;
}

export function useVoiceRecorder(
  options: UseVoiceRecorderOptions = {}
): UseVoiceRecorderReturn {
  const { autoConvertToWav = true, ...config } = options;

  const [isInitialized, setIsInitialized] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    audioLevel: 0,
  });

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const configRef = useRef({ ...DEFAULT_RECORDING_CONFIG, ...config });

  // Create recorder on mount
  useEffect(() => {
    recorderRef.current = new VoiceRecorder(configRef.current);
    recorderRef.current.setStateCallback(setState);

    return () => {
      recorderRef.current?.dispose();
      recorderRef.current = null;
    };
  }, []);

  // Initialize (request microphone permission)
  const initialize = useCallback(async () => {
    if (!recorderRef.current) return;

    setError(null);
    try {
      await recorderRef.current.initialize();
      setIsInitialized(true);
      setHasPermission(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize';
      setError(message);
      setHasPermission(false);
    }
  }, []);

  // Start recording
  const start = useCallback(() => {
    if (!recorderRef.current || !isInitialized) {
      setError('Recorder not initialized');
      return;
    }

    setError(null);
    try {
      recorderRef.current.start();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start';
      setError(message);
    }
  }, [isInitialized]);

  // Stop recording
  const stop = useCallback(async (): Promise<RecordingResult> => {
    if (!recorderRef.current) {
      throw new Error('Recorder not initialized');
    }

    try {
      const result = await recorderRef.current.stop();

      // Convert to WAV if requested
      if (autoConvertToWav) {
        const wavBlob = await convertToWav(result.blob, result.sampleRate);
        return {
          ...result,
          blob: wavBlob,
          format: 'wav',
        };
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to stop';
      setError(message);
      throw err;
    }
  }, [autoConvertToWav]);

  // Pause recording
  const pause = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.pause();
    }
  }, []);

  // Resume recording
  const resume = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.resume();
    }
  }, []);

  // Cancel recording
  const cancel = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.cancel();
    }
    setState({
      isRecording: false,
      isPaused: false,
      duration: 0,
      audioLevel: 0,
    });
  }, []);

  // Dispose
  const dispose = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.dispose();
      setIsInitialized(false);
      setState({
        isRecording: false,
        isPaused: false,
        duration: 0,
        audioLevel: 0,
      });
    }
  }, []);

  return {
    isInitialized,
    isRecording: state.isRecording,
    isPaused: state.isPaused,
    duration: state.duration,
    audioLevel: state.audioLevel,
    error,
    hasPermission,
    minDuration: configRef.current.minDuration,
    maxDuration: configRef.current.maxDuration,
    initialize,
    start,
    stop,
    pause,
    resume,
    cancel,
    dispose,
  };
}
