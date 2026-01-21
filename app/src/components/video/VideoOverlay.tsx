/**
 * VideoOverlay Component
 * Hidden video player that syncs with TTS and karaoke
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatedPage, VideoGesture } from '@/lib/video/types';
import { useVideoSync } from '@/lib/video/useVideoSync';
import { useVideoCache } from '@/lib/video/useVideoCache';

interface VideoOverlayProps {
  /** Page with video segments */
  page?: AnimatedPage | null;
  /** Whether video panel is visible */
  isVisible: boolean;
  /** Toggle visibility callback */
  onVisibilityChange?: (visible: boolean) => void;
  /** Callback when word changes (for karaoke sync) */
  onWordChange?: (wordIndex: number) => void;
  /** Sync mode */
  syncMode?: 'tts' | 'manual' | 'video-only';
  /** External TTS time for sync (in ms) */
  ttsCurrentTime?: number;
  /** Whether TTS is playing */
  ttsIsPlaying?: boolean;
  /** Custom class name */
  className?: string;
  /** Brass play button style */
  showPlayIndicator?: boolean;
}

export function VideoOverlay({
  page,
  isVisible,
  onVisibilityChange,
  onWordChange,
  syncMode = 'manual',
  ttsCurrentTime,
  ttsIsPlaying,
  className = '',
  showPlayIndicator = true,
}: VideoOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);

  const { getVideoUrl } = useVideoCache();

  const {
    videoRef,
    playbackState,
    syncState,
    hasVideo,
    currentSegment,
    play,
    pause,
    togglePlayPause,
    seekTo,
    skip,
    handleGesture,
    syncFromTTS,
    setSyncMode,
  } = useVideoSync({
    page,
    autoPlay: false,
    mode: syncMode,
    onWordChange,
    onError: (error) => console.error('Video error:', error),
  });

  // Sync from TTS when in TTS mode
  useEffect(() => {
    if (syncMode === 'tts' && ttsCurrentTime !== undefined) {
      syncFromTTS(ttsCurrentTime);
    }
  }, [syncMode, ttsCurrentTime, syncFromTTS]);

  // Play/pause based on TTS state
  useEffect(() => {
    if (syncMode === 'tts') {
      if (ttsIsPlaying && !playbackState.isPlaying) {
        play();
      } else if (!ttsIsPlaying && playbackState.isPlaying) {
        pause();
      }
    }
  }, [syncMode, ttsIsPlaying, playbackState.isPlaying, play, pause]);

  // Update sync mode when prop changes
  useEffect(() => {
    setSyncMode(syncMode);
  }, [syncMode, setSyncMode]);

  // Load video URL when segment changes
  useEffect(() => {
    if (!currentSegment || !page) {
      setCurrentVideoUrl(null);
      return;
    }

    const loadVideoUrl = async () => {
      setIsLoading(true);
      try {
        // Get URL from cache or use remote
        const url = await getVideoUrl(currentSegment, page.chapterId);
        setCurrentVideoUrl(url);
      } catch (error) {
        console.error('Failed to load video URL:', error);
        // Fallback to direct URL
        setCurrentVideoUrl(currentSegment.videoUrl);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideoUrl();
  }, [currentSegment, page, getVideoUrl]);

  // Update video source when URL changes
  useEffect(() => {
    if (videoRef.current && currentVideoUrl) {
      videoRef.current.src = currentVideoUrl;
      if (playbackState.isPlaying) {
        videoRef.current.play().catch(console.error);
      }
    }
  }, [currentVideoUrl, videoRef, playbackState.isPlaying]);

  // Handle visibility change
  const handleToggleVisibility = useCallback(() => {
    const newVisibility = !isVisible;
    onVisibilityChange?.(newVisibility);
  }, [isVisible, onVisibilityChange]);

  // Handle gesture from child component
  const handleVideoGesture = useCallback((gesture: VideoGesture) => {
    handleGesture(gesture);

    // Special handling for visibility gestures
    if (gesture === 'swipe-up') {
      onVisibilityChange?.(false);
    } else if (gesture === 'swipe-down') {
      onVisibilityChange?.(true);
    }
  }, [handleGesture, onVisibilityChange]);

  // Don't render if no video content
  if (!hasVideo) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`video-overlay ${className}`}
      style={{
        width: '100%',
        overflow: 'hidden',
        transition: 'height 0.3s ease, opacity 0.3s ease',
        height: isVisible ? 'auto' : '0',
        opacity: isVisible ? 1 : 0,
        position: 'relative',
      }}
    >
      {/* Video Container - 16:9 Aspect Ratio */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '56.25%', // 16:9 aspect ratio
          backgroundColor: '#000',
        }}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          muted
          playsInline
          preload="auto"
        />

        {/* Loading Overlay */}
        {(isLoading || playbackState.isBuffering) && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                border: '3px solid rgba(255, 255, 255, 0.3)',
                borderTopColor: '#C4A265',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
          </div>
        )}

        {/* Play/Pause Indicator (center tap area) */}
        {showPlayIndicator && !playbackState.isPlaying && !isLoading && (
          <div
            onClick={togglePlayPause}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 60,
              height: 60,
              borderRadius: '50%',
              backgroundColor: 'rgba(196, 162, 101, 0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* Brass Play Triangle */}
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '18px solid #1a1a1a',
                borderTop: '12px solid transparent',
                borderBottom: '12px solid transparent',
                marginLeft: 4,
              }}
            />
          </div>
        )}

        {/* Gesture Handler Overlay */}
        <VideoGestureOverlay onGesture={handleVideoGesture} />

        {/* Error Overlay */}
        {playbackState.error && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: '#ff6b6b',
              fontSize: 14,
              padding: 20,
              textAlign: 'center',
            }}
          >
            {playbackState.error}
          </div>
        )}
      </div>

      {/* CSS Animation for spinner */}
      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Gesture Overlay Component
 * Handles touch gestures for video control
 */
