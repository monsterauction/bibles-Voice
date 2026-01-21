/**
 * useJournaling - React hook for notes, highlights, and bookmarks
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getJournalManager,
  JournalManager,
  TextHighlight,
  Bookmark,
  Note,
  JournalState,
  HighlightColor,
} from './journaling';

export interface UseJournalingOptions {
  bookId: string;
  chapterId?: string;
  autoLoad?: boolean;
}

export interface UseJournalingReturn {
  // State
  isLoaded: boolean;
  highlights: TextHighlight[];
  bookmarks: Bookmark[];
  notes: Note[];
  highlightCount: number;
  bookmarkCount: number;
  noteCount: number;

  // Highlight actions
  addHighlight: (
    text: string,
    startOffset: number,
    endOffset: number,
    color?: HighlightColor,
    options?: { note?: string; tags?: string[] }
  ) => TextHighlight;
  updateHighlight: (
    highlightId: string,
    updates: Partial<Pick<TextHighlight, 'color' | 'note' | 'tags'>>
  ) => void;
  removeHighlight: (highlightId: string) => void;
  getHighlightsByColor: (color: HighlightColor) => TextHighlight[];

  // Bookmark actions
  addBookmark: (
    position: number,
    title: string,
    options?: { note?: string; icon?: string; positionType?: 'character' | 'percentage' }
  ) => Bookmark;
  updateBookmark: (
    bookmarkId: string,
    updates: Partial<Pick<Bookmark, 'title' | 'note' | 'icon'>>
  ) => void;
  removeBookmark: (bookmarkId: string) => void;

  // Note actions
  addNote: (
    content: string,
    type: Note['type'],
    options?: { tags?: string[]; linkedHighlights?: string[] }
  ) => Note;
  updateNote: (
    noteId: string,
    updates: Partial<Pick<Note, 'content' | 'type' | 'tags' | 'linkedHighlights'>>
  ) => void;
  removeNote: (noteId: string) => void;
  getNotesByType: (type: Note['type']) => Note[];

  // Utility
  refresh: () => void;
  setCurrentBook: (bookId: string) => void;
}

export function useJournaling(options: UseJournalingOptions): UseJournalingReturn {
  const { bookId, chapterId, autoLoad = true } = options;

  const managerRef = useRef<JournalManager | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [state, setState] = useState<JournalState>({
    isLoaded: false,
    currentBookId: null,
    highlightCount: 0,
    bookmarkCount: 0,
    noteCount: 0,
  });

  // Refresh data from manager
  const refreshData = useCallback(() => {
    if (!managerRef.current) return;

    setHighlights(managerRef.current.getHighlights(bookId, chapterId));
    setBookmarks(managerRef.current.getBookmarks(bookId));
    setNotes(managerRef.current.getNotes(bookId, chapterId));
    setIsLoaded(true);
  }, [bookId, chapterId]);

  // Initialize manager
  useEffect(() => {
    managerRef.current = getJournalManager();

    // Set current book
    managerRef.current.setCurrentBook(bookId);

    // Subscribe to state changes
    const unsubscribe = managerRef.current.subscribe((newState) => {
      setState(newState);
      // Refresh data when state changes
      refreshData();
    });

    // Load data if autoLoad
    if (autoLoad) {
      refreshData();
    }

    return () => {
      unsubscribe();
    };
  }, [bookId, autoLoad, refreshData]);

  // Update when chapterId changes
  useEffect(() => {
    if (isLoaded) {
      refreshData();
    }
  }, [chapterId, isLoaded, refreshData]);

  // --- Highlight actions ---

  const addHighlight = useCallback((
    text: string,
    startOffset: number,
    endOffset: number,
    color: HighlightColor = 'yellow',
    options?: { note?: string; tags?: string[] }
  ): TextHighlight => {
    if (!managerRef.current) throw new Error('Manager not initialized');
    const highlight = managerRef.current.addHighlight(
      bookId,
      text,
      startOffset,
      endOffset,
      color,
      { ...options, chapterId }
    );
    refreshData();
    return highlight;
  }, [bookId, chapterId, refreshData]);

  const updateHighlight = useCallback((
    highlightId: string,
    updates: Partial<Pick<TextHighlight, 'color' | 'note' | 'tags'>>
  ) => {
    managerRef.current?.updateHighlight(bookId, highlightId, updates);
    refreshData();
  }, [bookId, refreshData]);

  const removeHighlight = useCallback((highlightId: string) => {
    managerRef.current?.removeHighlight(bookId, highlightId);
    refreshData();
  }, [bookId, refreshData]);

  const getHighlightsByColor = useCallback((color: HighlightColor): TextHighlight[] => {
    return highlights.filter(h => h.color === color);
  }, [highlights]);

  // --- Bookmark actions ---

  const addBookmark = useCallback((
    position: number,
    title: string,
    options?: { note?: string; icon?: string; positionType?: 'character' | 'percentage' }
  ): Bookmark => {
    if (!managerRef.current) throw new Error('Manager not initialized');
    const bookmark = managerRef.current.addBookmark(
      bookId,
      position,
      title,
      { ...options, chapterId }
    );
    refreshData();
    return bookmark;
  }, [bookId, chapterId, refreshData]);

  const updateBookmark = useCallback((
    bookmarkId: string,
    updates: Partial<Pick<Bookmark, 'title' | 'note' | 'icon'>>
  ) => {
    managerRef.current?.updateBookmark(bookId, bookmarkId, updates);
    refreshData();
  }, [bookId, refreshData]);

  const removeBookmark = useCallback((bookmarkId: string) => {
    managerRef.current?.removeBookmark(bookId, bookmarkId);
    refreshData();
  }, [bookId, refreshData]);

  // --- Note actions ---

  const addNote = useCallback((
    content: string,
    type: Note['type'],
    options?: { tags?: string[]; linkedHighlights?: string[] }
  ): Note => {
    if (!managerRef.current) throw new Error('Manager not initialized');
    const note = managerRef.current.addNote(
      bookId,
      content,
      type,
      { ...options, chapterId }
    );
    refreshData();
    return note;
  }, [bookId, chapterId, refreshData]);

  const updateNote = useCallback((
    noteId: string,
    updates: Partial<Pick<Note, 'content' | 'type' | 'tags' | 'linkedHighlights'>>
  ) => {
    managerRef.current?.updateNote(bookId, noteId, updates);
    refreshData();
  }, [bookId, refreshData]);

  const removeNote = useCallback((noteId: string) => {
    managerRef.current?.removeNote(bookId, noteId);
    refreshData();
  }, [bookId, refreshData]);

  const getNotesByType = useCallback((type: Note['type']): Note[] => {
    return notes.filter(n => n.type === type);
  }, [notes]);

  // --- Utility ---

  const refresh = useCallback(() => {
    refreshData();
  }, [refreshData]);

  const setCurrentBook = useCallback((newBookId: string) => {
    managerRef.current?.setCurrentBook(newBookId);
  }, []);

  return {
    // State
    isLoaded,
    highlights,
    bookmarks,
    notes,
    highlightCount: state.highlightCount,
    bookmarkCount: state.bookmarkCount,
    noteCount: state.noteCount,

    // Highlight actions
    addHighlight,
    updateHighlight,
    removeHighlight,
    getHighlightsByColor,

    // Bookmark actions
    addBookmark,
    updateBookmark,
    removeBookmark,

    // Note actions
    addNote,
    updateNote,
    removeNote,
    getNotesByType,

    // Utility
    refresh,
    setCurrentBook,
  };
}
