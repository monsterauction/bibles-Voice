/**
 * Emotion-Aware TTS Integration
 * Combines emotion detection with Piper TTS for contextual narration
 *
 * The voice and pacing adjust based on detected text sentiment
 *
 * Created: browneyes07 session - Jan 2026
 */

import {
  EmotionDetector,
  getEmotionDetector,
  detectEmotionHeuristic,
  type EmotionType,
  type EmotionResult,
  type EmotionTTSParams,
  EMOTION_TTS_MAPPING,
} from './emotion-detector';
import {
  PiperTTSService,
  getPiperService,
  type VoiceInfo,
  getVoiceInfo,
  PRO_VOICES,
  FREE_VOICES,
} from './piper';

// Voice mappings for different emotional styles
// Maps emotion voice styles to recommended Piper voices
export const STYLE_VOICE_MAPPING: Record<
  EmotionTTSParams['voiceStyle'],
  { male: string[]; female: string[] }
> = {
  calm: {
    male: ['en_US-lessac-medium', 'en_GB-alan-medium'],
    female: ['en_US-amy-medium', 'en_GB-alba-medium'],
  },
  energetic: {
    male: ['en_US-ryan-high', 'en_US-joe-medium'],
    female: ['en_US-hfc_female-medium', 'en_GB-jenny_dioco-medium'],
  },
  somber: {
    male: ['en_US-lessac-low', 'en_GB-northern_english_male-medium'],
    female: ['en_GB-southern_english_female-low', 'en_US-amy-low'],
  },
  intense: {
    male: ['en_US-ryan-high', 'en_US-hfc_male-medium'],
    female: ['en_US-hfc_female-medium', 'en_US-libritts-high'],
  },
  warm: {
    male: ['en_US-lessac-medium', 'en_GB-aru-medium'],
    female: ['en_US-amy-medium', 'en_GB-cori-medium'],
  },
};

// Configuration for emotion-aware TTS
export interface EmotionTTSConfig {
  // Whether to use ML-based emotion detection (vs heuristic)
  useMLDetection: boolean;
  // Whether to switch voices based on emotion
  dynamicVoiceSelection: boolean;
  // Preferred voice gender
  preferredGender: 'male' | 'female' | 'any';
  // Base voice to use when emotion is neutral
  baseVoice: string;
  // Pause duration in ms between sentences (modified by emotion)
  basePauseMs: number;
  // Whether user has PRO license (for voice selection)
  isPro: boolean;
}

const DEFAULT_CONFIG: EmotionTTSConfig = {
  useMLDetection: true,
  dynamicVoiceSelection: true,
  preferredGender: 'any',
  baseVoice: 'en_US-lessac-medium',
  basePauseMs: 500,
  isPro: false,
};

// Paragraph with emotion analysis
export interface EmotionParagraph {
  text: string;
  emotion: EmotionResult;
  ttsParams: EmotionTTSParams;
  suggestedVoice: string;
  pauseAfterMs: number;
}

/**
 * EmotionAwareTTS - Contextual text-to-speech with emotion detection
 */
export class EmotionAwareTTS {
  private emotionDetector: EmotionDetector;
  private ttsService: PiperTTSService;
  private config: EmotionTTSConfig;
  private isInitialized = false;
  private currentAudio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private abortController: AbortController | null = null;

  constructor(config: Partial<EmotionTTSConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.emotionDetector = getEmotionDetector();
    this.ttsService = getPiperService();
  }

  /**
   * Initialize both emotion detector and TTS
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Initialize TTS first (faster)
      await this.ttsService.initialize();

      // Initialize emotion detector (loads ML model)
      if (this.config.useMLDetection) {
        await this.emotionDetector.initialize();
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize EmotionAwareTTS:', error);
      throw error;
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<EmotionTTSConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get available voices based on license tier
   */
  getAvailableVoices(): string[] {
    return this.config.isPro ? [...PRO_VOICES] : [...FREE_VOICES];
  }

  /**
   * Select the best voice for an emotion and style
   */
  selectVoiceForEmotion(emotion: EmotionType, style: EmotionTTSParams['voiceStyle']): string {
    // If dynamic voice selection is disabled, use base voice
    if (!this.config.dynamicVoiceSelection) {
      return this.config.baseVoice;
    }

    const availableVoices = this.getAvailableVoices();
    const styleVoices = STYLE_VOICE_MAPPING[style];

    // Determine which gender pool to use
    let voicePool: string[];
    if (this.config.preferredGender === 'male') {
      voicePool = styleVoices.male;
    } else if (this.config.preferredGender === 'female') {
      voicePool = styleVoices.female;
    } else {
      // Mix both genders
      voicePool = [...styleVoices.male, ...styleVoices.female];
    }

    // Find first available voice from the pool
    for (const voice of voicePool) {
      if (availableVoices.includes(voice)) {
        return voice;
      }
    }

    // Fall back to base voice
    return this.config.baseVoice;
  }

