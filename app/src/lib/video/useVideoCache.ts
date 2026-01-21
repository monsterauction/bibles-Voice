/**
 * useVideoCache Hook
 * React hook for video caching and offline support
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AnimatedBook,
  VideoSegment,
  VideoDownloadMetadata,
  DownloadProgressCallback,
} from './types';
import { VideoCacheManager, getVideoCacheManager, formatBytes } from './video-cache';

interface UseVideoCacheOptions {
  /** Auto-initialize cache on mount */
  autoInit?: boolean;
}

interface DownloadProgress {
  bookId: string;
  segmentsDownloaded: number;
  totalSegments: number;
  bytesDownloaded: number;
  totalBytes: number;
  percentage: number;
  currentSegment?: VideoSegment;
  status: 'idle' | 'downloading' | 'complete' | 'error';
  error?: string;
}

interface UseVideoCacheReturn {
  /** Whether cache is initialized */
  isInitialized: boolean;
  /** Whether currently downloading */
  isDownloading: boolean;
  /** Current download progress */
  downloadProgress: DownloadProgress | null;
  /** Total cache size in bytes */
  totalCacheSize: number;
  /** Total cache size formatted (e.g., "1.5 GB") */
  totalCacheSizeFormatted: string;
  /** Initialize the cache */
  initialize: () => Promise<void>;
  /** Check if a segment is cached */
  isSegmentCached: (segmentId: string) => Promise<boolean>;
  /** Check if a book is fully downloaded */
  isBookDownloaded: (bookId: string) => Promise<boolean>;
  /** Get download progress for a book (0-100) */
  getBookProgress: (bookId: string) => Promise<number>;
  /** Get cache size for a book */
  getBookCacheSize: (bookId: string) => Promise<number>;
  /** Download a book for offline use */
  downloadBook: (book: AnimatedBook, segments: VideoSegment[]) => Promise<void>;
  /** Cancel current download */
  cancelDownload: () => void;
  /** Delete cached segments for a book */
  deleteBook: (bookId: string) => Promise<number>;
  /** Clear all cached videos */
  clearAll: () => Promise<void>;
  /** Get video URL (from cache or remote) */
  getVideoUrl: (segment: VideoSegment, bookId: string) => Promise<string>;
  /** Preload upcoming segments */
  preloadSegments: (segments: VideoSegment[], bookId: string, count?: number) => Promise<void>;
  /** Get all download metadata */
  getAllDownloads: () => Promise<VideoDownloadMetadata[]>;
  /** Refresh cache statistics */
  refreshStats: () => Promise<void>;
}

