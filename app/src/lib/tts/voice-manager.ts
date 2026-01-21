/**
 * Voice Manager
 * Manages voice selection, downloads, and tier-based access
 * Supports both Piper TTS (browser) and trained voices (server)
 *
 * Created: browneyes07 session - Jan 2026
 * Updated: browneyes16 session - Added trained voice support
 */

import {
  getPiperService,
  FREE_VOICES,
  PRO_VOICES,
  getVoiceInfo,
  getAllVoices,
  getVoicesForTier,
  type VoiceInfo,
  type PiperTTSService,
} from './piper';

// Storage keys
const STORAGE_KEY_SELECTED_VOICE = 'biblesvoice_selected_voice';
const STORAGE_KEY_DOWNLOADED_VOICES = 'biblesvoice_downloaded_voices';
const STORAGE_KEY_TRAINED_VOICES = 'biblesvoice_trained_voices';

// Default voices for each tier
const DEFAULT_FREE_VOICE = 'en_US-lessac-medium';
const DEFAULT_PRO_VOICE = 'en_US-hfc_female-medium';

// Trained voice info interface
export interface TrainedVoiceInfo extends VoiceInfo {
  isTrainedVoice: true;
  userId: string;
  jobId: string;
  modelUrl?: string;
  sampleUrl?: string;
}

export interface VoiceDownloadProgress {
  voiceId: string;
  loaded: number;
  total: number;
  percentage: number;
}

export interface VoiceManagerState {
  isInitialized: boolean;
  selectedVoice: string;
  downloadedVoices: string[];
  availableVoices: VoiceInfo[];
  trainedVoices: TrainedVoiceInfo[];
  isDownloading: boolean;
  downloadProgress: VoiceDownloadProgress | null;
}

/**
 * Check if a voice ID is a trained voice
 */
export function isTrainedVoice(voiceId: string): boolean {
  return voiceId.startsWith('trained_') || voiceId.startsWith('vt_');
}

/**
 * VoiceManager - Handles voice selection and management
 */
export class VoiceManager {
  private piperService: PiperTTSService;
  private state: VoiceManagerState = {
    isInitialized: false,
    selectedVoice: DEFAULT_FREE_VOICE,
    downloadedVoices: [],
    availableVoices: [],
    trainedVoices: [],
    isDownloading: false,
    downloadProgress: null,
  };
  private listeners: Set<(state: VoiceManagerState) => void> = new Set();

  constructor() {
    this.piperService = getPiperService();
  }

  /**
   * Initialize the voice manager
   */
  async initialize(): Promise<void> {
    if (this.state.isInitialized) return;

    try {
      // Initialize Piper service
      await this.piperService.initialize();

      // Load saved voice selection
      const savedVoice = localStorage.getItem(STORAGE_KEY_SELECTED_VOICE);
      if (savedVoice) {
        this.state.selectedVoice = savedVoice;
      }

      // Get downloaded voices
      this.state.downloadedVoices = await this.piperService.getDownloadedVoices();

      // Get all available voices
      this.state.availableVoices = getAllVoices();

      // Load trained voices from localStorage
      const trainedVoicesJson = localStorage.getItem(STORAGE_KEY_TRAINED_VOICES);
      if (trainedVoicesJson) {
        try {
          this.state.trainedVoices = JSON.parse(trainedVoicesJson);
        } catch {
          this.state.trainedVoices = [];
        }
      }

      this.state.isInitialized = true;
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to initialize voice manager:', error);
      throw error;
    }
  }

