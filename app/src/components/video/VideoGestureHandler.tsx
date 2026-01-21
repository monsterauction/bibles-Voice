/**
 * VideoGestureHandler Component
 * Reusable touch gesture handler for video controls
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { VideoGesture, GestureHandlerOptions, DEFAULT_GESTURE_OPTIONS } from '@/lib/video/types';

interface VideoGestureHandlerProps {
  /** Callback when gesture detected */
  onGesture: (gesture: VideoGesture) => void;
  /** Custom gesture options */
  options?: Partial<GestureHandlerOptions>;
  /** Children to render (video player, etc.) */
  children?: React.ReactNode;
  /** Whether gesture handling is disabled */
  disabled?: boolean;
  /** Custom class name */
  className?: string;
  /** Show visual feedback for gestures */
  showFeedback?: boolean;
}

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
}

export function VideoGestureHandler({
  onGesture,
  options = {},
  children,
  disabled = false,
  className = '',
  showFeedback = true,
}: VideoGestureHandlerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStateRef = useRef<TouchState | null>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTapTimeRef = useRef<number>(0);

  const [isHolding, setIsHolding] = useState(false);
  const [holdZone, setHoldZone] = useState<'left' | 'right' | null>(null);
  const [showRewindFeedback, setShowRewindFeedback] = useState(false);
  const [showFfwdFeedback, setShowFfwdFeedback] = useState(false);

  // Merge options with defaults
  const gestureOptions: GestureHandlerOptions = {
    ...DEFAULT_GESTURE_OPTIONS,
    ...options,
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const getRelativeX = useCallback((clientX: number): number => {
    if (!containerRef.current) return 0.5;
    const rect = containerRef.current.getBoundingClientRect();
    return (clientX - rect.left) / rect.width;
  }, []);

  const getZone = useCallback((relativeX: number): 'left' | 'center' | 'right' => {
    if (relativeX < gestureOptions.leftZoneWidth) return 'left';
    if (relativeX > 1 - gestureOptions.rightZoneWidth) return 'right';
    return 'center';
  }, [gestureOptions.leftZoneWidth, gestureOptions.rightZoneWidth]);

  const clearTimers = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled) return;

    const touch = e.touches[0];
    const relativeX = getRelativeX(touch.clientX);
    const zone = getZone(relativeX);

    touchStateRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
    };

    // Only start hold timer for left/right zones
    if (zone === 'left' || zone === 'right') {
      setHoldZone(zone);

      holdTimerRef.current = setTimeout(() => {
        setIsHolding(true);

        if (showFeedback) {
          if (zone === 'left') {
            setShowRewindFeedback(true);
          } else {
            setShowFfwdFeedback(true);
          }
        }

        // Emit initial gesture
        onGesture(zone === 'left' ? 'hold-left' : 'hold-right');

        // Continue emitting while holding
        holdIntervalRef.current = setInterval(() => {
          onGesture(zone === 'left' ? 'hold-left' : 'hold-right');
        }, 200);
      }, gestureOptions.holdDuration);
    }
  }, [disabled, getRelativeX, getZone, gestureOptions.holdDuration, onGesture, showFeedback]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (disabled || !touchStateRef.current) return;

    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStateRef.current.startX);
    const deltaY = Math.abs(touch.clientY - touchStateRef.current.startY);

    // If significant movement, cancel hold timer
    if (deltaX > 10 || deltaY > 10) {
      clearTimers();
      setIsHolding(false);
      setHoldZone(null);
      setShowRewindFeedback(false);
      setShowFfwdFeedback(false);
    }
  }, [disabled, clearTimers]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (disabled) return;

    clearTimers();

    const wasHolding = isHolding;
    setIsHolding(false);
    setHoldZone(null);
    setShowRewindFeedback(false);
    setShowFfwdFeedback(false);

    if (!touchStateRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStateRef.current.startX;
    const deltaY = touch.clientY - touchStateRef.current.startY;
    const elapsed = Date.now() - touchStateRef.current.startTime;

    touchStateRef.current = null;

    // If was holding, don't process further
    if (wasHolding) return;

    // Check for swipe (vertical takes priority)
    if (Math.abs(deltaY) > gestureOptions.swipeThreshold && Math.abs(deltaY) > Math.abs(deltaX)) {
      if (deltaY < 0) {
        onGesture('swipe-up');
      } else {
        onGesture('swipe-down');
      }
      return;
    }

    // Check for tap (only if quick)
    if (elapsed < gestureOptions.holdDuration) {
      const now = Date.now();
      const timeSinceLastTap = now - lastTapTimeRef.current;

      // Double tap detection
      if (timeSinceLastTap < gestureOptions.doubleTapTimeout) {
        onGesture('double-tap');
        lastTapTimeRef.current = 0;
        return;
      }

      // Single tap - only in center zone
      const relativeX = getRelativeX(touch.clientX);
      const zone = getZone(relativeX);

      if (zone === 'center') {
        onGesture('tap-center');
      }

      lastTapTimeRef.current = now;
    }
  }, [
    disabled,
    clearTimers,
    isHolding,
    gestureOptions.swipeThreshold,
    gestureOptions.holdDuration,
    gestureOptions.doubleTapTimeout,
    getRelativeX,
    getZone,
    onGesture,
  ]);

  // Mouse support for desktop testing
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled) return;

    const relativeX = getRelativeX(e.clientX);
    const zone = getZone(relativeX);

    touchStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
    };

    if (zone === 'left' || zone === 'right') {
      setHoldZone(zone);

      holdTimerRef.current = setTimeout(() => {
        setIsHolding(true);

        if (showFeedback) {
          if (zone === 'left') {
            setShowRewindFeedback(true);
          } else {
            setShowFfwdFeedback(true);
          }
        }

        onGesture(zone === 'left' ? 'hold-left' : 'hold-right');

        holdIntervalRef.current = setInterval(() => {
          onGesture(zone === 'left' ? 'hold-left' : 'hold-right');
        }, 200);
      }, gestureOptions.holdDuration);
    }
  }, [disabled, getRelativeX, getZone, gestureOptions.holdDuration, onGesture, showFeedback]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (disabled) return;

    clearTimers();

    const wasHolding = isHolding;
    setIsHolding(false);
    setHoldZone(null);
    setShowRewindFeedback(false);
    setShowFfwdFeedback(false);

    if (!touchStateRef.current || wasHolding) {
      touchStateRef.current = null;
      return;
    }

    const elapsed = Date.now() - touchStateRef.current.startTime;
    touchStateRef.current = null;

    if (elapsed < gestureOptions.holdDuration) {
      const relativeX = getRelativeX(e.clientX);
      const zone = getZone(relativeX);

      if (zone === 'center') {
        onGesture('tap-center');
      }
    }
  }, [disabled, clearTimers, isHolding, gestureOptions.holdDuration, getRelativeX, getZone, onGesture]);

  const handleMouseLeave = useCallback(() => {
    clearTimers();
    setIsHolding(false);
    setHoldZone(null);
    setShowRewindFeedback(false);
    setShowFfwdFeedback(false);
    touchStateRef.current = null;
  }, [clearTimers]);

  return (
    <div
      ref={containerRef}
      className={`video-gesture-handler ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        touchAction: 'none',
        userSelect: 'none',
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      {children}

      {/* Rewind Feedback Overlay */}
      {showFeedback && showRewindFeedback && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '40%',
            height: '100%',
            backgroundColor: 'rgba(196, 162, 101, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            transition: 'opacity 0.15s ease',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              color: '#fff',
              fontSize: 20,
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            <span>◀◀</span>
            <span style={{ fontSize: 14 }}>-2s</span>
          </div>
        </div>
      )}

      {/* Fast Forward Feedback Overlay */}
      {showFeedback && showFfwdFeedback && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: '40%',
            height: '100%',
            backgroundColor: 'rgba(196, 162, 101, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            transition: 'opacity 0.15s ease',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              color: '#fff',
              fontSize: 20,
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            <span style={{ fontSize: 14 }}>+2s</span>
            <span>▶▶</span>
          </div>
        </div>
      )}

      {/* Zone Debug Overlay (only in development) */}
      {process.env.NODE_ENV === 'development' && holdZone && !isHolding && (
        <div
          style={{
            position: 'absolute',
            [holdZone === 'left' ? 'left' : 'right']: 0,
            top: 0,
            width: '40%',
            height: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            pointerEvents: 'none',
            transition: 'opacity 0.1s ease',
          }}
        />
      )}
    </div>
  );
}

/**
 * Hook for using video gestures programmatically
 */
export function useVideoGestures(
  onGesture: (gesture: VideoGesture) => void,
  options?: Partial<GestureHandlerOptions>
) {
  const gestureOptions: GestureHandlerOptions = {
    ...DEFAULT_GESTURE_OPTIONS,
    ...options,
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case ' ':
      case 'k':
        e.preventDefault();
        onGesture('tap-center');
        break;
      case 'ArrowLeft':
      case 'j':
        e.preventDefault();
        onGesture('hold-left');
        break;
      case 'ArrowRight':
      case 'l':
        e.preventDefault();
        onGesture('hold-right');
        break;
      case 'ArrowUp':
        e.preventDefault();
        onGesture('swipe-up');
        break;
      case 'ArrowDown':
        e.preventDefault();
        onGesture('swipe-down');
        break;
      case 'f':
        e.preventDefault();
        onGesture('double-tap');
        break;
    }
  }, [onGesture]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { gestureOptions };
}

export default VideoGestureHandler;
