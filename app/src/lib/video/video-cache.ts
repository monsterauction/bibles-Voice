/**
 * Video Cache
 * IndexedDB caching for offline video segments
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import {
  VideoSegment,
  AnimatedBook,
  VideoCacheEntry,
  VideoDownloadMetadata,
  DownloadProgressCallback,
} from './types';

// Database configuration
const DB_NAME = 'BiblesVoiceVideos';
const DB_VERSION = 1;
const STORE_SEGMENTS = 'segments';
const STORE_METADATA = 'metadata';

/**
 * VideoCacheManager - Manages video caching in IndexedDB
 */
export class VideoCacheManager {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    // Initialize lazily
  }

  /**
   * Initialize IndexedDB
   */
  async init(): Promise<void> {
    if (this.db) return;

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not available'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error(`Failed to open video cache database: ${request.error?.message}`));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create segments store
        if (!db.objectStoreNames.contains(STORE_SEGMENTS)) {
          const segmentStore = db.createObjectStore(STORE_SEGMENTS, {
            keyPath: 'id',
          });
          segmentStore.createIndex('segmentId', 'segmentId');
          segmentStore.createIndex('bookId', 'bookId');
        }

        // Create metadata store
        if (!db.objectStoreNames.contains(STORE_METADATA)) {
          db.createObjectStore(STORE_METADATA, { keyPath: 'bookId' });
        }
      };
    });

    return this.initPromise;
  }

  /**
   * Ensure database is initialized
   */
  private async ensureInit(): Promise<void> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Database not initialized');
    }
  }

  // ============ SEGMENT OPERATIONS ============

  /**
   * Check if a segment is cached
   */
  async isSegmentCached(segmentId: string): Promise<boolean> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readonly');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const request = store.get(segmentId);

      request.onsuccess = () => {
        resolve(!!request.result);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Get cached segment blob
   */
  async getSegment(segmentId: string): Promise<Blob | null> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readonly');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const request = store.get(segmentId);

      request.onsuccess = () => {
        const entry = request.result as VideoCacheEntry | undefined;
        resolve(entry?.blob || null);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Cache a segment
   */
  async cacheSegment(
    segmentId: string,
    bookId: string,
    blob: Blob
  ): Promise<void> {
    await this.ensureInit();

    const entry: VideoCacheEntry = {
      id: segmentId,
      segmentId,
      bookId,
      blob,
      cachedAt: new Date(),
      size: blob.size,
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readwrite');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const request = store.put(entry);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete a cached segment
   */
  async deleteSegment(segmentId: string): Promise<void> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readwrite');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const request = store.delete(segmentId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all cached segments for a book
   */
  async getBookSegments(bookId: string): Promise<VideoCacheEntry[]> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readonly');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const index = store.index('bookId');
      const request = index.getAll(bookId);

      request.onsuccess = () => {
        resolve(request.result as VideoCacheEntry[]);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Delete all cached segments for a book
   */
  async deleteBookSegments(bookId: string): Promise<number> {
    await this.ensureInit();

    const segments = await this.getBookSegments(bookId);
    let deleted = 0;

    for (const segment of segments) {
      await this.deleteSegment(segment.id);
      deleted++;
    }

    // Also delete metadata
    await this.deleteMetadata(bookId);

    return deleted;
  }

  // ============ METADATA OPERATIONS ============

  /**
   * Get download metadata for a book
   */
  async getMetadata(bookId: string): Promise<VideoDownloadMetadata | null> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_METADATA], 'readonly');
      const store = transaction.objectStore(STORE_METADATA);
      const request = store.get(bookId);

      request.onsuccess = () => {
        resolve(request.result as VideoDownloadMetadata | null);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Save download metadata
   */
  async saveMetadata(metadata: VideoDownloadMetadata): Promise<void> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_METADATA], 'readwrite');
      const store = transaction.objectStore(STORE_METADATA);
      const request = store.put(metadata);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete metadata
   */
  async deleteMetadata(bookId: string): Promise<void> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_METADATA], 'readwrite');
      const store = transaction.objectStore(STORE_METADATA);
      const request = store.delete(bookId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all download metadata
   */
  async getAllMetadata(): Promise<VideoDownloadMetadata[]> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_METADATA], 'readonly');
      const store = transaction.objectStore(STORE_METADATA);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as VideoDownloadMetadata[]);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // ============ DOWNLOAD OPERATIONS ============

  /**
   * Download a book's videos for offline use
   */
  async downloadBook(
    book: AnimatedBook,
    segments: VideoSegment[],
    onProgress?: DownloadProgressCallback
  ): Promise<void> {
    await this.ensureInit();

    // Initialize metadata
    const metadata: VideoDownloadMetadata = {
      bookId: book.id,
      bookCode: book.code,
      title: book.title,
      segmentsDownloaded: 0,
      totalSegments: segments.length,
      bytesDownloaded: 0,
      totalBytes: book.fileSize,
      status: 'downloading',
      startedAt: new Date(),
    };

    await this.saveMetadata(metadata);

    try {
      for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];

        // Check if already cached
        const isCached = await this.isSegmentCached(segment.id);
        if (isCached) {
          metadata.segmentsDownloaded++;
          metadata.bytesDownloaded += segment.fileSize;
          continue;
        }

        // Fetch and cache
        const response = await fetch(segment.videoUrl);
        if (!response.ok) {
          throw new Error(`Failed to download segment: ${response.status}`);
        }

        const blob = await response.blob();
        await this.cacheSegment(segment.id, book.id, blob);

        // Update progress
        metadata.segmentsDownloaded++;
        metadata.bytesDownloaded += segment.fileSize;
        await this.saveMetadata(metadata);

        onProgress?.({
          segmentsDownloaded: metadata.segmentsDownloaded,
          totalSegments: metadata.totalSegments,
          bytesDownloaded: metadata.bytesDownloaded,
          totalBytes: metadata.totalBytes,
          currentSegment: segment,
          percentage: (metadata.segmentsDownloaded / metadata.totalSegments) * 100,
        });
      }

      // Mark complete
      metadata.status = 'complete';
      metadata.completedAt = new Date();
      await this.saveMetadata(metadata);

      onProgress?.({
        segmentsDownloaded: metadata.segmentsDownloaded,
        totalSegments: metadata.totalSegments,
        bytesDownloaded: metadata.bytesDownloaded,
        totalBytes: metadata.totalBytes,
        percentage: 100,
      });
    } catch (error) {
      metadata.status = 'error';
      metadata.error = error instanceof Error ? error.message : 'Download failed';
      await this.saveMetadata(metadata);
      throw error;
    }
  }

  /**
   * Get or fetch a video segment (offline-first)
   */
  async getOrFetchSegment(segment: VideoSegment, bookId: string): Promise<string> {
    // Check cache first
    const cached = await this.getSegment(segment.id);
    if (cached) {
      // Return blob URL
      return URL.createObjectURL(cached);
    }

    // Not cached - return original URL (will stream)
    return segment.videoUrl;
  }

  /**
   * Preload next segments
   */
  async preloadSegments(
    segments: VideoSegment[],
    bookId: string,
    count: number = 2
  ): Promise<void> {
    const toPreload = segments.slice(0, count);

    for (const segment of toPreload) {
      const isCached = await this.isSegmentCached(segment.id);
      if (!isCached) {
        try {
          const response = await fetch(segment.videoUrl);
          if (response.ok) {
            const blob = await response.blob();
            await this.cacheSegment(segment.id, bookId, blob);
          }
        } catch (error) {
          console.warn(`Failed to preload segment ${segment.id}:`, error);
        }
      }
    }
  }

  // ============ STORAGE INFO ============

  /**
   * Get total cache size
   */
  async getTotalCacheSize(): Promise<number> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_SEGMENTS], 'readonly');
      const store = transaction.objectStore(STORE_SEGMENTS);
      const request = store.getAll();

      request.onsuccess = () => {
        const entries = request.result as VideoCacheEntry[];
        const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
        resolve(totalSize);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Get cache size for a specific book
   */
  async getBookCacheSize(bookId: string): Promise<number> {
    const segments = await this.getBookSegments(bookId);
    return segments.reduce((sum, entry) => sum + entry.size, 0);
  }

  /**
   * Check if a book is fully downloaded
   */
  async isBookDownloaded(bookId: string): Promise<boolean> {
    const metadata = await this.getMetadata(bookId);
    return metadata?.status === 'complete';
  }

  /**
   * Get download progress for a book
   */
  async getDownloadProgress(bookId: string): Promise<number> {
    const metadata = await this.getMetadata(bookId);
    if (!metadata) return 0;
    if (metadata.status === 'complete') return 100;
    if (metadata.totalSegments === 0) return 0;
    return (metadata.segmentsDownloaded / metadata.totalSegments) * 100;
  }

  /**
   * Clear all cached videos
   */
  async clearAll(): Promise<void> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(
        [STORE_SEGMENTS, STORE_METADATA],
        'readwrite'
      );

      const segmentStore = transaction.objectStore(STORE_SEGMENTS);
      const metadataStore = transaction.objectStore(STORE_METADATA);

      segmentStore.clear();
      metadataStore.clear();

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Close database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
    }
  }
}

// Singleton instance
let videoCacheManager: VideoCacheManager | null = null;

export function getVideoCacheManager(): VideoCacheManager {
  if (!videoCacheManager) {
    videoCacheManager = new VideoCacheManager();
  }
  return videoCacheManager;
}

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
