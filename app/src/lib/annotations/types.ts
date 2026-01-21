/**
 * Annotation Types
 * Types and interfaces for handwriting and annotation system
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

// ============ PEN & TOOL OPTIONS ============

export type PenColor =
  | 'black'
  | 'blue'
  | 'red'
  | 'green'
  | 'purple'
  | 'brown'
  | 'orange';

export const PEN_COLORS: Record<PenColor, string> = {
  black: '#1a1a1a',
  blue: '#2563eb',
  red: '#dc2626',
  green: '#16a34a',
  purple: '#7c3aed',
  brown: '#78350f',
  orange: '#ea580c',
};

export type PenThickness = 'thin' | 'medium' | 'thick';

export const PEN_THICKNESS: Record<PenThickness, number> = {
  thin: 2,
  medium: 4,
  thick: 8,
};

export type PenOpacity = 100 | 75 | 50;

export type AnnotationTool =
  | 'pen'
  | 'highlighter'
  | 'underline'
  | 'circle'
  | 'rectangle'
  | 'textbox'
  | 'eraser'
  | 'select';

export type WritingMode =
  | 'fullPage'    // Write anywhere on the page
  | 'marginsOnly' // Only allows writing in margins
  | 'locked'      // Reading only - no writing allowed
  | 'highlightOnly'; // Can only highlight, no freehand

// ============ STROKE & SHAPE DATA ============

export interface Point {
  x: number;
  y: number;
  pressure?: number; // For stylus support
  timestamp?: number;
}

export interface StrokeStyle {
  color: string;
  thickness: number;
  opacity: number;
  tool: 'pen' | 'highlighter' | 'underline';
}

export interface Stroke {
  id: string;
  type: 'stroke';
  points: Point[];
  style: StrokeStyle;
  boundingBox: BoundingBox;
  createdAt: number;
}

export interface Shape {
  id: string;
  type: 'circle' | 'rectangle';
  startPoint: Point;
  endPoint: Point;
  style: {
    color: string;
    thickness: number;
    opacity: number;
    fill?: boolean;
  };
  boundingBox: BoundingBox;
  createdAt: number;
}

export interface TextBoxAnnotation {
  id: string;
  type: 'textbox';
  position: Point;
  width: number;
  height: number;
  text: string;
  style: {
    fontFamily: string;
    fontSize: number;
    color: string;
    backgroundColor?: string;
  };
  boundingBox: BoundingBox;
  createdAt: number;
  updatedAt: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Union type for all annotation elements
export type AnnotationElement = Stroke | Shape | TextBoxAnnotation;

// ============ HANDWRITING RECOGNITION ============

export interface HandwritingRecognitionResult {
  id: string;
  strokeIds: string[]; // IDs of strokes that were recognized
  originalImage?: string; // Base64 of the cropped handwriting area
  recognizedText: string;
  confidence: number; // 0-1
  alternatives?: string[]; // Other possible interpretations
  language?: string;
  createdAt: number;
}

export type ConversionVisibility =
  | 'keepBoth'      // Handwriting stays visible, typed copy saved separately
  | 'replace'       // Handwriting replaced with typed text
  | 'sideBySide'    // View handwriting and typed together
  | 'hiddenOriginal'; // Typed shows, handwriting hidden but recoverable

// ============ PAGE ANNOTATIONS ============

export interface PageAnnotations {
  pageId: string;
  bookId: string;
  chapterId?: string;
  pageNumber: number;
  elements: AnnotationElement[];
  recognitions: HandwritingRecognitionResult[];
  lastModified: number;
  version: number; // For undo/redo
}

// ============ UNDO/REDO HISTORY ============

export type HistoryAction =
  | { type: 'add'; element: AnnotationElement }
  | { type: 'remove'; element: AnnotationElement }
  | { type: 'modify'; before: AnnotationElement; after: AnnotationElement }
  | { type: 'batch'; actions: HistoryAction[] };

export interface HistoryState {
  undoStack: HistoryAction[];
  redoStack: HistoryAction[];
  maxStackSize: number;
}

// ============ LANDSCAPE SPLIT-SCREEN ============

export type NotepadPosition = 'left' | 'right';

export type SplitRatio = '50-50' | '60-40' | '70-30';

export interface LandscapeSettings {
  enabled: boolean;
  notepadPosition: NotepadPosition;
  splitRatio: SplitRatio;
  autoRotate: boolean;
  autoTagVerse: boolean; // Auto-tag notes with current verse reference
  audioTimestamp: boolean; // Tag notes with audio timestamp if listening
}

// ============ ANNOTATION STORAGE ============

export interface AnnotationBook {
  bookId: string;
  title?: string;
  pages: PageAnnotations[];
  settings: AnnotationSettings;
  totalAnnotations: number;
  lastModified: number;
  createdAt: number;
}

export interface AnnotationSettings {
  defaultTool: AnnotationTool;
  defaultPenColor: PenColor;
  defaultPenThickness: PenThickness;
  defaultOpacity: PenOpacity;
  writingMode: WritingMode;
  palmRejection: boolean;
  landscapeSettings: LandscapeSettings;
  conversionVisibility: ConversionVisibility;
}

export const DEFAULT_ANNOTATION_SETTINGS: AnnotationSettings = {
  defaultTool: 'pen',
  defaultPenColor: 'black',
  defaultPenThickness: 'medium',
  defaultOpacity: 100,
  writingMode: 'fullPage',
  palmRejection: true,
  landscapeSettings: {
    enabled: true,
    notepadPosition: 'right',
    splitRatio: '50-50',
    autoRotate: true,
    autoTagVerse: true,
    audioTimestamp: true,
  },
  conversionVisibility: 'keepBoth',
};

// ============ MANAGER STATE ============

export interface AnnotationState {
  isLoaded: boolean;
  currentBookId: string | null;
  currentPageId: string | null;
  activeTool: AnnotationTool;
  penColor: PenColor;
  penThickness: PenThickness;
  penOpacity: PenOpacity;
  writingMode: WritingMode;
  isDrawing: boolean;
  selectedElements: string[]; // IDs of selected elements
  canUndo: boolean;
  canRedo: boolean;
  isLandscape: boolean;
}

// ============ EXPORT TYPES ============

export interface ExportOptions {
  format: 'pdf' | 'text' | 'json';
  includeOriginalText: boolean;
  includeAnnotations: boolean;
  includeHandwriting: boolean;
  includeConvertedText: boolean;
  pageRange?: { start: number; end: number };
}

export interface ExportResult {
  success: boolean;
  data?: Blob | string;
  filename: string;
  error?: string;
}

// ============ CLOUD SYNC ============

export interface SyncStatus {
  lastSynced: number | null;
  pendingChanges: number;
  isSyncing: boolean;
  error: string | null;
}

export interface SyncEvent {
  type: 'upload' | 'download' | 'conflict';
  bookId: string;
  pageId?: string;
  timestamp: number;
  success: boolean;
  error?: string;
}
