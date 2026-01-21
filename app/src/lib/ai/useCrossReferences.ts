/**
 * useCrossReferences React Hook
 * Easy integration of cross-references in components
 *
 * Created: browneyes09 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  CrossReferenceEngine,
  getCrossReferenceEngine,
  type CrossReference,
  type CrossRefConfig,
} from './cross-references';

// Hook options
export interface UseCrossReferencesOptions {
  autoInitialize?: boolean;
  minSimilarity?: number;
  maxRefsPerChunk?: number;
  includeContrasts?: boolean;
  sameBookAllowed?: boolean;
  onError?: (error: Error) => void;
}

// Hook return type
export interface UseCrossReferencesReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  error: Error | null;
  currentReferences: CrossReference[];

  // Actions
  initialize: () => Promise<void>;
  findReferences: (chunkId: string) => Promise<CrossReference[]>;
  findReferencesForText: (text: string) => Promise<CrossReference[]>;
  buildNetwork: (onProgress?: (current: number, total: number) => void) => Promise<void>;
  clearCache: () => void;
  getReferenceTypeName: (type: CrossReference['referenceType']) => string;
  getReferenceTypeDescription: (type: CrossReference['referenceType']) => string;
}

/**
 * useCrossReferences - React hook for cross-references
 */
export function useCrossReferences(
  options: UseCrossReferencesOptions = {}
): UseCrossReferencesReturn {
  const {
    autoInitialize = true,
    minSimilarity = 0.55,
    maxRefsPerChunk = 5,
    includeContrasts = false,
    sameBookAllowed = true,
    onError,
  } = options;

  // Engine ref
  const engineRef = useRef<CrossReferenceEngine | null>(null);

  // State
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [currentReferences, setCurrentReferences] = useState<CrossReference[]>([]);

  // Initialize
  useEffect(() => {
    engineRef.current = getCrossReferenceEngine({
      minSimilarity,
      maxRefsPerChunk,
      includeContrasts,
      sameBookAllowed,
    });

    if (autoInitialize) {
      initialize();
    }
  }, [minSimilarity, maxRefsPerChunk, includeContrasts, sameBookAllowed]);

  // Initialize
  const initialize = useCallback(async () => {
    if (!engineRef.current || isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      await engineRef.current.initialize();
      setIsInitialized(true);
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized, onError]);

  // Find references for a chunk
  const findReferences = useCallback(async (
    chunkId: string
  ): Promise<CrossReference[]> => {
    if (!engineRef.current) return [];

    setIsLoading(true);
    setError(null);

    try {
      const refs = await engineRef.current.findReferences(chunkId);
      setCurrentReferences(refs);
      return refs;
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Find references for text (not in index)
  const findReferencesForText = useCallback(async (
    text: string
  ): Promise<CrossReference[]> => {
    if (!engineRef.current) return [];

    setIsLoading(true);
    setError(null);

    try {
      const refs = await engineRef.current.findReferencesForText(text);
      setCurrentReferences(refs);
      return refs;
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Build full reference network
  const buildNetwork = useCallback(async (
    onProgress?: (current: number, total: number) => void
  ) => {
    if (!engineRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      await engineRef.current.buildReferenceNetwork(onProgress);
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // Clear cache
  const clearCache = useCallback(() => {
    engineRef.current?.clearCache();
    setCurrentReferences([]);
  }, []);

  // Get reference type name
  const getReferenceTypeName = useCallback((
    type: CrossReference['referenceType']
  ): string => {
    return CrossReferenceEngine.getReferenceTypeName(type);
  }, []);

  // Get reference type description
  const getReferenceTypeDescription = useCallback((
    type: CrossReference['referenceType']
  ): string => {
    return CrossReferenceEngine.getReferenceTypeDescription(type);
  }, []);

  return {
    // State
    isInitialized,
    isLoading,
    error,
    currentReferences,

    // Actions
    initialize,
    findReferences,
    findReferencesForText,
    buildNetwork,
    clearCache,
    getReferenceTypeName,
    getReferenceTypeDescription,
  };
}