  /**
   * Add a trained voice to the manager
   */
  addTrainedVoice(voice: TrainedVoiceInfo): void {
    // Check if voice already exists
    const existingIndex = this.state.trainedVoices.findIndex(v => v.id === voice.id);
    if (existingIndex >= 0) {
      this.state.trainedVoices[existingIndex] = voice;
    } else {
      this.state.trainedVoices.push(voice);
    }

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY_TRAINED_VOICES, JSON.stringify(this.state.trainedVoices));
    this.notifyListeners();
  }

  /**
   * Remove a trained voice
   */
  removeTrainedVoice(voiceId: string): void {
    this.state.trainedVoices = this.state.trainedVoices.filter(v => v.id !== voiceId);
    localStorage.setItem(STORAGE_KEY_TRAINED_VOICES, JSON.stringify(this.state.trainedVoices));
    this.notifyListeners();
  }

  /**
   * Get all trained voices
   */
  getTrainedVoices(): TrainedVoiceInfo[] {
    return [...this.state.trainedVoices];
  }

  /**
   * Get current state
   */
  getState(): VoiceManagerState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: VoiceManagerState) => void): () => void {
    this.listeners.add(listener);
    // Return unsubscribe function
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  /**
   * Get voices available for user's tier
   */
  getVoicesForUser(isPro: boolean): VoiceInfo[] {
    return getVoicesForTier(isPro);
  }

  /**
   * Check if a voice is available for user's tier
   */
  isVoiceAvailable(voiceId: string, isPro: boolean): boolean {
    if (isPro) {
      return PRO_VOICES.includes(voiceId as any);
    }
    return FREE_VOICES.includes(voiceId as any);
  }

  /**
   * Get selected voice (with tier validation)
   */
  getSelectedVoice(isPro: boolean): string {
    // If selected voice is available for user's tier, use it
    if (this.isVoiceAvailable(this.state.selectedVoice, isPro)) {
      return this.state.selectedVoice;
    }

    // Otherwise, return default for tier
    return isPro ? DEFAULT_PRO_VOICE : DEFAULT_FREE_VOICE;
  }

  /**
   * Set selected voice
   */
  setSelectedVoice(voiceId: string, isPro: boolean): boolean {
    // Validate voice is available for tier
    if (!this.isVoiceAvailable(voiceId, isPro)) {
      console.warn(`Voice ${voiceId} not available for user tier`);
      return false;
    }

    this.state.selectedVoice = voiceId;
    localStorage.setItem(STORAGE_KEY_SELECTED_VOICE, voiceId);
    this.notifyListeners();
    return true;
  }

  /**
   * Check if a voice is downloaded
   */
  isVoiceDownloaded(voiceId: string): boolean {
    return this.state.downloadedVoices.includes(voiceId);
  }

  /**
   * Download a voice
   */
  async downloadVoice(
    voiceId: string,
    onProgress?: (progress: VoiceDownloadProgress) => void
  ): Promise<boolean> {
    if (this.state.isDownloading) {
      console.warn('Already downloading a voice');
      return false;
    }

    this.state.isDownloading = true;
    this.state.downloadProgress = { voiceId, loaded: 0, total: 0, percentage: 0 };
    this.notifyListeners();

    try {
      const success = await this.piperService.downloadVoice(voiceId, (progress) => {
        const downloadProgress: VoiceDownloadProgress = {
          voiceId,
          loaded: progress.loaded,
          total: progress.total,
          percentage: Math.round((progress.loaded / progress.total) * 100),
        };
        this.state.downloadProgress = downloadProgress;
        this.notifyListeners();
        onProgress?.(downloadProgress);
      });

      if (success) {
        this.state.downloadedVoices = await this.piperService.getDownloadedVoices();
      }

      return success;
    } finally {
      this.state.isDownloading = false;
      this.state.downloadProgress = null;
      this.notifyListeners();
    }
  }

  /**
   * Delete a downloaded voice
   */
  async deleteVoice(voiceId: string): Promise<boolean> {
    const success = await this.piperService.deleteVoice(voiceId);
    if (success) {
      this.state.downloadedVoices = await this.piperService.getDownloadedVoices();
      this.notifyListeners();
    }
    return success;
  }

  /**
   * Ensure a voice is ready for use (download if needed)
   */
  async ensureVoiceReady(voiceId: string): Promise<boolean> {
    if (this.isVoiceDownloaded(voiceId)) {
      return true;
    }
    return this.downloadVoice(voiceId);
  }

  /**
   * Generate speech with selected voice
   * Routes to Piper TTS or trained voice API based on voice type
   */
  async speak(text: string, voiceId?: string): Promise<Blob> {
    const voice = voiceId || this.state.selectedVoice;

    // Check if this is a trained voice
    if (isTrainedVoice(voice)) {
      return this.speakWithTrainedVoice(text, voice);
    }

    // Use Piper TTS for standard voices
    // Ensure voice is downloaded
    if (!this.isVoiceDownloaded(voice)) {
      const downloaded = await this.downloadVoice(voice);
      if (!downloaded) {
        throw new Error(`Failed to download voice: ${voice}`);
      }
    }

    return this.piperService.speak(text, voice);
  }

  /**
   * Generate speech using a trained voice (server-side)
   */
  private async speakWithTrainedVoice(text: string, voiceId: string): Promise<Blob> {
    try {
      const response = await fetch('/api/tts/trained', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voiceId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        // If server suggests fallback, throw specific error
        if (errorData.fallback) {
          throw new Error('TRAINED_VOICE_UNAVAILABLE');
        }

        throw new Error(errorData.error || 'Trained voice synthesis failed');
      }

      return await response.blob();
    } catch (error) {
      console.error('Trained voice TTS failed:', error);
      throw error;
    }
  }

  /**
   * Speak text and play audio immediately
   */
  async speakAndPlay(text: string, voiceId?: string): Promise<HTMLAudioElement> {
    const voice = voiceId || this.state.selectedVoice;

    // Check if this is a trained voice
    if (isTrainedVoice(voice)) {
      const wavBlob = await this.speakWithTrainedVoice(text, voice);
      const audio = new Audio();
      audio.src = URL.createObjectURL(wavBlob);
      audio.onended = () => URL.revokeObjectURL(audio.src);
      await audio.play();
      return audio;
    }

    // Use Piper TTS for standard voices
    // Ensure voice is downloaded
    if (!this.isVoiceDownloaded(voice)) {
      const downloaded = await this.downloadVoice(voice);
      if (!downloaded) {
        throw new Error(`Failed to download voice: ${voice}`);
      }
    }

    return this.piperService.speakAndPlay(text, voice);
  }

  /**
   * Get voice info for display
   */
  getVoiceInfo(voiceId: string): VoiceInfo {
    return getVoiceInfo(voiceId);
  }

  /**
   * Get all voice categories for UI
   */
  getVoiceCategories(): { language: string; voices: VoiceInfo[] }[] {
    const voices = this.state.availableVoices;
    const categories: Map<string, VoiceInfo[]> = new Map();

    for (const voice of voices) {
      const existing = categories.get(voice.language) || [];
      existing.push(voice);
      categories.set(voice.language, existing);
    }

    return Array.from(categories.entries())
      .map(([language, voices]) => ({ language, voices }))
      .sort((a, b) => a.language.localeCompare(b.language));
  }

  /**
   * Get storage usage for downloaded voices
   */
  async getStorageUsage(): Promise<{ used: number; voices: number }> {
    // Estimate ~25-50MB per voice model
    const voiceCount = this.state.downloadedVoices.length;
    const estimatedSize = voiceCount * 35 * 1024 * 1024; // ~35MB average
    return {
      used: estimatedSize,
      voices: voiceCount,
    };
  }
}

// Singleton instance
let voiceManager: VoiceManager | null = null;

export function getVoiceManager(): VoiceManager {
  if (!voiceManager) {
    voiceManager = new VoiceManager();
  }
  return voiceManager;
}
