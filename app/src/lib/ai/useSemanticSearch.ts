/**
 * useSemanticSearch React Hook
 * Easy integration of semantic search in components
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  SemanticSearch,
  getSemanticSearch,
  type TextChunk,
  type SearchResult,
  type SemanticSearchState,
} from './semantic-search';

// Hook options
export interface UseSemanticSearchOptions {
  autoInitialize?: boolean;
  onProgress?: (indexed: number, total: number) => void;
  onError?: (error: Error) => void;
}

// Hook return type
export interface UseSemanticSearchReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  isIndexing: boolean;
  indexedCount: number;
  error: Error | null;

  // Actions
  initialize: () => Promise<void>;
  search: (query: string, topK?: number) => Promise<SearchResult[]>;
  indexChunks: (chunks: TextChunk[]) => Promise<void>;
  indexText: (text: string, bookId?: string, chapterId?: string) => Promise<void>;
  indexBibleText: (text: string, bookId?: string, chapterId?: string) => Promise<void>;
  addChunk: (chunk: TextChunk) => Promise<void>;
  removeChunk: (id: string) => Promise<boolean>;
  findSimilar: (chunkId: string, topK?: number) => Promise<SearchResult[]>;
  clearIndex: () => Promise<void>;
  exportIndex: () => { chunks: any[] };
  importIndex: (data: { chunks: any[] }) => void;
}

/**
 * useSemanticSearch - React hook for semantic search
 */
export function useSemanticSearch(
  options: UseSemanticSearchOptions = {}
): UseSemanticSearchReturn {
  const { autoInitialize = true, onProgress, onError } = options;

  // Search ref
  const searchRef = useRef<SemanticSearch | null>(null);

  // State
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isIndexing, setIsIndexing] = useState(false);
  const [indexedCount, setIndexedCount] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  // Initialize
  useEffect(() => {
    searchRef.current = getSemanticSearch();

    // Subscribe to state changes
    const unsubscribe = searchRef.current.subscribe((state: SemanticSearchState) => {
      setIsInitialized(state.isInitialized);
      setIsIndexing(state.isIndexing);
      setIndexedCount(state.indexedChunks);
    });

    // Auto-initialize if enabled
    if (autoInitialize) {
      initialize();
    }

    return () => {
      unsubscribe();
    };
  }, []);

  // Initialize
  const initialize = useCallback(async () => {
    if (!searchRef.current || isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      await searchRef.current.initialize();
      setIsInitialized(true);
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized, onError]);

  // Search
  const search = useCallback(async (query: string, topK: number = 10): Promise<SearchResult[]> => {
    if (!searchRef.current) return [];

    try {
      return await searchRef.current.search(query, topK);
    } catch (err) {
      setError(err as Error);
      return [];
    }
  }, []);

  // Index chunks
  const indexChunks = useCallback(async (chunks: TextChunk[]) => {
    if (!searchRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      await searchRef.current.indexChunks(chunks, (indexed, total) => {
        onProgress?.(indexed, total);
      });
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [onProgress, onError]);

  // Index text (auto-chunk)
  const indexText = useCallback(async (
    text: string,
    bookId?: string,
    chapterId?: string
  ) => {
    const chunks = SemanticSearch.chunkText(text, { bookId, chapterId });
    await indexChunks(chunks);
  }, [indexChunks]);

  // Index Bible text
  const indexBibleText = useCallback(async (
    text: string,
    bookId?: string,
    chapterId?: string
  ) => {
    const chunks = SemanticSearch.chunkBibleText(text, { bookId, chapterId });
    await indexChunks(chunks);
  }, [indexChunks]);

  // Add chunk
  const addChunk = useCallback(async (chunk: TextChunk) => {
    if (!searchRef.current) return;

    try {
      await searchRef.current.addChunk(chunk);
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  // Remove chunk
  const removeChunk = useCallback(async (id: string): Promise<boolean> => {
    if (!searchRef.current) return false;
    return searchRef.current.removeChunk(id);
  }, []);

  // Find similar
  const findSimilar = useCallback(async (
    chunkId: string,
    topK: number = 5
  ): Promise<SearchResult[]> => {
    if (!searchRef.current) return [];

    try {
      return await searchRef.current.findSimilar(chunkId, topK);
    } catch (err) {
      setError(err as Error);
      return [];
    }
  }, []);

  // Clear index
  const clearIndex = useCallback(async () => {
    await searchRef.current?.clearIndex();
  }, []);

  // Export index
  const exportIndex = useCallback(() => {
    return searchRef.current?.exportIndex() || { chunks: [] };
  }, []);

  // Import index
  const importIndex = useCallback((data: { chunks: any[] }) => {
    searchRef.current?.importIndex(data);
  }, []);

  return {
    // State
    isInitialized,
    isLoading,
    isIndexing,
    indexedCount,
    error,

    // Actions
    initialize,
    search,
    indexChunks,
    indexText,
    indexBibleText,
    addChunk,
    removeChunk,
    findSimilar,
    clearIndex,
    exportIndex,
    importIndex,
  };
}
