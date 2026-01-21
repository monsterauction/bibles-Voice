/**
 * React hook for PDF parsing
 */

import { useState, useCallback } from 'react';
import {
  parsePDF,
  pdfToLibraryBook,
  PDFBook,
  PDFProgress,
  PDFOptions,
} from './index';

export interface UsePDFState {
  isLoading: boolean;
  progress: PDFProgress | null;
  book: PDFBook | null;
  error: string | null;
}

export interface UsePDFActions {
  parse: (file: File, options?: PDFOptions) => Promise<PDFBook | null>;
  toLibraryBook: (pdf: PDFBook, id?: string) => ReturnType<typeof pdfToLibraryBook>;
  reset: () => void;
}

export function usePDF(): [UsePDFState, UsePDFActions] {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<PDFProgress | null>(null);
  const [book, setBook] = useState<PDFBook | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parse = useCallback(async (
    file: File,
    options: PDFOptions = {}
  ): Promise<PDFBook | null> => {
    setIsLoading(true);
    setError(null);
    setProgress({ status: 'Starting...', progress: 0 });

    try {
      const pdfBook = await parsePDF(file, {
        ...options,
        onProgress: (p) => {
          setProgress(p);
          options.onProgress?.(p);
        },
      });

      setBook(pdfBook);
      return pdfBook;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to parse PDF';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toLibraryBook = useCallback((pdf: PDFBook, id?: string) => {
    return pdfToLibraryBook(pdf, id);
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

export default usePDF;
