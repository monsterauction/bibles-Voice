/**
 * Multi-Voice Engine
 * Seamless voice switching during playback
 *
 * Created: browneyes09 session - Jan 2026
 */

import {
  ContextScanner,
  getContextScanner,
  type ScanResult,
  type TextSegment,
  type CharacterInfo,
} from './context-scanner';
import {
  CharacterVoiceAssigner,
  getVoiceAssigner,
  type VoiceAssignment,
  type AssignmentConfig,
} from './character-voice-assigner';
import { getPiperService, type PiperTTSService } from '../tts/piper';
import {
  EmotionDetector,
  getEmotionDetector,
  detectEmotionHeuristic,
  type EmotionResult,
  EMOTION_TTS_MAPPING,
} from '../tts/emotion-detector';

// Playback segment with full metadata
export interface PlaybackSegment {
  segment: TextSegment;
  voiceId: string;
  emotion?: EmotionResult;
  pauseAfterMs: number;
  characterName: string | null;
}

// Playback state
export interface MultiVoiceState {
  isInitialized: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  currentSegmentIndex: number;
  totalSegments: number;
  currentSpeaker: string | null;
  currentVoice: string | null;
  scanResult: ScanResult | null;
  assignments: Map<string, VoiceAssignment>;
}

// Playback callbacks
export interface MultiVoiceCallbacks {
  onSegmentStart?: (segment: PlaybackSegment, index: number, total: number) => void;
  onSegmentEnd?: (segment: PlaybackSegment, index: number, total: number) => void;
  onSpeakerChange?: (speaker: string | null, voiceId: string) => void;
  onEmotionChange?: (emotion: EmotionResult) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
  onStateChange?: (state: MultiVoiceState) => void;
}

// Engine config
export interface MultiVoiceConfig {
  enableEmotionDetection: boolean;
  useMLEmotionDetection: boolean;
  basePauseMs: number;
  dialoguePauseMs: number;
  narratorPauseMs: number;
  speakerChangePauseMs: number;
  isPro: boolean;
}

const DEFAULT_CONFIG: MultiVoiceConfig = {
  enableEmotionDetection: true,
  useMLEmotionDetection: false, // Faster heuristic by default
  basePauseMs: 300,
  dialoguePauseMs: 200,
  narratorPauseMs: 400,
  speakerChangePauseMs: 500,
  isPro: false,
};

/**
 * MultiVoiceEngine - Main engine for multi-voice narration
 */
export class MultiVoiceEngine {
  private config: MultiVoiceConfig;
  private contextScanner: ContextScanner;
  private voiceAssigner: CharacterVoiceAssigner;
  private ttsService: PiperTTSService;
  private emotionDetector: EmotionDetector;

  private state: MultiVoiceState = {
    isInitialized: false,
    isPlaying: false,
    isPaused: false,
    currentSegmentIndex: 0,
    totalSegments: 0,
    currentSpeaker: null,
    currentVoice: null,
    scanResult: null,
    assignments: new Map(),
  };

  private callbacks: MultiVoiceCallbacks = {};
  private currentAudio: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private playbackSegments: PlaybackSegment[] = [];
  private lastSpeaker: string | null = null;

  constructor(config: Partial<MultiVoiceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.contextScanner = getContextScanner();
    this.voiceAssigner = getVoiceAssigner({ isPro: this.config.isPro });
    this.ttsService = getPiperService();
    this.emotionDetector = getEmotionDetector();
  }

