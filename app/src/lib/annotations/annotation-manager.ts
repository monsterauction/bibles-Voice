/**
 * Annotation Manager
 * Handles storage, state management, and operations for annotations
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

import {
  AnnotationElement,
  AnnotationBook,
  AnnotationSettings,
  AnnotationState,
  PageAnnotations,
  HistoryAction,
  HistoryState,
  Stroke,
  Shape,
  TextBoxAnnotation,
  Point,
  BoundingBox,
  HandwritingRecognitionResult,
  DEFAULT_ANNOTATION_SETTINGS,
  PenColor,
  PenThickness,
  PenOpacity,
  AnnotationTool,
  WritingMode,
} from './types';

// IndexedDB database name and version
const DB_NAME = 'BiblesVoiceAnnotations';
const DB_VERSION = 1;
const STORE_ANNOTATIONS = 'annotations';
const STORE_SETTINGS = 'settings';

/**
 * AnnotationManager - Manages all annotation operations
 */
export class AnnotationManager {
  private db: IDBDatabase | null = null;
  private books: Map<string, AnnotationBook> = new Map();
  private state: AnnotationState;
  private history: HistoryState;
  private listeners: Set<(state: AnnotationState) => void> = new Set();
  private currentStrokes: Point[] = []; // Current drawing stroke

  constructor() {
    this.state = {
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
    };

    this.history = {
      undoStack: [],
      redoStack: [],
      maxStackSize: 50,
    };

    // Initialize database
    this.initDB();
  }

  // ============ DATABASE OPERATIONS ============