export function useVideoCache(options: UseVideoCacheOptions = {}): UseVideoCacheReturn {
  const { autoInit = true } = options;

  const managerRef = useRef<VideoCacheManager | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isInitialized, setIsInitialized] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null);
  const [totalCacheSize, setTotalCacheSize] = useState(0);

  // Initialize cache manager
  const initialize = useCallback(async () => {
    if (isInitialized) return;

    try {
      const manager = getVideoCacheManager();
      await manager.init();
      managerRef.current = manager;
      setIsInitialized(true);

      // Get initial cache size
      const size = await manager.getTotalCacheSize();
      setTotalCacheSize(size);
    } catch (error) {
      console.error('Failed to initialize video cache:', error);
      throw error;
    }
  }, [isInitialized]);

  // Auto-initialize on mount
  useEffect(() => {
    if (autoInit) {
      initialize().catch(console.error);
    }
  }, [autoInit, initialize]);

  // Refresh cache statistics
  const refreshStats = useCallback(async () => {
    if (!managerRef.current) return;

    try {
      const size = await managerRef.current.getTotalCacheSize();
      setTotalCacheSize(size);
    } catch (error) {
      console.error('Failed to refresh cache stats:', error);
    }
  }, []);

  // Check if segment is cached
  const isSegmentCached = useCallback(async (segmentId: string): Promise<boolean> => {
    if (!managerRef.current) {
      await initialize();
    }
    return managerRef.current!.isSegmentCached(segmentId);
  }, [initialize]);

  // Check if book is fully downloaded
  const isBookDownloaded = useCallback(async (bookId: string): Promise<boolean> => {
    if (!managerRef.current) {
      await initialize();
    }
    return managerRef.current!.isBookDownloaded(bookId);
  }, [initialize]);

  // Get book download progress
  const getBookProgress = useCallback(async (bookId: string): Promise<number> => {
    if (!managerRef.current) {
      await initialize();
    }
    return managerRef.current!.getDownloadProgress(bookId);
  }, [initialize]);

  // Get book cache size
  const getBookCacheSize = useCallback(async (bookId: string): Promise<number> => {
    if (!managerRef.current) {
      await initialize();
    }
    return managerRef.current!.getBookCacheSize(bookId);
  }, [initialize]);

  // Download book for offline use
  const downloadBook = useCallback(async (
    book: AnimatedBook,
    segments: VideoSegment[]
  ): Promise<void> => {
    if (!managerRef.current) {
      await initialize();
    }

    // Cancel any existing download
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsDownloading(true);

    setDownloadProgress({
      bookId: book.id,
      segmentsDownloaded: 0,
      totalSegments: segments.length,
      bytesDownloaded: 0,
      totalBytes: book.fileSize,
      percentage: 0,
      status: 'downloading',
    });

    const onProgress: DownloadProgressCallback = (progress) => {
      setDownloadProgress({
        bookId: book.id,
        segmentsDownloaded: progress.segmentsDownloaded,
        totalSegments: progress.totalSegments,
        bytesDownloaded: progress.bytesDownloaded,
        totalBytes: progress.totalBytes,
        percentage: progress.percentage,
        currentSegment: progress.currentSegment,
        status: progress.percentage === 100 ? 'complete' : 'downloading',
      });
    };

    try {
      await managerRef.current!.downloadBook(book, segments, onProgress);

      setDownloadProgress((prev) =>
        prev ? { ...prev, status: 'complete', percentage: 100 } : null
      );

      // Refresh cache stats after download
      await refreshStats();
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setDownloadProgress((prev) =>
          prev ? { ...prev, status: 'idle' } : null
        );
      } else {
        setDownloadProgress((prev) =>
          prev
            ? {
                ...prev,
                status: 'error',
                error: error instanceof Error ? error.message : 'Download failed',
              }
            : null
        );
        throw error;
      }
    } finally {
      setIsDownloading(false);
      abortControllerRef.current = null;
    }
  }, [initialize, refreshStats]);

  // Cancel current download
  const cancelDownload = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsDownloading(false);
    setDownloadProgress((prev) =>
      prev ? { ...prev, status: 'idle' } : null
    );
  }, []);

  // Delete book from cache
  const deleteBook = useCallback(async (bookId: string): Promise<number> => {
    if (!managerRef.current) {
      await initialize();
    }

    const deleted = await managerRef.current!.deleteBookSegments(bookId);
    await refreshStats();
    return deleted;
  }, [initialize, refreshStats]);

  // Clear all cached videos
  const clearAll = useCallback(async (): Promise<void> => {
    if (!managerRef.current) {
      await initialize();
    }

    await managerRef.current!.clearAll();
    setTotalCacheSize(0);
    setDownloadProgress(null);
  }, [initialize]);

  // Get video URL (cached or remote)
  const getVideoUrl = useCallback(async (
    segment: VideoSegment,
    bookId: string
  ): Promise<string> => {
    if (!managerRef.current) {
      await initialize();
    }

    return managerRef.current!.getOrFetchSegment(segment, bookId);
  }, [initialize]);

  // Preload upcoming segments
  const preloadSegments = useCallback(async (
    segments: VideoSegment[],
    bookId: string,
    count: number = 2
  ): Promise<void> => {
    if (!managerRef.current) {
      await initialize();
    }

    await managerRef.current!.preloadSegments(segments, bookId, count);
  }, [initialize]);

  // Get all download metadata
  const getAllDownloads = useCallback(async (): Promise<VideoDownloadMetadata[]> => {
    if (!managerRef.current) {
      await initialize();
    }

    return managerRef.current!.getAllMetadata();
  }, [initialize]);

  return {
    isInitialized,
    isDownloading,
    downloadProgress,
    totalCacheSize,
    totalCacheSizeFormatted: formatBytes(totalCacheSize),
    initialize,
    isSegmentCached,
    isBookDownloaded,
    getBookProgress,
    getBookCacheSize,
    downloadBook,
    cancelDownload,
    deleteBook,
    clearAll,
    getVideoUrl,
    preloadSegments,
    getAllDownloads,
    refreshStats,
  };
}

/**
 * Hook for tracking a single book's download status
 */
export function useBookDownloadStatus(bookId: string | null) {
  const { isInitialized, isBookDownloaded, getBookProgress, getBookCacheSize } = useVideoCache();

  const [isDownloaded, setIsDownloaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cacheSize, setCacheSize] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isInitialized || !bookId) {
      setIsLoading(false);
      return;
    }

    const checkStatus = async () => {
      setIsLoading(true);
      try {
        const [downloaded, prog, size] = await Promise.all([
          isBookDownloaded(bookId),
          getBookProgress(bookId),
          getBookCacheSize(bookId),
        ]);
        setIsDownloaded(downloaded);
        setProgress(prog);
        setCacheSize(size);
      } catch (error) {
        console.error('Failed to check book download status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkStatus();
  }, [isInitialized, bookId, isBookDownloaded, getBookProgress, getBookCacheSize]);

  return {
    isDownloaded,
    progress,
    cacheSize,
    cacheSizeFormatted: formatBytes(cacheSize),
    isLoading,
  };
}
