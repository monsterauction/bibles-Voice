/**
 * useAnnotationSync Hook
 * React hook for annotation cloud sync
 *
 * Created: browneyes18 session - Jan 2026
 * Phase 10: Handwriting & Annotations - Cloud Sync
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getAnnotationSyncService,
  SyncResult,
  SyncStatus,
} from './sync-service';

interface UseAnnotationSyncOptions {
  autoSync?: boolean; // Auto-sync on mount and periodically
  syncIntervalMs?: number; // Auto-sync interval (default: 5 minutes)
}

interface UseAnnotationSyncReturn {
  status: SyncStatus;
  syncAll: () => Promise<SyncResult>;
  syncBook: (bookId: string) => Promise<SyncResult>;
  lastResult: SyncResult | null;
  error: string | null;
}

/**
 * Hook for annotation cloud sync
 */
export function useAnnotationSync(
  options: UseAnnotationSyncOptions = {}
): UseAnnotationSyncReturn {
  const { autoSync = false, syncIntervalMs = 5 * 60 * 1000 } = options;

  const [status, setStatus] = useState<SyncStatus>({
    lastSyncedAt: null,
    pendingChanges: 0,
    isSyncing: false,
  });
  const [lastResult, setLastResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Update status
  const updateStatus = useCallback(() => {
    const service = getAnnotationSyncService();
    setStatus(service.getStatus());
  }, []);

  // Sync all annotations
  const syncAll = useCallback(async (): Promise<SyncResult> => {
    setError(null);
    updateStatus();

    try {
      const service = getAnnotationSyncService();
      const result = await service.syncAll();

      setLastResult(result);
      updateStatus();

      if (!result.success && result.error) {
        setError(result.error);
      }

      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Sync failed';
      setError(errorMsg);
      const result: SyncResult = {
        success: false,
        synced: 0,
        conflicts: 0,
        error: errorMsg,
      };
      setLastResult(result);
      return result;
    }
  }, [updateStatus]);

  // Sync single book
  const syncBook = useCallback(
    async (bookId: string): Promise<SyncResult> => {
      setError(null);
      updateStatus();

      try {
        const service = getAnnotationSyncService();
        const result = await service.syncBook(bookId);

        setLastResult(result);
        updateStatus();

        if (!result.success && result.error) {
          setError(result.error);
        }

        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Sync failed';
        setError(errorMsg);
        const result: SyncResult = {
          success: false,
          synced: 0,
          conflicts: 0,
          error: errorMsg,
        };
        setLastResult(result);
        return result;
      }
    },
    [updateStatus]
  );

  // Auto-sync on mount and periodically
  useEffect(() => {
    if (!autoSync) return;

    // Initial sync
    syncAll();

    // Periodic sync
    const interval = setInterval(() => {
      syncAll();
    }, syncIntervalMs);

    return () => clearInterval(interval);
  }, [autoSync, syncIntervalMs, syncAll]);

  // Update status periodically
  useEffect(() => {
    const interval = setInterval(updateStatus, 1000);
    return () => clearInterval(interval);
  }, [updateStatus]);

  return {
    status,
    syncAll,
    syncBook,
    lastResult,
    error,
  };
}

/**
 * Hook for sync status indicator
 * Lightweight version that just shows sync state
 */
export function useSyncStatus(): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>({
    lastSyncedAt: null,
    pendingChanges: 0,
    isSyncing: false,
  });

  useEffect(() => {
    const updateStatus = () => {
      const service = getAnnotationSyncService();
      setStatus(service.getStatus());
    };

    updateStatus();
    const interval = setInterval(updateStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  return status;
}