  /**
   * Initialize the engine
   */
  async initialize(): Promise<void> {
    if (this.state.isInitialized) return;

    try {
      // Initialize TTS service
      await this.ttsService.initialize();

      // Initialize emotion detector if ML mode is enabled
      if (this.config.useMLEmotionDetection) {
        await this.emotionDetector.initialize();
      }

      this.state.isInitialized = true;
      this.notifyStateChange();
    } catch (error) {
      console.error('Failed to initialize MultiVoiceEngine:', error);
      throw error;
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<MultiVoiceConfig>): void {
    this.config = { ...this.config, ...config };
    this.voiceAssigner.updateConfig({ isPro: this.config.isPro });
  }

  /**
   * Set callbacks
   */
  setCallbacks(callbacks: MultiVoiceCallbacks): void {
    this.callbacks = callbacks;
  }

  /**
   * Analyze text and prepare for playback
   */
  async analyzeText(text: string): Promise<ScanResult> {
    // Detect if Bible format
    const isBible = this.contextScanner.isBibleFormat(text);
    const scanResult = isBible
      ? this.contextScanner.scanBible(text)
      : this.contextScanner.scan(text);

    // Assign voices to characters
    const assignments = this.voiceAssigner.assignVoices(scanResult.characters);

    // Store in state
    this.state.scanResult = scanResult;
    this.state.assignments = assignments;
    this.state.totalSegments = scanResult.segments.length;

    // Prepare playback segments
    await this.preparePlaybackSegments(scanResult);

    this.notifyStateChange();
    return scanResult;
  }

  /**
   * Prepare segments for playback with emotions and pauses
   */
  private async preparePlaybackSegments(scanResult: ScanResult): Promise<void> {
    this.playbackSegments = [];

    for (const segment of scanResult.segments) {
      // Get voice for segment
      const voiceId = this.voiceAssigner.getVoiceForSegment(segment);

      // Detect emotion if enabled
      let emotion: EmotionResult | undefined;
      if (this.config.enableEmotionDetection) {
        if (this.config.useMLEmotionDetection && this.emotionDetector.ready) {
          emotion = await this.emotionDetector.detectEmotion(segment.text);
        } else {
          emotion = detectEmotionHeuristic(segment.text);
        }
      }

      // Calculate pause duration
      let pauseAfterMs = this.config.basePauseMs;
      if (segment.type === 'dialogue') {
        pauseAfterMs = this.config.dialoguePauseMs;
      } else {
        pauseAfterMs = this.config.narratorPauseMs;
      }

      // Apply emotion-based pause modifier
      if (emotion) {
        const emotionParams = EMOTION_TTS_MAPPING[emotion.emotion];
        pauseAfterMs = Math.round(pauseAfterMs * emotionParams.pauseMultiplier);
      }

      this.playbackSegments.push({
        segment,
        voiceId,
        emotion,
        pauseAfterMs,
        characterName: segment.speaker,
      });
    }
  }

  /**
   * Start playback from beginning or current position
   */
  async play(fromIndex?: number): Promise<void> {
    if (!this.state.isInitialized) {
      await this.initialize();
    }

    if (this.playbackSegments.length === 0) {
      throw new Error('No text analyzed. Call analyzeText first.');
    }

    if (fromIndex !== undefined) {
      this.state.currentSegmentIndex = fromIndex;
    }

    this.state.isPlaying = true;
    this.state.isPaused = false;
    this.abortController = new AbortController();
    this.notifyStateChange();

    try {
      await this.playSegments();
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Playback error:', error);
        this.callbacks.onError?.(error as Error);
      }
    } finally {
      this.state.isPlaying = false;
      this.notifyStateChange();
    }
  }

  /**
   * Play all segments from current position
   */
  private async playSegments(): Promise<void> {
    for (
      let i = this.state.currentSegmentIndex;
      i < this.playbackSegments.length;
      i++
    ) {
      // Check for abort/pause
      if (this.abortController?.signal.aborted) {
        break;
      }

      while (this.state.isPaused) {
        await this.sleep(100);
        if (this.abortController?.signal.aborted) {
          return;
        }
      }

      const playbackSegment = this.playbackSegments[i];
      this.state.currentSegmentIndex = i;

      // Check for speaker change
      const currentSpeaker = playbackSegment.characterName;
      const voiceChanged = this.state.currentVoice !== playbackSegment.voiceId;

      if (voiceChanged || currentSpeaker !== this.lastSpeaker) {
        // Add speaker change pause
        if (this.lastSpeaker !== null && currentSpeaker !== this.lastSpeaker) {
          await this.sleep(this.config.speakerChangePauseMs);
        }

        this.state.currentSpeaker = currentSpeaker;
        this.state.currentVoice = playbackSegment.voiceId;
        this.lastSpeaker = currentSpeaker;

        this.callbacks.onSpeakerChange?.(currentSpeaker, playbackSegment.voiceId);
      }

      // Notify emotion change
      if (playbackSegment.emotion) {
        this.callbacks.onEmotionChange?.(playbackSegment.emotion);
      }

      // Notify segment start
      this.callbacks.onSegmentStart?.(
        playbackSegment,
        i,
        this.playbackSegments.length
      );
      this.notifyStateChange();

      // Generate and play audio
      try {
        const audioBlob = await this.ttsService.speak(
          playbackSegment.segment.text,
          playbackSegment.voiceId
        );
        await this.playAudioBlob(audioBlob);
      } catch (error) {
        console.error(`Failed to speak segment ${i}:`, error);
        // Continue with next segment
      }

      // Notify segment end
      this.callbacks.onSegmentEnd?.(
        playbackSegment,
        i,
        this.playbackSegments.length
      );

      // Add pause between segments
      if (i < this.playbackSegments.length - 1) {
        await this.sleep(playbackSegment.pauseAfterMs);
      }
    }

    // Playback complete
    this.callbacks.onComplete?.();
  }

  /**
   * Pause playback
   */
  pause(): void {
    this.state.isPaused = true;
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
    this.notifyStateChange();
  }

  /**
   * Resume playback
   */
  resume(): void {
    if (this.state.isPaused) {
      this.state.isPaused = false;
      if (this.currentAudio) {
        this.currentAudio.play();
      }
      this.notifyStateChange();
    }
  }