  /**
   * Initialize IndexedDB
   */
  private async initDB(): Promise<void> {
    if (typeof window === 'undefined') return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('Failed to open annotation database:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.state.isLoaded = true;
        this.notifyListeners();
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create annotations store
        if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
          const annotationStore = db.createObjectStore(STORE_ANNOTATIONS, {
            keyPath: 'bookId',
          });
          annotationStore.createIndex('lastModified', 'lastModified');
        }

        // Create settings store
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
        }
      };
    });
  }

  /**
   * Save book annotations to IndexedDB
   */
  private async saveBook(bookId: string): Promise<void> {
    if (!this.db) return;

    const book = this.books.get(bookId);
    if (!book) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_ANNOTATIONS], 'readwrite');
      const store = transaction.objectStore(STORE_ANNOTATIONS);
      const request = store.put(book);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Load book annotations from IndexedDB
   */
  async loadBook(bookId: string): Promise<AnnotationBook | null> {
    if (!this.db) {
      await this.initDB();
    }

    if (!this.db) return null;

    // Check cache first
    if (this.books.has(bookId)) {
      return this.books.get(bookId)!;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_ANNOTATIONS], 'readonly');
      const store = transaction.objectStore(STORE_ANNOTATIONS);
      const request = store.get(bookId);

      request.onsuccess = () => {
        const book = request.result as AnnotationBook | undefined;
        if (book) {
          this.books.set(bookId, book);
        }
        resolve(book || null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Load all books from IndexedDB
   */
  async loadAllBooks(): Promise<AnnotationBook[]> {
    if (!this.db) {
      await this.initDB();
    }

    if (!this.db) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_ANNOTATIONS], 'readonly');
      const store = transaction.objectStore(STORE_ANNOTATIONS);
      const request = store.getAll();

      request.onsuccess = () => {
        const books = request.result as AnnotationBook[];
        books.forEach((book) => this.books.set(book.bookId, book));
        resolve(books);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete book annotations from IndexedDB
   */
  async deleteBook(bookId: string): Promise<void> {
    if (!this.db) return;

    this.books.delete(bookId);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_ANNOTATIONS], 'readwrite');
      const store = transaction.objectStore(STORE_ANNOTATIONS);
      const request = store.delete(bookId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ============ STATE MANAGEMENT ============

  /**
   * Get current state
   */
  getState(): AnnotationState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: AnnotationState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach((listener) => listener(state));
  }

  /**
   * Update history state flags
   */
  private updateHistoryState(): void {
    this.state.canUndo = this.history.undoStack.length > 0;
    this.state.canRedo = this.history.redoStack.length > 0;
    this.notifyListeners();
  }

  // ============ BOOK & PAGE MANAGEMENT ============

  /**
   * Set current book
   */
  async setCurrentBook(bookId: string, title?: string): Promise<void> {
    this.state.currentBookId = bookId;

    // Load or create book
    let book = await this.loadBook(bookId);
    if (!book) {
      book = this.createBook(bookId, title);
    }

    // Clear history when switching books
    this.history.undoStack = [];
    this.history.redoStack = [];
    this.updateHistoryState();
  }

  /**
   * Create a new book annotation container
   */
  private createBook(bookId: string, title?: string): AnnotationBook {
    const now = Date.now();
    const book: AnnotationBook = {
      bookId,
      title,
      pages: [],
      settings: { ...DEFAULT_ANNOTATION_SETTINGS },
      totalAnnotations: 0,
      lastModified: now,
      createdAt: now,
    };
    this.books.set(bookId, book);
    this.saveBook(bookId);
    return book;
  }

  /**
   * Set current page
   */
  setCurrentPage(pageId: string, pageNumber: number): void {
    this.state.currentPageId = pageId;

    // Ensure page exists
    if (this.state.currentBookId) {
      const book = this.books.get(this.state.currentBookId);
      if (book) {
        const existingPage = book.pages.find((p) => p.pageId === pageId);
        if (!existingPage) {
          const newPage: PageAnnotations = {
            pageId,
            bookId: this.state.currentBookId,
            pageNumber,
            elements: [],
            recognitions: [],
            lastModified: Date.now(),
            version: 0,
          };
          book.pages.push(newPage);
          this.saveBook(this.state.currentBookId);
        }
      }
    }

    this.notifyListeners();
  }

  /**
   * Get current page annotations
   */
  getCurrentPage(): PageAnnotations | null {
    if (!this.state.currentBookId || !this.state.currentPageId) return null;

    const book = this.books.get(this.state.currentBookId);
    if (!book) return null;

    return book.pages.find((p) => p.pageId === this.state.currentPageId) || null;
  }

  // ============ TOOL & SETTINGS ============

  /**
   * Set active tool
   */
  setTool(tool: AnnotationTool): void {
    this.state.activeTool = tool;
    this.state.selectedElements = []; // Clear selection when changing tools
    this.notifyListeners();
  }

  /**
   * Set pen color
   */
  setPenColor(color: PenColor): void {
    this.state.penColor = color;
    this.notifyListeners();
  }

  /**
   * Set pen thickness
   */
  setPenThickness(thickness: PenThickness): void {
    this.state.penThickness = thickness;
    this.notifyListeners();
  }

  /**
   * Set pen opacity
   */
  setPenOpacity(opacity: PenOpacity): void {
    this.state.penOpacity = opacity;
    this.notifyListeners();
  }

  /**
   * Set writing mode
   */
  setWritingMode(mode: WritingMode): void {
    this.state.writingMode = mode;
    this.notifyListeners();
  }

  /**
   * Set landscape mode
   */
  setLandscapeMode(isLandscape: boolean): void {
    this.state.isLandscape = isLandscape;
    this.notifyListeners();
  }

  // ============ DRAWING OPERATIONS ============

  /**
   * Generate unique ID for elements
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Calculate bounding box from points
   */
  private calculateBoundingBox(points: Point[]): BoundingBox {
    if (points.length === 0) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  /**
   * Start drawing stroke
   */
  startStroke(point: Point): void {
    if (this.state.writingMode === 'locked') return;

    this.state.isDrawing = true;
    this.currentStrokes = [{ ...point, timestamp: Date.now() }];
    this.notifyListeners();
  }

  /**
   * Continue drawing stroke
   */
  continueStroke(point: Point): void {
    if (!this.state.isDrawing) return;

    this.currentStrokes.push({ ...point, timestamp: Date.now() });
  }

  /**
   * Get current stroke points (for rendering preview)
   */
  getCurrentStrokePoints(): Point[] {
    return [...this.currentStrokes];
  }

  /**
   * End drawing stroke and save
   */
  endStroke(): Stroke | null {
    if (!this.state.isDrawing || this.currentStrokes.length < 2) {
      this.state.isDrawing = false;
      this.currentStrokes = [];
      this.notifyListeners();
      return null;
    }

    const page = this.getCurrentPage();
    if (!page) {
      this.state.isDrawing = false;
      this.currentStrokes = [];
      return null;
    }

    const stroke: Stroke = {
      id: this.generateId('stroke'),
      type: 'stroke',
      points: [...this.currentStrokes],
      style: {
        color: this.getPenColorHex(),
        thickness: this.getPenThicknessValue(),
        opacity: this.state.penOpacity,
        tool: this.state.activeTool as 'pen' | 'highlighter' | 'underline',
      },
      boundingBox: this.calculateBoundingBox(this.currentStrokes),
      createdAt: Date.now(),
    };

    // Add to page
    page.elements.push(stroke);
    page.lastModified = Date.now();
    page.version++;

    // Add to history
    this.addToHistory({ type: 'add', element: stroke });

    // Update book stats
    const book = this.books.get(this.state.currentBookId!);
    if (book) {
      book.totalAnnotations++;
      book.lastModified = Date.now();
      this.saveBook(this.state.currentBookId!);
    }

    // Reset
    this.state.isDrawing = false;
    this.currentStrokes = [];
    this.notifyListeners();

    return stroke;
  }

  /**
   * Get hex color for current pen color
   */
  private getPenColorHex(): string {
    const colors: Record<PenColor, string> = {
      black: '#1a1a1a',
      blue: '#2563eb',
      red: '#dc2626',
      green: '#16a34a',
      purple: '#7c3aed',
      brown: '#78350f',
      orange: '#ea580c',
    };
    return colors[this.state.penColor];
  }

  /**
   * Get thickness value
   */
  private getPenThicknessValue(): number {
    const thickness: Record<PenThickness, number> = {
      thin: 2,
      medium: 4,
      thick: 8,
    };
    return thickness[this.state.penThickness];
  }

  /**
   * Add shape (circle or rectangle)
   */
  addShape(startPoint: Point, endPoint: Point): Shape | null {
    const page = this.getCurrentPage();
    if (!page) return null;

    const shape: Shape = {
      id: this.generateId('shape'),
      type: this.state.activeTool as 'circle' | 'rectangle',
      startPoint,
      endPoint,
      style: {
        color: this.getPenColorHex(),
        thickness: this.getPenThicknessValue(),
        opacity: this.state.penOpacity,
        fill: false,
      },
      boundingBox: {
        x: Math.min(startPoint.x, endPoint.x),
        y: Math.min(startPoint.y, endPoint.y),
        width: Math.abs(endPoint.x - startPoint.x),
        height: Math.abs(endPoint.y - startPoint.y),
      },
      createdAt: Date.now(),
    };

    page.elements.push(shape);
    page.lastModified = Date.now();
    page.version++;

    this.addToHistory({ type: 'add', element: shape });

    const book = this.books.get(this.state.currentBookId!);
    if (book) {
      book.totalAnnotations++;
      book.lastModified = Date.now();
      this.saveBook(this.state.currentBookId!);
    }

    this.notifyListeners();
    return shape;
  }

  /**
   * Add text box
   */
  addTextBox(position: Point, text: string): TextBoxAnnotation | null {
    const page = this.getCurrentPage();
    if (!page) return null;

    const textBox: TextBoxAnnotation = {
      id: this.generateId('text'),
      type: 'textbox',
      position,
      width: 200,
      height: 100,
      text,
      style: {
        fontFamily: 'inherit',
        fontSize: 14,
        color: this.getPenColorHex(),
      },
      boundingBox: {
        x: position.x,
        y: position.y,
        width: 200,
        height: 100,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    page.elements.push(textBox);
    page.lastModified = Date.now();
    page.version++;

    this.addToHistory({ type: 'add', element: textBox });

    const book = this.books.get(this.state.currentBookId!);
    if (book) {
      book.totalAnnotations++;
      book.lastModified = Date.now();
      this.saveBook(this.state.currentBookId!);
    }

    this.notifyListeners();
    return textBox;
  }

  /**
   * Delete element by ID
   */
  deleteElement(elementId: string): boolean {
    const page = this.getCurrentPage();
    if (!page) return false;

    const index = page.elements.findIndex((e) => e.id === elementId);
    if (index === -1) return false;

    const element = page.elements[index];
    page.elements.splice(index, 1);
    page.lastModified = Date.now();
    page.version++;

    this.addToHistory({ type: 'remove', element });

    const book = this.books.get(this.state.currentBookId!);
    if (book) {
      book.totalAnnotations--;
      book.lastModified = Date.now();
      this.saveBook(this.state.currentBookId!);
    }

    // Remove from selection
    this.state.selectedElements = this.state.selectedElements.filter(
      (id) => id !== elementId
    );
    this.notifyListeners();

    return true;
  }

  /**
   * Erase elements at point (for eraser tool)
   */
  eraseAtPoint(point: Point, radius: number = 10): string[] {
    const page = this.getCurrentPage();
    if (!page) return [];

    const erasedIds: string[] = [];

    // Find elements that intersect with the eraser
    for (const element of page.elements) {
      if (this.isPointInBoundingBox(point, element.boundingBox, radius)) {
        erasedIds.push(element.id);
      }
    }

    // Delete erased elements
    for (const id of erasedIds) {
      this.deleteElement(id);
    }

    return erasedIds;
  }

  /**
   * Check if point is within bounding box (with tolerance)
   */
  private isPointInBoundingBox(
    point: Point,
    box: BoundingBox,
    tolerance: number = 0
  ): boolean {
    return (
      point.x >= box.x - tolerance &&
      point.x <= box.x + box.width + tolerance &&
      point.y >= box.y - tolerance &&
      point.y <= box.y + box.height + tolerance
    );
  }

  // ============ SELECTION ============

  /**
   * Select element
   */
  selectElement(elementId: string): void {
    if (!this.state.selectedElements.includes(elementId)) {
      this.state.selectedElements.push(elementId);
      this.notifyListeners();
    }
  }

  /**
   * Deselect element
   */
  deselectElement(elementId: string): void {
    this.state.selectedElements = this.state.selectedElements.filter(
      (id) => id !== elementId
    );
    this.notifyListeners();
  }

  /**
   * Clear selection
   */
  clearSelection(): void {
    this.state.selectedElements = [];
    this.notifyListeners();
  }

  /**
   * Delete selected elements
   */
  deleteSelected(): number {
    const deleted = this.state.selectedElements.length;

    for (const id of [...this.state.selectedElements]) {
      this.deleteElement(id);
    }

    return deleted;
  }

  // ============ UNDO/REDO ============

  /**
   * Add action to history
   */
  private addToHistory(action: HistoryAction): void {
    this.history.undoStack.push(action);
    this.history.redoStack = []; // Clear redo stack on new action

    // Limit stack size
    if (this.history.undoStack.length > this.history.maxStackSize) {
      this.history.undoStack.shift();
    }

    this.updateHistoryState();
  }

  /**
   * Undo last action
   */
  undo(): boolean {
    const action = this.history.undoStack.pop();
    if (!action) return false;

    const page = this.getCurrentPage();
    if (!page) return false;

    this.applyHistoryAction(action, page, true);
    this.history.redoStack.push(action);

    this.saveBook(this.state.currentBookId!);
    this.updateHistoryState();
    return true;
  }

  /**
   * Redo last undone action
   */
  redo(): boolean {
    const action = this.history.redoStack.pop();
    if (!action) return false;

    const page = this.getCurrentPage();
    if (!page) return false;

    this.applyHistoryAction(action, page, false);
    this.history.undoStack.push(action);

    this.saveBook(this.state.currentBookId!);
    this.updateHistoryState();
    return true;
  }

  /**
   * Apply history action (for undo/redo)
   */
  private applyHistoryAction(
    action: HistoryAction,
    page: PageAnnotations,
    isUndo: boolean
  ): void {
    switch (action.type) {
      case 'add':
        if (isUndo) {
          // Undo add = remove
          const index = page.elements.findIndex((e) => e.id === action.element.id);
          if (index !== -1) {
            page.elements.splice(index, 1);
          }
        } else {
          // Redo add = add back
          page.elements.push(action.element);
        }
        break;

      case 'remove':
        if (isUndo) {
          // Undo remove = add back
          page.elements.push(action.element);
        } else {
          // Redo remove = remove
          const index = page.elements.findIndex((e) => e.id === action.element.id);
          if (index !== -1) {
            page.elements.splice(index, 1);
          }
        }
        break;

      case 'modify':
        const elemIndex = page.elements.findIndex(
          (e) => e.id === (isUndo ? action.after.id : action.before.id)
        );
        if (elemIndex !== -1) {
          page.elements[elemIndex] = isUndo ? action.before : action.after;
        }
        break;

      case 'batch':
        // Apply each action in the batch
        for (const subAction of isUndo
          ? [...action.actions].reverse()
          : action.actions) {
          this.applyHistoryAction(subAction, page, isUndo);
        }
        break;
    }

    page.lastModified = Date.now();
    page.version++;
  }

  /**
   * Clear history
   */
  clearHistory(): void {
    this.history.undoStack = [];
    this.history.redoStack = [];
    this.updateHistoryState();
  }

  // ============ HANDWRITING RECOGNITION ============

  /**
   * Add recognition result
   */
  addRecognitionResult(result: HandwritingRecognitionResult): void {
    const page = this.getCurrentPage();
    if (!page) return;

    page.recognitions.push(result);
    page.lastModified = Date.now();

    this.saveBook(this.state.currentBookId!);
    this.notifyListeners();
  }

  /**
   * Get recognitions for current page
   */
  getRecognitions(): HandwritingRecognitionResult[] {
    const page = this.getCurrentPage();
    return page?.recognitions || [];
  }

  /**
   * Update recognition result
   */
  updateRecognition(
    recognitionId: string,
    text: string
  ): HandwritingRecognitionResult | null {
    const page = this.getCurrentPage();
    if (!page) return null;

    const recognition = page.recognitions.find((r) => r.id === recognitionId);
    if (!recognition) return null;

    recognition.recognizedText = text;
    page.lastModified = Date.now();

    this.saveBook(this.state.currentBookId!);
    this.notifyListeners();

    return recognition;
  }

  // ============ EXPORT ============

  /**
   * Get all annotations for a book
   */
  getBookAnnotations(bookId: string): AnnotationBook | null {
    return this.books.get(bookId) || null;
  }

  /**
   * Export book annotations as JSON
   */
  exportBookAsJSON(bookId: string): string | null {
    const book = this.books.get(bookId);
    if (!book) return null;
    return JSON.stringify(book, null, 2);
  }

  /**
   * Import book annotations from JSON
   */
  async importBookFromJSON(json: string): Promise<boolean> {
    try {
      const book = JSON.parse(json) as AnnotationBook;
      if (!book.bookId) return false;

      this.books.set(book.bookId, book);
      await this.saveBook(book.bookId);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get all converted text (from handwriting recognition)
   */
  getAllConvertedText(bookId: string): string {
    const book = this.books.get(bookId);
    if (!book) return '';

    const texts: string[] = [];
    for (const page of book.pages) {
      for (const recognition of page.recognitions) {
        if (recognition.recognizedText) {
          texts.push(`[Page ${page.pageNumber}] ${recognition.recognizedText}`);
        }
      }
    }

    return texts.join('\n\n');
  }

  /**
   * Search across all converted text
   */
  searchConvertedText(
    query: string,
    bookId?: string
  ): Array<{ bookId: string; pageId: string; text: string; recognition: HandwritingRecognitionResult }> {
    const results: Array<{
      bookId: string;
      pageId: string;
      text: string;
      recognition: HandwritingRecognitionResult;
    }> = [];

    const lowerQuery = query.toLowerCase();
    const booksToSearch = bookId
      ? [this.books.get(bookId)].filter(Boolean)
      : Array.from(this.books.values());

    for (const book of booksToSearch) {
      if (!book) continue;

      for (const page of book.pages) {
        for (const recognition of page.recognitions) {
          if (recognition.recognizedText.toLowerCase().includes(lowerQuery)) {
            results.push({
              bookId: book.bookId,
              pageId: page.pageId,
              text: recognition.recognizedText,
              recognition,
            });
          }
        }
      }
    }

    return results;
  }

  // ============ CLEAR PAGE ============

  /**
   * Clear all annotations on current page
   */
  clearPage(): number {
    const page = this.getCurrentPage();
    if (!page) return 0;

    const count = page.elements.length;
    if (count === 0) return 0;

    // Add batch to history
    const actions: HistoryAction[] = page.elements.map((element) => ({
      type: 'remove' as const,
      element,
    }));
    this.addToHistory({ type: 'batch', actions });

    // Clear elements
    page.elements = [];
    page.lastModified = Date.now();
    page.version++;

    // Update book stats
    const book = this.books.get(this.state.currentBookId!);
    if (book) {
      book.totalAnnotations -= count;
      book.lastModified = Date.now();
      this.saveBook(this.state.currentBookId!);
    }

    this.notifyListeners();
    return count;
  }

  /**
   * Clear all annotations in book
   */
  async clearBook(bookId: string): Promise<number> {
    const book = this.books.get(bookId);
    if (!book) return 0;

    const totalCount = book.totalAnnotations;

    // Clear all pages
    for (const page of book.pages) {
      page.elements = [];
      page.recognitions = [];
      page.lastModified = Date.now();
      page.version++;
    }

    book.totalAnnotations = 0;
    book.lastModified = Date.now();

    await this.saveBook(bookId);

    // Clear history since we can't undo this
    this.clearHistory();
    this.notifyListeners();

    return totalCount;
  }

  // ============ CLOUD SYNC SUPPORT (Phase 10) ============

  /**
   * Persist book to IndexedDB
   * Public method for cloud sync service to use
   */
  async persistBook(bookId: string): Promise<void> {
    return this.saveBook(bookId);
  }

  /**
   * Get all books (for sync)
   */
  getAllBooks(): Map<string, AnnotationBook> {
    return this.books;
  }

  /**
   * Replace a book's data (for downloading from cloud)
   */
  replaceBook(bookId: string, book: AnnotationBook): void {
    this.books.set(bookId, book);
    this.saveBook(bookId);
    this.notifyListeners();
  }
}

// Singleton instance
let annotationManager: AnnotationManager | null = null;

export function getAnnotationManager(): AnnotationManager {
  if (!annotationManager) {
    annotationManager = new AnnotationManager();
  }
  return annotationManager;
}
