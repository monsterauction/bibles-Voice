/**
 * Annotation Cloud Sync Service
 * Syncs annotations between IndexedDB and server for PAID users
 *
 * Created: browneyes18 session - Jan 2026
 * Phase 10: Handwriting & Annotations - Cloud Sync
 */

import { AnnotationBook, PageAnnotations } from './types';
import { getAnnotationManager } from './annotation-manager';

// Sync result types
export interface SyncResult {
  success: boolean;
  synced: number;
  conflicts: number;
  error?: string;
}

export interface SyncStatus {
  lastSyncedAt: Date | null;
  pendingChanges: number;
  isSyncing: boolean;
}

export interface ConflictResolution {
  bookId: string;
  resolution: 'local' | 'server' | 'merge';
}

// Server annotation format
export interface ServerAnnotation {
  id: string;
  bookId: string;
  bookTitle: string | null;
  annotationData: AnnotationBook;
  totalElements: number;
  totalPages: number;
  version: number;
  checksum: string | null;
  updatedAt: string;
  lastSyncedAt: string;
}

/**
 * Calculate checksum for annotation data
 * Used for quick comparison to detect changes
 */
function calculateChecksum(data: AnnotationBook): string {
  const str = JSON.stringify({
    bookId: data.bookId,
    pages: data.pages.map((p) => ({
      pageId: p.pageId,
      elements: p.elements.length,
      recognitions: p.recognitions.length,
    })),
    totalAnnotations: data.totalAnnotations,
  });

  // Simple hash (FNV-1a 32-bit)
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * AnnotationSyncService
 * Handles syncing annotations between local IndexedDB and server
 */
export class AnnotationSyncService {
  private isSyncing = false;
  private lastSyncedAt: Date | null = null;
  private syncQueue: Set<string> = new Set(); // Book IDs pending sync

  constructor() {
    // Load last sync timestamp from localStorage
    const savedTimestamp = localStorage.getItem('annotation_last_synced');
    if (savedTimestamp) {
      this.lastSyncedAt = new Date(savedTimestamp);
    }
  }

  /**
   * Check if user has sync access (PAID tier)
   */
  private async checkSyncAccess(): Promise<boolean> {
    try {
      const response = await fetch('/api/auth/session');
      if (!response.ok) return false;

      const session = await response.json();
      if (!session?.user) return false;

      // Check subscription tier - only PREMIUM and PRO can sync
      const tier = session.user.subscriptionTier;
      return tier === 'PREMIUM' || tier === 'PRO';
    } catch {
      return false;
    }
  }

  /**
   * Get current sync status
   */
  getStatus(): SyncStatus {
    return {
      lastSyncedAt: this.lastSyncedAt,
      pendingChanges: this.syncQueue.size,
      isSyncing: this.isSyncing,
    };
  }

  /**
   * Mark a book as having pending changes
   */
  markPendingSync(bookId: string): void {
    this.syncQueue.add(bookId);
  }

  /**
   * Sync all annotations with server
   * @param options.force - Force sync even if no pending changes
   * @param options.conflictResolution - How to resolve conflicts
   */
  async syncAll(options?: {
    force?: boolean;
    conflictResolution?: 'local' | 'server' | 'newest';
  }): Promise<SyncResult> {
    // Check access
    const hasAccess = await this.checkSyncAccess();
    if (!hasAccess) {
      return {
        success: false,
        synced: 0,
        conflicts: 0,
        error: 'Cloud sync requires a PREMIUM or PRO subscription',
      };
    }

    if (this.isSyncing) {
      return {
        success: false,
        synced: 0,
        conflicts: 0,
        error: 'Sync already in progress',
      };
    }

    this.isSyncing = true;
    let synced = 0;
    let conflicts = 0;

    try {
      const manager = getAnnotationManager();
      const localBooks = (manager as any).books as Map<string, AnnotationBook>;

      // Step 1: Get server annotations
      const serverResponse = await fetch('/api/annotations/sync', {
        method: 'GET',
      });

      if (!serverResponse.ok) {
        throw new Error('Failed to fetch server annotations');
      }

      const serverAnnotations: ServerAnnotation[] = await serverResponse.json();
      const serverMap = new Map(serverAnnotations.map((a) => [a.bookId, a]));

      // Step 2: Sync each local book
      for (const [bookId, localBook] of localBooks) {
        const serverAnnotation = serverMap.get(bookId);
        const localChecksum = calculateChecksum(localBook);

        if (!serverAnnotation) {
          // New local book - upload to server
          await this.uploadBook(localBook, localChecksum);
          synced++;
        } else if (serverAnnotation.checksum !== localChecksum) {
          // Different data - resolve conflict
          const resolution = options?.conflictResolution || 'newest';
          const serverTime = new Date(serverAnnotation.updatedAt).getTime();
          const localTime = localBook.lastModified;

          if (resolution === 'local' || (resolution === 'newest' && localTime > serverTime)) {
            // Upload local version
            await this.uploadBook(localBook, localChecksum, serverAnnotation.version);
            synced++;
          } else if (resolution === 'server' || (resolution === 'newest' && serverTime > localTime)) {
            // Download server version
            await this.downloadBook(serverAnnotation);
            synced++;
          } else {
            // Same timestamp - skip
            conflicts++;
          }
        }
        // Same checksum - no action needed
      }

      // Step 3: Download any server-only books
      for (const serverAnnotation of serverAnnotations) {
        if (!localBooks.has(serverAnnotation.bookId)) {
          await this.downloadBook(serverAnnotation);
          synced++;
        }
      }

      // Update sync timestamp
      this.lastSyncedAt = new Date();
      localStorage.setItem('annotation_last_synced', this.lastSyncedAt.toISOString());
      this.syncQueue.clear();

      return {
        success: true,
        synced,
        conflicts,
      };
    } catch (error) {
      return {
        success: false,
        synced,
        conflicts,
        error: error instanceof Error ? error.message : 'Sync failed',
      };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Sync a single book
   */
  async syncBook(bookId: string): Promise<SyncResult> {
    const hasAccess = await this.checkSyncAccess();
    if (!hasAccess) {
      return {
        success: false,
        synced: 0,
        conflicts: 0,
        error: 'Cloud sync requires a PREMIUM or PRO subscription',
      };
    }

    if (this.isSyncing) {
      return {
        success: false,
        synced: 0,
        conflicts: 0,
        error: 'Sync already in progress',
      };
    }

    this.isSyncing = true;

    try {
      const manager = getAnnotationManager();
      const localBook = manager.getBookAnnotations(bookId);

      if (!localBook) {
        // No local book - try to download from server
        const response = await fetch(`/api/annotations/sync/${bookId}`);
        if (response.ok) {
          const serverAnnotation: ServerAnnotation = await response.json();
          await this.downloadBook(serverAnnotation);
          return { success: true, synced: 1, conflicts: 0 };
        }
        return { success: false, synced: 0, conflicts: 0, error: 'Book not found' };
      }

      const localChecksum = calculateChecksum(localBook);

      // Get server version
      const response = await fetch(`/api/annotations/sync/${bookId}`);

      if (!response.ok && response.status !== 404) {
        throw new Error('Failed to fetch server annotation');
      }

      if (response.status === 404) {
        // New book - upload
        await this.uploadBook(localBook, localChecksum);
        this.syncQueue.delete(bookId);
        return { success: true, synced: 1, conflicts: 0 };
      }

      const serverAnnotation: ServerAnnotation = await response.json();

      if (serverAnnotation.checksum === localChecksum) {
        // Same data - nothing to do
        this.syncQueue.delete(bookId);
        return { success: true, synced: 0, conflicts: 0 };
      }

      // Different data - use newest
      const serverTime = new Date(serverAnnotation.updatedAt).getTime();
      const localTime = localBook.lastModified;

      if (localTime > serverTime) {
        await this.uploadBook(localBook, localChecksum, serverAnnotation.version);
      } else {
        await this.downloadBook(serverAnnotation);
      }

      this.syncQueue.delete(bookId);
      return { success: true, synced: 1, conflicts: 0 };
    } catch (error) {
      return {
        success: false,
        synced: 0,
        conflicts: 0,
        error: error instanceof Error ? error.message : 'Sync failed',
      };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Upload local book to server
   */
  private async uploadBook(
    book: AnnotationBook,
    checksum: string,
    currentVersion?: number
  ): Promise<void> {
    const response = await fetch('/api/annotations/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookId: book.bookId,
        bookTitle: book.title,
        annotationData: book,
        totalElements: book.totalAnnotations,
        totalPages: book.pages.length,
        checksum,
        version: currentVersion ? currentVersion + 1 : 1,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to upload annotations');
    }
  }

  /**
   * Download server annotation to local storage
   */
  private async downloadBook(serverAnnotation: ServerAnnotation): Promise<void> {
    const manager = getAnnotationManager();
    const annotationData = serverAnnotation.annotationData;

    // Update local storage via manager
    // We need to call internal methods to replace the book
    const books = (manager as any).books as Map<string, AnnotationBook>;
    books.set(serverAnnotation.bookId, {
      ...annotationData,
      lastModified: new Date(serverAnnotation.updatedAt).getTime(),
    });

    // Persist to IndexedDB
    await manager.persistBook(serverAnnotation.bookId);
  }

  /**
   * Delete annotations from server
   */
  async deleteFromServer(bookId: string): Promise<boolean> {
    const hasAccess = await this.checkSyncAccess();
    if (!hasAccess) return false;

    try {
      const response = await fetch(`/api/annotations/sync/${bookId}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let syncServiceInstance: AnnotationSyncService | null = null;

/**
 * Get the annotation sync service singleton
 */
export function getAnnotationSyncService(): AnnotationSyncService {
  if (!syncServiceInstance) {
    syncServiceInstance = new AnnotationSyncService();
  }
  return syncServiceInstance;
}