  /**
   * Stop playback completely
   */
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }

    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }

    this.state.isPlaying = false;
    this.state.isPaused = false;
    this.state.currentSegmentIndex = 0;
    this.lastSpeaker = null;
    this.notifyStateChange();
  }

  /**
   * Skip to specific segment
   */
  skipTo(index: number): void {
    if (index >= 0 && index < this.playbackSegments.length) {
      this.state.currentSegmentIndex = index;
      this.notifyStateChange();
    }
  }

  /**
   * Skip to next segment
   */
  next(): void {
    if (this.state.currentSegmentIndex < this.playbackSegments.length - 1) {
      this.skipTo(this.state.currentSegmentIndex + 1);
    }
  }

  /**
   * Skip to previous segment
   */
  previous(): void {
    if (this.state.currentSegmentIndex > 0) {
      this.skipTo(this.state.currentSegmentIndex - 1);
    }
  }

  /**
   * Get current state
   */
  getState(): MultiVoiceState {
    return { ...this.state };
  }

  /**
   * Get all characters found
   */
  getCharacters(): Map<string, CharacterInfo> {
    return this.state.scanResult?.characters || new Map();
  }

  /**
   * Get voice assignments
   */
  getAssignments(): Map<string, VoiceAssignment> {
    return this.state.assignments;
  }

  /**
   * Override voice for a character
   */
  setCharacterVoice(characterName: string, voiceId: string): void {
    this.voiceAssigner.setVoiceOverride(characterName, voiceId);

    // Re-prepare playback segments if we have scan results
    if (this.state.scanResult) {
      this.voiceAssigner.assignVoices(this.state.scanResult.characters);
      this.preparePlaybackSegments(this.state.scanResult);
      this.state.assignments = this.voiceAssigner.getAssignments();
      this.notifyStateChange();
    }
  }

  /**
   * Set narrator voice
   */
  setNarratorVoice(voiceId: string): void {
    this.voiceAssigner.setNarratorVoice(voiceId);

    // Re-prepare playback segments if we have scan results
    if (this.state.scanResult) {
      this.preparePlaybackSegments(this.state.scanResult);
      this.notifyStateChange();
    }
  }

  /**
   * Preview a segment with a specific voice
   */
  async previewVoice(text: string, voiceId: string): Promise<void> {
    const blob = await this.ttsService.speak(text, voiceId);
    await this.playAudioBlob(blob);
  }

  /**
   * Get playback segments for UI display
   */
  getPlaybackSegments(): PlaybackSegment[] {
    return [...this.playbackSegments];
  }

  /**
   * Export current voice mappings for saving
   */
  exportVoiceMappings(): Record<string, string> {
    return this.voiceAssigner.exportAssignments();
  }

  /**
   * Import saved voice mappings
   */
  importVoiceMappings(mappings: Record<string, string>): void {
    this.voiceAssigner.importAssignments(mappings);

    // Re-prepare if we have scan results
    if (this.state.scanResult) {
      this.voiceAssigner.assignVoices(this.state.scanResult.characters);
      this.preparePlaybackSegments(this.state.scanResult);
      this.state.assignments = this.voiceAssigner.getAssignments();
      this.notifyStateChange();
    }
  }

  /**
   * Play audio blob
   */
  private playAudioBlob(blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      const url = URL.createObjectURL(blob);

      audio.src = url;
      this.currentAudio = audio;

      audio.onended = () => {
        URL.revokeObjectURL(url);
        this.currentAudio = null;
        resolve();
      };

      audio.onerror = (e) => {
        URL.revokeObjectURL(url);
        this.currentAudio = null;
        reject(new Error('Audio playback failed'));
      };

      // Handle abort
      if (this.abortController?.signal.aborted) {
        URL.revokeObjectURL(url);
        resolve();
        return;
      }

      audio.play().catch(reject);
    });
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const timeout = setTimeout(resolve, ms);

      if (this.abortController) {
        this.abortController.signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          resolve();
        });
      }
    });
  }

  /**
   * Notify state change
   */
  private notifyStateChange(): void {
    this.callbacks.onStateChange?.(this.getState());
  }

  /**
   * Clean up
   */
  dispose(): void {
    this.stop();
    this.playbackSegments = [];
    this.state = {
      isInitialized: false,
      isPlaying: false,
      isPaused: false,
      currentSegmentIndex: 0,
      totalSegments: 0,
      currentSpeaker: null,
      currentVoice: null,
      scanResult: null,
      assignments: new Map(),
    };
  }
}

// Singleton instance
let multiVoiceEngine: MultiVoiceEngine | null = null;

export function getMultiVoiceEngine(config?: Partial<MultiVoiceConfig>): MultiVoiceEngine {
  if (!multiVoiceEngine) {
    multiVoiceEngine = new MultiVoiceEngine(config);
  } else if (config) {
    multiVoiceEngine.updateConfig(config);
  }
  return multiVoiceEngine;
}
