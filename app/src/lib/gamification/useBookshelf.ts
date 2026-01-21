/**
 * useBookshelf - React hook for visual bookshelf display
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getBookshelfManager,
  BookshelfManager,
  BookshelfState,
  BookshelfConfig,
  BookSpine,
  Shelf,
  SpineColor,
  SpineTexture,
} from './bookshelf';

export interface UseBookshelfOptions {
  autoLoad?: boolean;
  onBookAdded?: (spine: BookSpine) => void;
  onBookCompleted?: (spine: BookSpine) => void;
}

export interface UseBookshelfReturn {
  // State
  isLoaded: boolean;
  totalBooks: number;
  completedBooks: number;
  currentlyReading: number;
  shelfCount: number;

  // Config
  config: BookshelfConfig;
  updateConfig: (updates: Partial<BookshelfConfig>) => void;

  // Books
  addBook: (book: {
    bookId: string;
    title: string;
    author?: string;
    totalPages?: number;
    totalChapters?: number;
    category?: string;
    color?: SpineColor;
    texture?: SpineTexture;
  }) => BookSpine;
  updateBook: (
    spineId: string,
    updates: Partial<
      Pick<BookSpine, 'progress' | 'isComplete' | 'color' | 'texture' | 'isFavorite' | 'customLabel'>
    >
  ) => void;
  removeBook: (spineId: string) => void;
  getBook: (spineId: string) => BookSpine | null;
  getBookByBookId: (bookId: string) => BookSpine | null;
  allBooks: BookSpine[];
  filteredBooks: BookSpine[];

  // Shelves
  addShelf: (name: string, icon?: string) => Shelf;
  updateShelf: (shelfId: string, updates: Partial<Pick<Shelf, 'name' | 'icon' | 'position'>>) => void;
  removeShelf: (shelfId: string) => void;
  getShelf: (shelfId: string) => Shelf | null;
  getAllShelves: () => Shelf[];
  getBooksOnShelf: (shelfId: string) => BookSpine[];
  moveToShelf: (spineId: string, shelfName: string) => void;
  reorderBooksOnShelf: (shelfId: string, bookIds: string[]) => void;
  shelves: Shelf[];

  // Styling
  getSpineStyle: (spine: BookSpine) => React.CSSProperties;
  getProgressOverlayStyle: (spine: BookSpine) => React.CSSProperties;

  // Stats
  stats: {
    totalBooks: number;
    completedBooks: number;
    currentlyReading: number;
    averageProgress: number;
    favoriteCount: number;
    totalPagesRead: number;
  };

  // Data management
  exportData: () => string;
  importData: (jsonData: string) => void;
  clearAllData: () => void;
}

export function useBookshelf(options: UseBookshelfOptions = {}): UseBookshelfReturn {
  const { autoLoad = true, onBookAdded, onBookCompleted } = options;

  const managerRef = useRef<BookshelfManager | null>(null);
  const [state, setState] = useState<BookshelfState>({
    isLoaded: false,
    totalBooks: 0,
    completedBooks: 0,
    currentlyReading: 0,
    shelfCount: 0,
  });
  const [config, setConfig] = useState<BookshelfConfig>({
    shelvesPerView: 3,
    booksPerShelf: 12,
    showProgress: true,
    showLabels: true,
    animateOnAdd: true,
    sortBy: 'dateAdded',
    sortDirection: 'desc',
    filterBy: 'all',
  });
  const [allBooks, setAllBooks] = useState<BookSpine[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<BookSpine[]>([]);
  const [shelves, setShelves] = useState<Shelf[]>([]);

  // Initialize manager
  useEffect(() => {
    managerRef.current = getBookshelfManager();

    // Subscribe to state changes
    const unsubscribe = managerRef.current.subscribe((newState) => {
      setState(newState);
      refreshData();
    });

    // Initial load
    if (autoLoad) {
      refreshData();
    }

    return () => {
      unsubscribe();
    };
  }, [autoLoad]);

  const refreshData = useCallback(() => {
    if (!managerRef.current) return;

    setConfig(managerRef.current.getConfig());
    setAllBooks(managerRef.current.getAllBooks());
    setFilteredBooks(managerRef.current.getFilteredBooks());
    setShelves(managerRef.current.getAllShelves());
  }, []);

  // Config
  const updateConfig = useCallback((updates: Partial<BookshelfConfig>) => {
    managerRef.current?.updateConfig(updates);
    refreshData();
  }, [refreshData]);

  // Books
  const addBook = useCallback(
    (book: {
      bookId: string;
      title: string;
      author?: string;
      totalPages?: number;
      totalChapters?: number;
      category?: string;
      color?: SpineColor;
      texture?: SpineTexture;
    }): BookSpine => {
      if (!managerRef.current) throw new Error('Manager not initialized');
      const spine = managerRef.current.addBook(book);
      refreshData();
      onBookAdded?.(spine);
      return spine;
    },
    [refreshData, onBookAdded]
  );

  const updateBook = useCallback(
    (
      spineId: string,
      updates: Partial<
        Pick<BookSpine, 'progress' | 'isComplete' | 'color' | 'texture' | 'isFavorite' | 'customLabel'>
      >
    ) => {
      const previousSpine = managerRef.current?.getBook(spineId);
      managerRef.current?.updateBook(spineId, updates);
      refreshData();

      // Check if book was just completed
      if (updates.isComplete && previousSpine && !previousSpine.isComplete) {
        const updatedSpine = managerRef.current?.getBook(spineId);
        if (updatedSpine) {
          onBookCompleted?.(updatedSpine);
        }
      }
    },
    [refreshData, onBookCompleted]
  );

  const removeBook = useCallback(
    (spineId: string) => {
      managerRef.current?.removeBook(spineId);
      refreshData();
    },
    [refreshData]
  );

  const getBook = useCallback((spineId: string): BookSpine | null => {
    return managerRef.current?.getBook(spineId) || null;
  }, []);

  const getBookByBookId = useCallback((bookId: string): BookSpine | null => {
    return managerRef.current?.getBookByBookId(bookId) || null;
  }, []);

  // Shelves
  const addShelf = useCallback(
    (name: string, icon?: string): Shelf => {
      if (!managerRef.current) throw new Error('Manager not initialized');
      const shelf = managerRef.current.addShelf(name, icon);
      refreshData();
      return shelf;
    },
    [refreshData]
  );

  const updateShelf = useCallback(
    (shelfId: string, updates: Partial<Pick<Shelf, 'name' | 'icon' | 'position'>>) => {
      managerRef.current?.updateShelf(shelfId, updates);
      refreshData();
    },
    [refreshData]
  );

  const removeShelf = useCallback(
    (shelfId: string) => {
      managerRef.current?.removeShelf(shelfId);
      refreshData();
    },
    [refreshData]
  );

  const getShelf = useCallback((shelfId: string): Shelf | null => {
    return managerRef.current?.getShelf(shelfId) || null;
  }, []);

  const getAllShelves = useCallback((): Shelf[] => {
    return managerRef.current?.getAllShelves() || [];
  }, []);

  const getBooksOnShelf = useCallback((shelfId: string): BookSpine[] => {
    return managerRef.current?.getBooksOnShelf(shelfId) || [];
  }, []);

  const moveToShelf = useCallback(
    (spineId: string, shelfName: string) => {
      managerRef.current?.moveToShelf(spineId, shelfName);
      refreshData();
    },
    [refreshData]
  );

  const reorderBooksOnShelf = useCallback(
    (shelfId: string, bookIds: string[]) => {
      managerRef.current?.reorderBooksOnShelf(shelfId, bookIds);
      refreshData();
    },
    [refreshData]
  );

  // Styling
  const getSpineStyle = useCallback((spine: BookSpine): React.CSSProperties => {
    return managerRef.current?.getSpineStyle(spine) || {};
  }, []);

  const getProgressOverlayStyle = useCallback((spine: BookSpine): React.CSSProperties => {
    return managerRef.current?.getProgressOverlayStyle(spine) || {};
  }, []);

  // Stats
  const stats = managerRef.current?.getStats() || {
    totalBooks: 0,
    completedBooks: 0,
    currentlyReading: 0,
    averageProgress: 0,
    favoriteCount: 0,
    totalPagesRead: 0,
  };

  // Data management
  const exportData = useCallback((): string => {
    return managerRef.current?.exportData() || '{}';
  }, []);

  const importData = useCallback(
    (jsonData: string) => {
      managerRef.current?.importData(jsonData);
      refreshData();
    },
    [refreshData]
  );

  const clearAllData = useCallback(() => {
    managerRef.current?.clearAllData();
    refreshData();
  }, [refreshData]);

  return {
    // State
    isLoaded: state.isLoaded,
    totalBooks: state.totalBooks,
    completedBooks: state.completedBooks,
    currentlyReading: state.currentlyReading,
    shelfCount: state.shelfCount,

    // Config
    config,
    updateConfig,

    // Books
    addBook,
    updateBook,
    removeBook,
    getBook,
    getBookByBookId,
    allBooks,
    filteredBooks,

    // Shelves
    addShelf,
    updateShelf,
    removeShelf,
    getShelf,
    getAllShelves,
    getBooksOnShelf,
    moveToShelf,
    reorderBooksOnShelf,
    shelves,

    // Styling
    getSpineStyle,
    getProgressOverlayStyle,

    // Stats
    stats,

    // Data management
    exportData,
    importData,
    clearAllData,
  };
}
