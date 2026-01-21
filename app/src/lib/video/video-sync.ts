/**
 * Video Sync Engine
 * Synchronizes video playback with karaoke highlighting and TTS
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import {
  VideoSegment,
  AnimatedPage,
  VideoPlaybackState,
  VideoSyncState,
  VideoGesture,
  GestureHandlerOptions,
  DEFAULT_GESTURE_OPTIONS,
} from './types';

/**
 * Callback types for sync events
 */
export interface VideoSyncCallbacks {
  onWordChange?: (wordIndex: number) => void;
  onSegmentChange?: (segment: VideoSegment, index: number) => void;
  onPlaybackStateChange?: (state: VideoPlaybackState) => void;
  onSyncStateChange?: (state: VideoSyncState) => void;
  onGesture?: (gesture: VideoGesture) => void;
  onError?: (error: string) => void;
}

/**
 * VideoSyncEngine - Core sync logic for video/karaoke/TTS
 */
export class VideoSyncEngine {
  private videoElement: HTMLVideoElement | null = null;
  private page: AnimatedPage | null = null;
  private callbacks: VideoSyncCallbacks = {};
  private gestureOptions: GestureHandlerOptions = DEFAULT_GESTURE_OPTIONS;

  private playbackState: VideoPlaybackState = {
    isPlaying: false,
    isVisible: false,
    currentTime: 0,
    duration: 0,
    activeSegment: null,
    activeSegmentIndex: -1,
    isBuffering: false,
    playbackRate: 1.0,
    isMuted: true, // Always muted - TTS provides audio
    error: null,
  };

  private syncState: VideoSyncState = {
    currentWordIndex: 0,
    isSyncing: false,
    mode: 'manual',
    ttsControlled: false,
  };

  // Timing data for word sync
  private wordTimings: Array<{ startTime: number; endTime: number }> = [];
  private animationFrameId: number | null = null;

  constructor(callbacks?: VideoSyncCallbacks) {
    if (callbacks) {
      this.callbacks = callbacks;
    }
  }

  /**
   * Initialize with video element and page data
   */
  initialize(
    videoElement: HTMLVideoElement,
    page: AnimatedPage,
    callbacks?: VideoSyncCallbacks
  ): void {
    this.videoElement = videoElement;
    this.page = page;

    if (callbacks) {
      this.callbacks = { ...this.callbacks, ...callbacks };
    }

    // Configure video element
    this.videoElement.muted = true;
    this.videoElement.playsInline = true;

    // Set up event listeners
    this.setupVideoListeners();

    // Calculate word timings based on segments
    this.calculateWordTimings();

    // Reset state
    this.playbackState = {
      ...this.playbackState,
      activeSegment: page.segments[0] || null,
      activeSegmentIndex: page.segments.length > 0 ? 0 : -1,
      duration: page.totalDuration,
    };

    this.notifyPlaybackState();
  }

  /**
   * Set up video element event listeners
   */
  private setupVideoListeners(): void {
    if (!this.videoElement) return;

    this.videoElement.addEventListener('play', this.handleVideoPlay);
    this.videoElement.addEventListener('pause', this.handleVideoPause);
    this.videoElement.addEventListener('timeupdate', this.handleTimeUpdate);
    this.videoElement.addEventListener('waiting', this.handleBuffering);
    this.videoElement.addEventListener('canplay', this.handleCanPlay);
    this.videoElement.addEventListener('error', this.handleVideoError);
    this.videoElement.addEventListener('ended', this.handleVideoEnded);
  }

  /**
   * Remove video element event listeners
   */
  private removeVideoListeners(): void {
    if (!this.videoElement) return;

    this.videoElement.removeEventListener('play', this.handleVideoPlay);
    this.videoElement.removeEventListener('pause', this.handleVideoPause);
    this.videoElement.removeEventListener('timeupdate', this.handleTimeUpdate);
    this.videoElement.removeEventListener('waiting', this.handleBuffering);
    this.videoElement.removeEventListener('canplay', this.handleCanPlay);
    this.videoElement.removeEventListener('error', this.handleVideoError);
    this.videoElement.removeEventListener('ended', this.handleVideoEnded);
  }

  /**
   * Calculate word timings from segments
   * Each segment covers a range of words with known duration
   */
  private calculateWordTimings(): void {
    if (!this.page) return;

    this.wordTimings = [];
    let cumulativeTime = 0;

    for (const segment of this.page.segments) {
      const wordCount = segment.endWord - segment.startWord + 1;
      const timePerWord = segment.videoDuration / wordCount;

      for (let i = segment.startWord; i <= segment.endWord; i++) {
        const wordIndex = i;
        const startTime = cumulativeTime + (i - segment.startWord) * timePerWord;
        const endTime = startTime + timePerWord;

        // Ensure array is large enough
        while (this.wordTimings.length <= wordIndex) {
          this.wordTimings.push({ startTime: 0, endTime: 0 });
        }

        this.wordTimings[wordIndex] = { startTime, endTime };
      }

      cumulativeTime += segment.videoDuration;
    }
  }