  /**
   * Analyze text and prepare for emotional TTS
   */
  async analyzeText(text: string): Promise<EmotionParagraph> {
    let emotion: EmotionResult;

    if (this.config.useMLDetection && this.emotionDetector.ready) {
      emotion = await this.emotionDetector.detectEmotion(text);
    } else {
      emotion = detectEmotionHeuristic(text);
    }

    const ttsParams = EMOTION_TTS_MAPPING[emotion.emotion];
    const suggestedVoice = this.selectVoiceForEmotion(emotion.emotion, ttsParams.voiceStyle);
    const pauseAfterMs = Math.round(this.config.basePauseMs * ttsParams.pauseMultiplier);

    return {
      text,
      emotion,
      ttsParams,
      suggestedVoice,
      pauseAfterMs,
    };
  }

  /**
   * Analyze multiple paragraphs
   */
  async analyzeParagraphs(paragraphs: string[]): Promise<EmotionParagraph[]> {
    const results: EmotionParagraph[] = [];

    for (const paragraph of paragraphs) {
      if (paragraph.trim()) {
        const analyzed = await this.analyzeText(paragraph);
        results.push(analyzed);
      }
    }

    return results;
  }

  /**
   * Speak a single paragraph with emotion
   */
  async speak(text: string, voiceOverride?: string): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const analyzed = await this.analyzeText(text);
    const voice = voiceOverride || analyzed.suggestedVoice;

    // Generate and play audio
    const blob = await this.ttsService.speak(text, voice);
    await this.playAudioBlob(blob);
  }

  /**
   * Speak multiple paragraphs with emotions and pacing
   */
  async speakParagraphs(
    paragraphs: string[],
    options?: {
      onProgress?: (current: number, total: number, paragraph: EmotionParagraph) => void;
      onEmotionChange?: (emotion: EmotionResult) => void;
      voiceOverride?: string;
    }
  ): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    this.abortController = new AbortController();
    this.isPlaying = true;

    try {
      const analyzed = await this.analyzeParagraphs(paragraphs);
      const total = analyzed.length;
      let lastEmotion: EmotionType | null = null;

      for (let i = 0; i < analyzed.length; i++) {
        // Check if playback was stopped
        if (this.abortController.signal.aborted) {
          break;
        }

        const paragraph = analyzed[i];

        // Report emotion change
        if (paragraph.emotion.emotion !== lastEmotion) {
          options?.onEmotionChange?.(paragraph.emotion);
          lastEmotion = paragraph.emotion.emotion;
        }

        // Report progress
        options?.onProgress?.(i + 1, total, paragraph);

        // Generate and play audio
        const voice = options?.voiceOverride || paragraph.suggestedVoice;
        const blob = await this.ttsService.speak(paragraph.text, voice);
        await this.playAudioBlob(blob);

        // Add emotional pause between paragraphs
        if (i < analyzed.length - 1 && !this.abortController.signal.aborted) {
          await this.pause(paragraph.pauseAfterMs);
        }
      }
    } finally {
      this.isPlaying = false;
      this.abortController = null;
    }
  }

  /**
   * Stop current playback
   */
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }

    if (this.abortController) {
      this.abortController.abort();
    }

    this.isPlaying = false;
  }

  /**
   * Check if currently playing
   */
  get playing(): boolean {
    return this.isPlaying;
  }

  /**
   * Play an audio blob
   */
  private async playAudioBlob(blob: Blob): Promise<void> {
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
   * Pause for a duration
   */
  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const timeout = setTimeout(resolve, ms);

      // Allow abort to cancel the pause
      if (this.abortController) {
        this.abortController.signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          resolve();
        });
      }
    });
  }
}

// Singleton instance
let emotionAwareTTS: EmotionAwareTTS | null = null;

export function getEmotionAwareTTS(config?: Partial<EmotionTTSConfig>): EmotionAwareTTS {
  if (!emotionAwareTTS) {
    emotionAwareTTS = new EmotionAwareTTS(config);
  } else if (config) {
    emotionAwareTTS.updateConfig(config);
  }
  return emotionAwareTTS;
}
