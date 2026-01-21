/**
 * Multi-Voice Module Index
 * Smart multi-voice narration with character detection and voice assignment
 *
 * Created: browneyes09 session - Jan 2026
 */

// Context Scanner exports
export {
  ContextScanner,
  getContextScanner,
  type SegmentType,
  type CharacterInfo,
  type TextSegment,
  type ScanResult,
} from './context-scanner';

// Character Voice Assigner exports
export {
  CharacterVoiceAssigner,
  getVoiceAssigner,
  type VoiceCategory,
  type VoiceAssignment,
  type AssignmentConfig,
} from './character-voice-assigner';

// Multi-Voice Engine exports
export {
  MultiVoiceEngine,
  getMultiVoiceEngine,
  type PlaybackSegment,
  type MultiVoiceState,
  type MultiVoiceCallbacks,
  type MultiVoiceConfig,
} from './multi-voice-engine';

// React Hook exports
export {
  useMultiVoice,
  type UseMultiVoiceOptions,
  type UseMultiVoiceReturn,
} from './useMultiVoice';
