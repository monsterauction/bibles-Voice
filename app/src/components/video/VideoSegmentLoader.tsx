/**
 * VideoSegmentLoader Component
 * Preloads upcoming video segments for smooth playback
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { VideoSegment, AnimatedPage } from '@/lib/video/types';
import { useVideoCache } from '@/lib/video/useVideoCache';

interface VideoSegmentLoaderProps {
  /** Current page with segments */
  page?: AnimatedPage | null;
  /** Current segment index */
  currentSegmentIndex: number;
  /** Number of segments to preload ahead */
  preloadCount?: number;
  /** Book ID for cache association */
  bookId: string;
  /** Callback when preload completes */
  onPreloadComplete?: (segmentId: string) => void;
  /** Callback on preload error */
  onPreloadError?: (segmentId: string, error: string) => void;
  /** Whether preloading is enabled */
  enabled?: boolean;
}

interface PreloadStatus {
  segmentId: string;
  status: 'pending' | 'loading' | 'cached' | 'error';
  error?: string;
}

export function VideoSegmentLoader({
  page,
  currentSegmentIndex,
  preloadCount = 2,
  bookId,
  onPreloadComplete,
  onPreloadError,
  enabled = true,
}: VideoSegmentLoaderProps) {
  const { isInitialized, isSegmentCached, preloadSegments } = useVideoCache();
  const [preloadStatuses, setPreloadStatuses] = useState<Map<string, PreloadStatus>>(new Map());
  const preloadingRef = useRef<Set<string>>(new Set());

  // Get segments to preload
  const getSegmentsToPreload = useCallback((): VideoSegment[] => {
    if (!page || !page.segments.length) return [];

    const segments: VideoSegment[] = [];
    for (let i = 1; i <= preloadCount; i++) {
      const index = currentSegmentIndex + i;
      if (index < page.segments.length) {
        segments.push(page.segments[index]);
      }
    }
    return segments;
  }, [page, currentSegmentIndex, preloadCount]);

  // Preload segments effect
  useEffect(() => {
    if (!enabled || !isInitialized || !page) return;

    const segmentsToPreload = getSegmentsToPreload();
    if (segmentsToPreload.length === 0) return;

    const preloadSegment = async (segment: VideoSegment) => {
      // Skip if already preloading or cached
      if (preloadingRef.current.has(segment.id)) return;

      try {
        const isCached = await isSegmentCached(segment.id);
        if (isCached) {
          setPreloadStatuses((prev) => {
            const newMap = new Map(prev);
            newMap.set(segment.id, { segmentId: segment.id, status: 'cached' });
            return newMap;
          });
          return;
        }

        // Mark as loading
        preloadingRef.current.add(segment.id);
        setPreloadStatuses((prev) => {
          const newMap = new Map(prev);
          newMap.set(segment.id, { segmentId: segment.id, status: 'loading' });
          return newMap;
        });

        // Preload the segment
        await preloadSegments([segment], bookId, 1);

        // Mark as cached
        setPreloadStatuses((prev) => {
          const newMap = new Map(prev);
          newMap.set(segment.id, { segmentId: segment.id, status: 'cached' });
          return newMap;
        });

        onPreloadComplete?.(segment.id);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Preload failed';
        setPreloadStatuses((prev) => {
          const newMap = new Map(prev);
          newMap.set(segment.id, { segmentId: segment.id, status: 'error', error: errorMessage });
          return newMap;
        });
        onPreloadError?.(segment.id, errorMessage);
      } finally {
        preloadingRef.current.delete(segment.id);
      }
    };

    // Preload all segments in parallel
    segmentsToPreload.forEach(preloadSegment);
  }, [
    enabled,
    isInitialized,
    page,
    currentSegmentIndex,
    bookId,
    getSegmentsToPreload,
    isSegmentCached,
    preloadSegments,
    onPreloadComplete,
    onPreloadError,
  ]);

  // This component doesn't render anything visible
  return null;
}

/**
 * Hook for segment preloading logic
 */
