/**
 * TTS Module Index
 * Exports all TTS functionality for the app
 *
 * Created: browneyes07 session - Jan 2026
 */

// Core Piper TTS exports
export {
  PiperTTSService,
  getPiperService,
  FREE_VOICES,
  PRO_VOICES,
  getVoiceInfo,
  getAllVoices,
  getVoicesForTier,
  type VoiceId,
  type VoiceInfo,
} from './piper';

// Voice Manager exports
export {
  VoiceManager,
  getVoiceManager,
  type VoiceDownloadProgress,
  type VoiceManagerState,
} from './voice-manager';

// React hooks export
export { useTTS, type UseTTSOptions, type UseTTSReturn } from './useTTS';
export { useEmotionTTS, type UseEmotionTTSOptions, type UseEmotionTTSReturn } from './useEmotionTTS';

// Emotion Detection exports
export {
  EmotionDetector,
  getEmotionDetector,
  detectEmotionHeuristic,
  EMOTION_TTS_MAPPING,
  type EmotionType,
  type EmotionResult,
  type EmotionTTSParams,
} from './emotion-detector';

// Emotion-Aware TTS exports
export {
  EmotionAwareTTS,
  getEmotionAwareTTS,
  STYLE_VOICE_MAPPING,
  type EmotionTTSConfig,
  type EmotionParagraph,
} from './emotion-aware-tts';

// Re-export for convenience
export type { VoiceInfo as Voice } from './piper';