  /**
   * Event handlers
   */
  private handleVideoPlay = (): void => {
    this.playbackState.isPlaying = true;
    this.notifyPlaybackState();
    this.startSyncLoop();
  };

  private handleVideoPause = (): void => {
    this.playbackState.isPlaying = false;
    this.notifyPlaybackState();
    this.stopSyncLoop();
  };

  private handleTimeUpdate = (): void => {
    if (!this.videoElement) return;

    const currentTimeMs = this.videoElement.currentTime * 1000;
    this.playbackState.currentTime = currentTimeMs;

    // Update current segment
    this.updateCurrentSegment(currentTimeMs);

    // Update word index for karaoke sync
    this.updateWordIndex(currentTimeMs);

    this.notifyPlaybackState();
  };

  private handleBuffering = (): void => {
    this.playbackState.isBuffering = true;
    this.notifyPlaybackState();
  };

  private handleCanPlay = (): void => {
    this.playbackState.isBuffering = false;
    this.notifyPlaybackState();
  };

  private handleVideoError = (): void => {
    const error = this.videoElement?.error;
    this.playbackState.error = error?.message || 'Video playback error';
    this.callbacks.onError?.(this.playbackState.error);
    this.notifyPlaybackState();
  };

  private handleVideoEnded = (): void => {
    this.playbackState.isPlaying = false;

    // Check if there are more segments
    if (this.page && this.playbackState.activeSegmentIndex < this.page.segments.length - 1) {
      // Auto-advance to next segment
      this.playSegment(this.playbackState.activeSegmentIndex + 1);
    } else {
      // Video complete
      this.stopSyncLoop();
      this.notifyPlaybackState();
    }
  };

  /**
   * Update current segment based on time
   */
  private updateCurrentSegment(currentTimeMs: number): void {
    if (!this.page) return;

    let cumulativeTime = 0;
    for (let i = 0; i < this.page.segments.length; i++) {
      const segment = this.page.segments[i];
      if (
        currentTimeMs >= cumulativeTime &&
        currentTimeMs < cumulativeTime + segment.videoDuration
      ) {
        if (this.playbackState.activeSegmentIndex !== i) {
          this.playbackState.activeSegmentIndex = i;
          this.playbackState.activeSegment = segment;
          this.callbacks.onSegmentChange?.(segment, i);
        }
        return;
      }
      cumulativeTime += segment.videoDuration;
    }
  }

  /**
   * Update word index for karaoke highlighting
   */
  private updateWordIndex(currentTimeMs: number): void {
    for (let i = 0; i < this.wordTimings.length; i++) {
      const timing = this.wordTimings[i];
      if (currentTimeMs >= timing.startTime && currentTimeMs < timing.endTime) {
        if (this.syncState.currentWordIndex !== i) {
          this.syncState.currentWordIndex = i;
          this.callbacks.onWordChange?.(i);
          this.notifySyncState();
        }
        return;
      }
    }
  }

