/**
 * useAnnotations Hook
 * React hook for annotation functionality
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AnnotationState,
  Point,
  AnnotationElement,
  Stroke,
  Shape,
  TextBoxAnnotation,
  HandwritingRecognitionResult,
  PenColor,
  PenThickness,
  PenOpacity,
  AnnotationTool,
  WritingMode,
  PageAnnotations,
} from './types';
import { getAnnotationManager, AnnotationManager } from './annotation-manager';

interface UseAnnotationsOptions {
  bookId?: string;
  bookTitle?: string;
  pageId?: string;
  pageNumber?: number;
}

interface UseAnnotationsReturn {
  // State
  state: AnnotationState;
  isLoading: boolean;
  error: string | null;

  // Current page data
  currentPage: PageAnnotations | null;
  currentStrokePoints: Point[];

  // Drawing operations
  startStroke: (point: Point) => void;
  continueStroke: (point: Point) => void;
  endStroke: () => Stroke | null;
  addShape: (startPoint: Point, endPoint: Point) => Shape | null;
  addTextBox: (position: Point, text: string) => TextBoxAnnotation | null;
  eraseAtPoint: (point: Point, radius?: number) => string[];

  // Element operations
  deleteElement: (elementId: string) => boolean;
  selectElement: (elementId: string) => void;
  deselectElement: (elementId: string) => void;
  clearSelection: () => void;
  deleteSelected: () => number;

  // Tool settings
  setTool: (tool: AnnotationTool) => void;
  setPenColor: (color: PenColor) => void;
  setPenThickness: (thickness: PenThickness) => void;
  setPenOpacity: (opacity: PenOpacity) => void;
  setWritingMode: (mode: WritingMode) => void;

  // History
  undo: () => boolean;
  redo: () => boolean;
  clearHistory: () => void;

  // Page operations
  clearPage: () => number;
  setLandscapeMode: (isLandscape: boolean) => void;

  // Recognition
  addRecognitionResult: (result: HandwritingRecognitionResult) => void;
  getRecognitions: () => HandwritingRecognitionResult[];
  updateRecognition: (id: string, text: string) => HandwritingRecognitionResult | null;

  // Export
  exportAsJSON: () => string | null;
  searchConvertedText: (query: string) => Array<{
    bookId: string;
    pageId: string;
    text: string;
    recognition: HandwritingRecognitionResult;
  }>;
}

export function useAnnotations(options: UseAnnotationsOptions = {}): UseAnnotationsReturn {
  const { bookId, bookTitle, pageId, pageNumber = 1 } = options;

  const managerRef = useRef<AnnotationManager | null>(null);
  const [state, setState] = useState<AnnotationState>({
    isLoaded: false,
    currentBookId: null,
    currentPageId: null,
    activeTool: 'pen',
    penColor: 'black',
    penThickness: 'medium',
    penOpacity: 100,
    writingMode: 'fullPage',
    isDrawing: false,
    selectedElements: [],
    canUndo: false,
    canRedo: false,
    isLandscape: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentStrokePoints, setCurrentStrokePoints] = useState<Point[]>([]);

  // Initialize manager
  useEffect(() => {
    const initManager = async () => {
      try {
        const manager = getAnnotationManager();
        managerRef.current = manager;

        // Subscribe to state changes
        const unsubscribe = manager.subscribe((newState) => {
          setState(newState);
          setCurrentStrokePoints(manager.getCurrentStrokePoints());
        });

        // Set current book if provided
        if (bookId) {
          await manager.setCurrentBook(bookId, bookTitle);
        }

        // Set current page if provided
        if (bookId && pageId) {
          manager.setCurrentPage(pageId, pageNumber);
        }

        setState(manager.getState());
        setIsLoading(false);

        return () => {
          unsubscribe();
        };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize annotation manager');
        setIsLoading(false);
      }
    };

    initManager();
  }, []);

  // Update book when bookId changes
  useEffect(() => {
    if (managerRef.current && bookId) {
      managerRef.current.setCurrentBook(bookId, bookTitle);
    }
  }, [bookId, bookTitle]);

  // Update page when pageId changes
  useEffect(() => {
    if (managerRef.current && bookId && pageId) {
      managerRef.current.setCurrentPage(pageId, pageNumber);
    }
  }, [bookId, pageId, pageNumber]);

  // Drawing operations
  const startStroke = useCallback((point: Point) => {
    managerRef.current?.startStroke(point);
    setCurrentStrokePoints(managerRef.current?.getCurrentStrokePoints() || []);
  }, []);

  const continueStroke = useCallback((point: Point) => {
    managerRef.current?.continueStroke(point);
    setCurrentStrokePoints(managerRef.current?.getCurrentStrokePoints() || []);
  }, []);

  const endStroke = useCallback(() => {
    const stroke = managerRef.current?.endStroke() || null;
    setCurrentStrokePoints([]);
    return stroke;
  }, []);

  const addShape = useCallback((startPoint: Point, endPoint: Point) => {
    return managerRef.current?.addShape(startPoint, endPoint) || null;
  }, []);

  const addTextBox = useCallback((position: Point, text: string) => {
    return managerRef.current?.addTextBox(position, text) || null;
  }, []);

  const eraseAtPoint = useCallback((point: Point, radius?: number) => {
    return managerRef.current?.eraseAtPoint(point, radius) || [];
  }, []);

  // Element operations
  const deleteElement = useCallback((elementId: string) => {
    return managerRef.current?.deleteElement(elementId) || false;
  }, []);

  const selectElement = useCallback((elementId: string) => {
    managerRef.current?.selectElement(elementId);
  }, []);

  const deselectElement = useCallback((elementId: string) => {
    managerRef.current?.deselectElement(elementId);
  }, []);

  const clearSelection = useCallback(() => {
    managerRef.current?.clearSelection();
  }, []);

  const deleteSelected = useCallback(() => {
    return managerRef.current?.deleteSelected() || 0;
  }, []);

  // Tool settings
  const setTool = useCallback((tool: AnnotationTool) => {
    managerRef.current?.setTool(tool);
  }, []);

  const setPenColor = useCallback((color: PenColor) => {
    managerRef.current?.setPenColor(color);
  }, []);

  const setPenThickness = useCallback((thickness: PenThickness) => {
    managerRef.current?.setPenThickness(thickness);
  }, []);

  const setPenOpacity = useCallback((opacity: PenOpacity) => {
    managerRef.current?.setPenOpacity(opacity);
  }, []);

  const setWritingMode = useCallback((mode: WritingMode) => {
    managerRef.current?.setWritingMode(mode);
  }, []);

  // History
  const undo = useCallback(() => {
    return managerRef.current?.undo() || false;
  }, []);

  const redo = useCallback(() => {
    return managerRef.current?.redo() || false;
  }, []);

  const clearHistory = useCallback(() => {
    managerRef.current?.clearHistory();
  }, []);

  // Page operations
  const clearPage = useCallback(() => {
    return managerRef.current?.clearPage() || 0;
  }, []);

  const setLandscapeMode = useCallback((isLandscape: boolean) => {
    managerRef.current?.setLandscapeMode(isLandscape);
  }, []);

  // Recognition
  const addRecognitionResult = useCallback((result: HandwritingRecognitionResult) => {
    managerRef.current?.addRecognitionResult(result);
  }, []);

  const getRecognitions = useCallback(() => {
    return managerRef.current?.getRecognitions() || [];
  }, []);

  const updateRecognition = useCallback((id: string, text: string) => {
    return managerRef.current?.updateRecognition(id, text) || null;
  }, []);

  // Export
  const exportAsJSON = useCallback(() => {
    if (!bookId) return null;
    return managerRef.current?.exportBookAsJSON(bookId) || null;
  }, [bookId]);

  const searchConvertedText = useCallback((query: string) => {
    return managerRef.current?.searchConvertedText(query, bookId) || [];
  }, [bookId]);

  // Get current page
  const currentPage = managerRef.current?.getCurrentPage() || null;

  return {
    state,
    isLoading,
    error,
    currentPage,
    currentStrokePoints,

    // Drawing
    startStroke,
    continueStroke,
    endStroke,
    addShape,
    addTextBox,
    eraseAtPoint,

    // Elements
    deleteElement,
    selectElement,
    deselectElement,
    clearSelection,
    deleteSelected,

    // Settings
    setTool,
    setPenColor,
    setPenThickness,
    setPenOpacity,
    setWritingMode,

    // History
    undo,
    redo,
    clearHistory,

    // Page
    clearPage,
    setLandscapeMode,

    // Recognition
    addRecognitionResult,
    getRecognitions,
    updateRecognition,

    // Export
    exportAsJSON,
    searchConvertedText,
  };
}
