/**
 * Voice Recording Module
 * Exports for voice recording and cloning features
 *
 * Created: browneyes07 session - Jan 2026
 */

export {
  VoiceRecorder,
  convertToWav,
  DEFAULT_RECORDING_CONFIG,
  type RecordingConfig,
  type RecordingState,
  type RecordingResult,
} from './recorder';

export {
  useVoiceRecorder,
  type UseVoiceRecorderOptions,
  type UseVoiceRecorderReturn,
} from './useVoiceRecorder';
