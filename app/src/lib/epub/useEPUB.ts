/**
 * React hook for EPUB parsing
 */

import { useState, useCallback } from 'react';
import {
  parseEPUB,
  epubToLibraryBook,
  EPUBBook,
  EPUBProgress,
  EPUBOptions,
} from './index';

export interface UseEPUBState {
  isLoading: boolean;
  progress: EPUBProgress | null;
  book: EPUBBook | null;
  error: string | null;
}

export interface UseEPUBActions {
  parse: (file: File, options?: EPUBOptions) => Promise<EPUBBook | null>;
  toLibraryBook: (epub: EPUBBook, id?: string) => ReturnType<typeof epubToLibraryBook>;
  reset: () => void;
}

export function useEPUB(): [UseEPUBState, UseEPUBActions] {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<EPUBProgress | null>(null);
  const [book, setBook] = useState<EPUBBook | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parse = useCallback(async (
    file: File,
    options: EPUBOptions = {}
  ): Promise<EPUBBook | null> => {
    setIsLoading(true);
    setError(null);
    setProgress({ status: 'Starting...', progress: 0 });

    try {
      const epubBook = await parseEPUB(file, {
        ...options,
        onProgress: (p) => {
          setProgress(p);
          options.onProgress?.(p);
        },
      });

      setBook(epubBook);
      return epubBook;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to parse EPUB';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toLibraryBook = useCallback((epub: EPUBBook, id?: string) => {
    return epubToLibraryBook(epub, id);
  }, []);

  const reset = useCallback(() => {
    setIsLoading(false);
    setProgress(null);
    setBook(null);
    setError(null);
  }, []);

  return [
    { isLoading, progress, book, error },
    { parse, toLibraryBook, reset },
  ];
}

export default useEPUB;