export function useSegmentPreloader(
  page: AnimatedPage | null | undefined,
  currentSegmentIndex: number,
  bookId: string,
  options: { preloadCount?: number; enabled?: boolean } = {}
) {
  const { preloadCount = 2, enabled = true } = options;
  const { isInitialized, isSegmentCached, preloadSegments } = useVideoCache();

  const [preloadedSegments, setPreloadedSegments] = useState<Set<string>>(new Set());
  const [loadingSegments, setLoadingSegments] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Map<string, string>>(new Map());

  // Check if a segment is ready (cached)
  const isSegmentReady = useCallback(async (segmentId: string): Promise<boolean> => {
    if (preloadedSegments.has(segmentId)) return true;
    if (!isInitialized) return false;

    const cached = await isSegmentCached(segmentId);
    if (cached) {
      setPreloadedSegments((prev) => new Set(prev).add(segmentId));
    }
    return cached;
  }, [isInitialized, isSegmentCached, preloadedSegments]);

  // Preload next segments
  const preloadNext = useCallback(async () => {
    if (!enabled || !isInitialized || !page) return;

    const segmentsToPreload: VideoSegment[] = [];
    for (let i = 1; i <= preloadCount; i++) {
      const index = currentSegmentIndex + i;
      if (index < page.segments.length) {
        const segment = page.segments[index];
        if (!preloadedSegments.has(segment.id) && !loadingSegments.has(segment.id)) {
          segmentsToPreload.push(segment);
        }
      }
    }

    if (segmentsToPreload.length === 0) return;

    // Mark as loading
    setLoadingSegments((prev) => {
      const newSet = new Set(prev);
      segmentsToPreload.forEach((s) => newSet.add(s.id));
      return newSet;
    });

    try {
      await preloadSegments(segmentsToPreload, bookId, segmentsToPreload.length);

      // Mark as preloaded
      setPreloadedSegments((prev) => {
        const newSet = new Set(prev);
        segmentsToPreload.forEach((s) => newSet.add(s.id));
        return newSet;
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Preload failed';
      setErrors((prev) => {
        const newMap = new Map(prev);
        segmentsToPreload.forEach((s) => newMap.set(s.id, errorMessage));
        return newMap;
      });
    } finally {
      setLoadingSegments((prev) => {
        const newSet = new Set(prev);
        segmentsToPreload.forEach((s) => newSet.delete(s.id));
        return newSet;
      });
    }
  }, [
    enabled,
    isInitialized,
    page,
    currentSegmentIndex,
    preloadCount,
    preloadedSegments,
    loadingSegments,
    preloadSegments,
    bookId,
  ]);

  // Auto-preload when segment changes
  useEffect(() => {
    preloadNext();
  }, [currentSegmentIndex, preloadNext]);

  // Get preload progress
  const getPreloadProgress = useCallback((): {
    total: number;
    preloaded: number;
    loading: number;
    errors: number;
  } => {
    if (!page) return { total: 0, preloaded: 0, loading: 0, errors: 0 };

    const upcomingCount = Math.min(preloadCount, page.segments.length - currentSegmentIndex - 1);
    let preloaded = 0;
    let loading = 0;
    let errorCount = 0;

    for (let i = 1; i <= upcomingCount; i++) {
      const index = currentSegmentIndex + i;
      if (index < page.segments.length) {
        const segmentId = page.segments[index].id;
        if (preloadedSegments.has(segmentId)) preloaded++;
        else if (loadingSegments.has(segmentId)) loading++;
        else if (errors.has(segmentId)) errorCount++;
      }
    }

    return { total: upcomingCount, preloaded, loading, errors: errorCount };
  }, [page, preloadCount, currentSegmentIndex, preloadedSegments, loadingSegments, errors]);

  return {
    preloadedSegments,
    loadingSegments,
    errors,
    isSegmentReady,
    preloadNext,
    getPreloadProgress,
  };
}

/**
 * Visual preload indicator component
 */
interface PreloadIndicatorProps {
  page?: AnimatedPage | null;
  currentSegmentIndex: number;
  preloadCount?: number;
}

export function PreloadIndicator({
  page,
  currentSegmentIndex,
  preloadCount = 2,
}: PreloadIndicatorProps) {
  const { preloadedSegments, loadingSegments } = useSegmentPreloader(
    page,
    currentSegmentIndex,
    page?.chapterId || '',
    { preloadCount }
  );

  if (!page || page.segments.length <= 1) return null;

  const upcomingSegments = page.segments.slice(
    currentSegmentIndex + 1,
    currentSegmentIndex + 1 + preloadCount
  );

  if (upcomingSegments.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        gap: 4,
        alignItems: 'center',
        fontSize: 10,
        color: 'rgba(255, 255, 255, 0.6)',
      }}
    >
      {upcomingSegments.map((segment) => (
        <div
          key={segment.id}
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: preloadedSegments.has(segment.id)
              ? '#4CAF50'
              : loadingSegments.has(segment.id)
                ? '#FFC107'
                : 'rgba(255, 255, 255, 0.3)',
            transition: 'background-color 0.2s ease',
          }}
          title={
            preloadedSegments.has(segment.id)
              ? 'Preloaded'
              : loadingSegments.has(segment.id)
                ? 'Loading...'
                : 'Pending'
          }
        />
      ))}
    </div>
  );
}

export default VideoSegmentLoader;
