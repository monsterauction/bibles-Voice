/**
 * React Hook for TTS functionality
 * Provides easy access to voice management and speech synthesis
 *
 * Created: browneyes07 session - Jan 2026
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getVoiceManager,
  type VoiceManagerState,
  type VoiceDownloadProgress,
} from './voice-manager';
import { type VoiceInfo } from './piper';
import { useLicense } from '@/lib/licensing/LicenseContext';

export interface UseTTSOptions {
  autoInitialize?: boolean;
}

export interface UseTTSReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  isSpeaking: boolean;
  isDownloading: boolean;
  downloadProgress: VoiceDownloadProgress | null;
  error: string | null;

  // Voice management
  selectedVoice: string;
  availableVoices: VoiceInfo[];
  downloadedVoices: string[];

  // Actions
  initialize: () => Promise<void>;
  setVoice: (voiceId: string) => boolean;
  downloadVoice: (voiceId: string) => Promise<boolean>;
  deleteVoice: (voiceId: string) => Promise<boolean>;

  // Speech
  speak: (text: string) => Promise<void>;
  speakText: (text: string, voiceId?: string) => Promise<Blob>;
  stop: () => void;

  // Utilities
  isVoiceDownloaded: (voiceId: string) => boolean;
  isVoiceAvailable: (voiceId: string) => boolean;
  getVoiceInfo: (voiceId: string) => VoiceInfo;
}

export function useTTS(options: UseTTSOptions = {}): UseTTSReturn {
  const { autoInitialize = true } = options;
  const { isPro } = useLicense();
  const voiceManager = getVoiceManager();

  const [state, setState] = useState<VoiceManagerState>(voiceManager.getState());
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Track current audio for stopping
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Subscribe to voice manager state changes
  useEffect(() => {
    const unsubscribe = voiceManager.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, [voiceManager]);

  // Auto-initialize
  useEffect(() => {
    if (autoInitialize && !state.isInitialized) {
      initialize();
    }
  }, [autoInitialize, state.isInitialized]);

  // Initialize TTS
  const initialize = useCallback(async () => {
    if (state.isInitialized || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      await voiceManager.initialize();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize TTS');
    } finally {
      setIsLoading(false);
    }
  }, [voiceManager, state.isInitialized, isLoading]);

  // Set selected voice
  const setVoice = useCallback((voiceId: string) => {
    return voiceManager.setSelectedVoice(voiceId, isPro);
  }, [voiceManager, isPro]);

  // Download a voice
  const downloadVoice = useCallback(async (voiceId: string) => {
    setError(null);
    try {
      return await voiceManager.downloadVoice(voiceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download voice');
      return false;
    }
  }, [voiceManager]);

  // Delete a voice
  const deleteVoice = useCallback(async (voiceId: string) => {
    setError(null);
    try {
      return await voiceManager.deleteVoice(voiceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete voice');
      return false;
    }
  }, [voiceManager]);

  // Speak text and play audio
  const speak = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setError(null);
    setIsSpeaking(true);

    try {
      // Stop any current audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }

      const audio = await voiceManager.speakAndPlay(text);
      currentAudioRef.current = audio;

      // Update speaking state when audio ends
      audio.onended = () => {
        setIsSpeaking(false);
        currentAudioRef.current = null;
      };

      audio.onerror = () => {
        setIsSpeaking(false);
        setError('Audio playback failed');
        currentAudioRef.current = null;
      };
    } catch (err) {
      setIsSpeaking(false);
      setError(err instanceof Error ? err.message : 'Speech generation failed');
    }
  }, [voiceManager]);

  // Generate speech blob without playing
  const speakText = useCallback(async (text: string, voiceId?: string) => {
    setError(null);
    try {
      return await voiceManager.speak(text, voiceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speech generation failed');
      throw err;
    }
  }, [voiceManager]);

  // Stop current speech
  const stop = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  // Check if voice is downloaded
  const isVoiceDownloaded = useCallback((voiceId: string) => {
    return voiceManager.isVoiceDownloaded(voiceId);
  }, [voiceManager]);

  // Check if voice is available for user's tier
  const isVoiceAvailable = useCallback((voiceId: string) => {
    return voiceManager.isVoiceAvailable(voiceId, isPro);
  }, [voiceManager, isPro]);

  // Get voice info
  const getVoiceInfo = useCallback((voiceId: string) => {
    return voiceManager.getVoiceInfo(voiceId);
  }, [voiceManager]);

  // Get available voices for user's tier
  const availableVoices = voiceManager.getVoicesForUser(isPro);

  return {
    // State
    isInitialized: state.isInitialized,
    isLoading,
    isSpeaking,
    isDownloading: state.isDownloading,
    downloadProgress: state.downloadProgress,
    error,

    // Voice management
    selectedVoice: voiceManager.getSelectedVoice(isPro),
    availableVoices,
    downloadedVoices: state.downloadedVoices,

    // Actions
    initialize,
    setVoice,
    downloadVoice,
    deleteVoice,

    // Speech
    speak,
    speakText,
    stop,

    // Utilities
    isVoiceDownloaded,
    isVoiceAvailable,
    getVoiceInfo,
  };
}

export default useTTS;