interface VideoGestureOverlayProps {
  onGesture: (gesture: VideoGesture) => void;
}

function VideoGestureOverlay({ onGesture }: VideoGestureOverlayProps) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number; time: number } | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [holdZone, setHoldZone] = useState<'left' | 'right' | null>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTapRef = useRef<number>(0);

  const HOLD_DURATION = 300;
  const SWIPE_THRESHOLD = 50;
  const DOUBLE_TAP_TIMEOUT = 300;
  const LEFT_ZONE_WIDTH = 0.4;
  const RIGHT_ZONE_WIDTH = 0.4;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const relativeX = x / rect.width;

    setTouchStart({
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    });

    // Determine zone for hold
    let zone: 'left' | 'right' | null = null;
    if (relativeX < LEFT_ZONE_WIDTH) {
      zone = 'left';
    } else if (relativeX > 1 - RIGHT_ZONE_WIDTH) {
      zone = 'right';
    }

    setHoldZone(zone);

    // Start hold timer
    if (zone) {
      holdTimerRef.current = setTimeout(() => {
        setIsHolding(true);

        // Start continuous seek
        holdIntervalRef.current = setInterval(() => {
          if (zone === 'left') {
            onGesture('hold-left');
          } else {
            onGesture('hold-right');
          }
        }, 200);
      }, HOLD_DURATION);
    }
  }, [onGesture]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    // Clear hold timers
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }

    if (!touchStart) {
      setIsHolding(false);
      setHoldZone(null);
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const elapsed = Date.now() - touchStart.time;

    // If was holding, don't process as tap/swipe
    if (isHolding) {
      setIsHolding(false);
      setHoldZone(null);
      setTouchStart(null);
      return;
    }

    // Check for swipe
    if (Math.abs(deltaY) > SWIPE_THRESHOLD && Math.abs(deltaY) > Math.abs(deltaX)) {
      if (deltaY < 0) {
        onGesture('swipe-up');
      } else {
        onGesture('swipe-down');
      }
    } else if (elapsed < HOLD_DURATION) {
      // Check for double tap
      const now = Date.now();
      if (now - lastTapRef.current < DOUBLE_TAP_TIMEOUT) {
        onGesture('double-tap');
        lastTapRef.current = 0;
      } else {
        // Single tap - only in center zone
        const rect = e.currentTarget.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const relativeX = x / rect.width;

        if (relativeX >= LEFT_ZONE_WIDTH && relativeX <= 1 - RIGHT_ZONE_WIDTH) {
          onGesture('tap-center');
        }

        lastTapRef.current = now;
      }
    }

    setTouchStart(null);
    setIsHolding(false);
    setHoldZone(null);
  }, [touchStart, isHolding, onGesture]);

  const handleTouchMove = useCallback(() => {
    // Cancel hold if user moves
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        touchAction: 'none',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchMove}
    >
      {/* Visual feedback for hold zones */}
      {isHolding && holdZone === 'left' && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '40%',
            height: '100%',
            backgroundColor: 'rgba(196, 162, 101, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: 24, color: '#fff' }}>⏪</span>
        </div>
      )}
      {isHolding && holdZone === 'right' && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: '40%',
            height: '100%',
            backgroundColor: 'rgba(196, 162, 101, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: 24, color: '#fff' }}>⏩</span>
        </div>
      )}
    </div>
  );
}

export default VideoOverlay;
