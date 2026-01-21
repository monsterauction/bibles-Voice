/**
 * Annotations Module
 * Phase 10: Handwriting & Annotations
 *
 * Created: browneyes15 session - Jan 2026
 */

// Types
export * from './types';

// Manager
export { AnnotationManager, getAnnotationManager } from './annotation-manager';

// Hook
export { useAnnotations } from './useAnnotations';

// Handwriting Recognition
export {
  recognizeHandwriting,
  recognizeStrokes,
  recognizePage,
  recognizeSelection,
} from './handwriting-recognizer';

// Export
export {
  exportAnnotations,
  downloadExport,
  exportAllConvertedText,
} from './export';