  /**
   * Start the sync animation loop for smooth updates
   */
  private startSyncLoop(): void {
    if (this.animationFrameId !== null) return;

    this.syncState.isSyncing = true;
    this.notifySyncState();

    const loop = () => {
      if (this.videoElement && this.playbackState.isPlaying) {
        const currentTimeMs = this.videoElement.currentTime * 1000;
        this.updateWordIndex(currentTimeMs);
      }
      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  /**
   * Stop the sync animation loop
   */
  private stopSyncLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.syncState.isSyncing = false;
    this.notifySyncState();
  }

  /**
   * Notification helpers
   */
  private notifyPlaybackState(): void {
    this.callbacks.onPlaybackStateChange?.({ ...this.playbackState });
  }

  private notifySyncState(): void {
    this.callbacks.onSyncStateChange?.({ ...this.syncState });
  }

  // ============ PUBLIC API ============

  /**
   * Play/pause toggle
   */
  togglePlayPause(): void {
    if (!this.videoElement) return;

    if (this.playbackState.isPlaying) {
      this.videoElement.pause();
    } else {
      this.videoElement.play().catch((err) => {
        this.playbackState.error = err.message;
        this.callbacks.onError?.(err.message);
      });
    }
  }

  /**
   * Play video
   */
  play(): void {
    if (!this.videoElement) return;

    this.videoElement.play().catch((err) => {
      this.playbackState.error = err.message;
      this.callbacks.onError?.(err.message);
    });
  }

  /**
   * Pause video
   */
  pause(): void {
    if (!this.videoElement) return;
    this.videoElement.pause();
  }

  /**
   * Play a specific segment by index
   */
  playSegment(segmentIndex: number): void {
    if (!this.page || !this.videoElement) return;

    const segment = this.page.segments[segmentIndex];
    if (!segment) return;

    // Calculate start time for this segment
    let startTime = 0;
    for (let i = 0; i < segmentIndex; i++) {
      startTime += this.page.segments[i].videoDuration;
    }

    // Load the segment's video
    this.videoElement.src = segment.videoUrl;
    this.videoElement.currentTime = 0;

    this.playbackState.activeSegment = segment;
    this.playbackState.activeSegmentIndex = segmentIndex;
    this.playbackState.currentTime = startTime;

    this.notifyPlaybackState();
    this.callbacks.onSegmentChange?.(segment, segmentIndex);

    // Auto-play
    this.play();
  }

  /**
   * Seek to specific time in milliseconds
   */
  seekTo(timeMs: number): void {
    if (!this.videoElement || !this.page) return;

    // Find which segment contains this time
    let cumulativeTime = 0;
    for (let i = 0; i < this.page.segments.length; i++) {
      const segment = this.page.segments[i];
      if (timeMs < cumulativeTime + segment.videoDuration) {
        // Seek within this segment
        const segmentTime = timeMs - cumulativeTime;
        this.videoElement.currentTime = segmentTime / 1000;
        this.playbackState.currentTime = timeMs;
        this.updateCurrentSegment(timeMs);
        this.updateWordIndex(timeMs);
        this.notifyPlaybackState();
        return;
      }
      cumulativeTime += segment.videoDuration;
    }
  }

  /**
   * Seek to specific word index
   */
  seekToWord(wordIndex: number): void {
    if (wordIndex < 0 || wordIndex >= this.wordTimings.length) return;

    const timing = this.wordTimings[wordIndex];
    this.seekTo(timing.startTime);
  }

  /**
   * Skip forward/backward by milliseconds
   */
  skip(deltaMs: number): void {
    const newTime = this.playbackState.currentTime + deltaMs;
    this.seekTo(Math.max(0, Math.min(newTime, this.playbackState.duration)));
  }

  /**
   * Set playback rate
   */
  setPlaybackRate(rate: number): void {
    if (!this.videoElement) return;

    this.videoElement.playbackRate = rate;
    this.playbackState.playbackRate = rate;
    this.notifyPlaybackState();
  }

  /**
   * Show/hide video panel
   */
  setVisible(visible: boolean): void {
    this.playbackState.isVisible = visible;
    this.notifyPlaybackState();
  }

  /**
   * Toggle visibility
   */
  toggleVisibility(): void {
    this.setVisible(!this.playbackState.isVisible);
  }

  /**
   * Set sync mode
   */
  setSyncMode(mode: 'tts' | 'manual' | 'video-only'): void {
    this.syncState.mode = mode;
    this.syncState.ttsControlled = mode === 'tts';
    this.notifySyncState();
  }

  /**
   * Sync video position from external source (e.g., TTS)
   * Used when TTS is driving the sync
   */
  syncFromExternal(timeMs: number): void {
    if (this.syncState.mode !== 'tts') return;

    this.playbackState.currentTime = timeMs;
    this.updateCurrentSegment(timeMs);
    this.updateWordIndex(timeMs);

    // Sync video position if playing
    if (this.videoElement && this.playbackState.isPlaying) {
      // Find correct segment and position
      let cumulativeTime = 0;
      for (const segment of this.page?.segments || []) {
        if (timeMs < cumulativeTime + segment.videoDuration) {
          const segmentTime = timeMs - cumulativeTime;
          this.videoElement.currentTime = segmentTime / 1000;
          break;
        }
        cumulativeTime += segment.videoDuration;
      }
    }
  }

  /**
   * Get current playback state
   */
  getPlaybackState(): VideoPlaybackState {
    return { ...this.playbackState };
  }

  /**
   * Get current sync state
   */
  getSyncState(): VideoSyncState {
    return { ...this.syncState };
  }

  /**
   * Get current page
   */
  getCurrentPage(): AnimatedPage | null {
    return this.page;
  }

  /**
   * Handle gesture
   */
  handleGesture(gesture: VideoGesture): void {
    this.callbacks.onGesture?.(gesture);

    switch (gesture) {
      case 'tap-center':
        this.togglePlayPause();
        break;
      case 'hold-left':
        // Rewind at 2x speed (handled by gesture handler calling skip repeatedly)
        this.skip(-2000);
        break;
      case 'hold-right':
        // Fast forward at 2x speed
        this.skip(2000);
        break;
      case 'swipe-up':
        this.setVisible(false);
        break;
      case 'swipe-down':
        this.setVisible(true);
        break;
      case 'double-tap':
        // Toggle fullscreen - handled by component
        break;
    }
  }

  /**
   * Clean up
   */
  destroy(): void {
    this.stopSyncLoop();
    this.removeVideoListeners();
    this.videoElement = null;
    this.page = null;
    this.wordTimings = [];
    this.callbacks = {};
  }
}

// Singleton instance
let videoSyncEngine: VideoSyncEngine | null = null;

export function getVideoSyncEngine(): VideoSyncEngine {
  if (!videoSyncEngine) {
    videoSyncEngine = new VideoSyncEngine();
  }
  return videoSyncEngine;
}

export function createVideoSyncEngine(callbacks?: VideoSyncCallbacks): VideoSyncEngine {
  return new VideoSyncEngine(callbacks);
}
