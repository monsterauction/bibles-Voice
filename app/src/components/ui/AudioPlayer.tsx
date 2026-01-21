'use client';

/**
 * BiblesVoice Audio Player UI
 * Custom brass/gold controls matching the app design
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';

type RepeatMode = 'off' | 'all' | 'one';

interface AudioPlayerProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  playbackRate: number;
  onPlaybackRateChange: (rate: number) => void;
  repeatMode?: RepeatMode;
  onRepeatModeChange?: (mode: RepeatMode) => void;
  sleepTimer?: number | null; // minutes remaining, null = off
  onSleepTimerChange?: (minutes: number | null) => void;
  volume?: number; // 0-1
  onVolumeChange?: (volume: number) => void;
  title?: string;
  subtitle?: string;
}

const PLAYBACK_RATES = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
const SLEEP_TIMER_OPTIONS = [null, 5, 10, 15, 30, 45, 60]; // minutes

export function AudioPlayer({
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  currentTime,
  duration,
  onSeek,
  playbackRate,
  onPlaybackRateChange,
  repeatMode = 'off',
  onRepeatModeChange,
  sleepTimer = null,
  onSleepTimerChange,
  volume = 1,
  onVolumeChange,
  title,
  subtitle,
}: AudioPlayerProps) {
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    if (!seconds || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle progress bar click
  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    onSeek(percentage * duration);
  }, [duration, onSeek]);

  // Calculate progress percentage
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Cycle through playback rates
  const cyclePlaybackRate = () => {
    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextIndex = (currentIndex + 1) % PLAYBACK_RATES.length;
    onPlaybackRateChange(PLAYBACK_RATES[nextIndex]);
  };

  // Cycle through repeat modes
  const cycleRepeatMode = () => {
    if (!onRepeatModeChange) return;
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    onRepeatModeChange(modes[nextIndex]);
  };

  // Cycle through sleep timer options
  const cycleSleepTimer = () => {
    if (!onSleepTimerChange) return;
    const currentIndex = SLEEP_TIMER_OPTIONS.indexOf(sleepTimer);
    const nextIndex = (currentIndex + 1) % SLEEP_TIMER_OPTIONS.length;
    onSleepTimerChange(SLEEP_TIMER_OPTIONS[nextIndex]);
  };

  // Get repeat icon opacity based on mode
  const getRepeatIndicator = () => {
    if (repeatMode === 'off') return null;
    return repeatMode === 'one' ? '1' : '';
  };

  return (
    <div className="audio-player">
      {/* Title area */}
      {(title || subtitle) && (
        <div className="player-info">
          {title && <div className="player-title">{title}</div>}
          {subtitle && <div className="player-subtitle">{subtitle}</div>}
        </div>
      )}

      {/* Progress bar */}
      <div className="progress-container">
        <span className="time-display">{formatTime(currentTime)}</span>
        <div
          ref={progressRef}
          className="progress-bar"
          onClick={handleProgressClick}
        >
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
          <div
            className="progress-thumb"
            style={{ left: `${progressPercent}%` }}
          />
        </div>
        <span className="time-display">{formatTime(duration)}</span>
      </div>

      {/* Controls */}
      <div className="player-controls">
        {/* Repeat button */}
        <button
          className={`control-btn ${repeatMode !== 'off' ? 'active' : ''}`}
          onClick={cycleRepeatMode}
          title={`Repeat: ${repeatMode}`}
        >
          <div className="icon-with-badge">
            <Image
              src="/images/icons/repeat.png"
              alt="Repeat"
              width={24}
              height={24}
              style={{ opacity: repeatMode === 'off' ? 0.5 : 1 }}
            />
            {repeatMode === 'one' && <span className="badge">1</span>}
          </div>
        </button>

        {/* Previous */}
        <button className="control-btn" onClick={onPrevious} title="Previous">
          <Image
            src="/images/icons/prev.png"
            alt="Previous"
            width={28}
            height={28}
          />
        </button>

        {/* Play/Pause */}
        <button
          className="control-btn play-btn"
          onClick={onPlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          <Image
            src={isPlaying ? '/images/icons/pause.png' : '/images/icons/play.png'}
            alt={isPlaying ? 'Pause' : 'Play'}
            width={40}
            height={40}
          />
        </button>

        {/* Next */}
        <button className="control-btn" onClick={onNext} title="Next">
          <Image
            src="/images/icons/next.png"
            alt="Next"
            width={28}
            height={28}
          />
        </button>

        {/* Speed button */}
        <button
          className="control-btn speed-btn"
          onClick={cyclePlaybackRate}
          title={`Speed: ${playbackRate}x`}
        >
          <span className="speed-label">{playbackRate}x</span>
        </button>
      </div>

      {/* Secondary controls row */}
      <div className="secondary-controls">
        {/* Sleep Timer */}
        <button
          className={`secondary-btn ${sleepTimer ? 'active' : ''}`}
          onClick={cycleSleepTimer}
          title={sleepTimer ? `Sleep in ${sleepTimer}m` : 'Sleep Timer'}
        >
          <Image
            src="/images/icons/sleep-timer.png"
            alt="Sleep Timer"
            width={20}
            height={20}
            style={{ opacity: sleepTimer ? 1 : 0.6 }}
          />
          {sleepTimer && <span className="timer-label">{sleepTimer}m</span>}
        </button>

        {/* Volume */}
        <div className="volume-control">
          <button
            className="secondary-btn"
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
            title="Volume"
          >
            <Image
              src="/images/icons/volume.png"
              alt="Volume"
              width={20}
              height={20}
            />
          </button>
          {showVolumeSlider && onVolumeChange && (
            <div className="volume-slider-popup">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="volume-slider"
              />
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .audio-player {
          background: linear-gradient(180deg, rgba(35, 35, 45, 0.98) 0%, rgba(25, 25, 35, 0.98) 100%);
          padding: 12px 16px 16px;
          border-top: 1px solid rgba(192, 168, 96, 0.2);
        }

        .player-info {
          text-align: center;
          margin-bottom: 8px;
        }

        .player-title {
          color: var(--theme-text, #F5EBD7);
          font-family: var(--font-ui);
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .player-subtitle {
          color: var(--theme-text-muted, #A89880);
          font-size: 12px;
          margin-top: 2px;
        }

        .progress-container {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .time-display {
          color: var(--theme-text-muted, #A89880);
          font-size: 11px;
          font-family: var(--font-ui);
          min-width: 35px;
        }

        .time-display:last-child {
          text-align: right;
        }

        .progress-bar {
          flex: 1;
          height: 4px;
          background: rgba(192, 168, 96, 0.2);
          border-radius: 2px;
          cursor: pointer;
          position: relative;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--theme-primary, #C0A860) 0%, #E8D5A0 100%);
          border-radius: 2px;
          transition: width 0.1s linear;
        }

        .progress-thumb {
          position: absolute;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 12px;
          height: 12px;
          background: var(--theme-primary, #C0A860);
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          transition: left 0.1s linear;
        }

        .progress-bar:hover .progress-thumb {
          width: 14px;
          height: 14px;
        }

        .player-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .control-btn {
          width: 44px;
          height: 44px;
          background: none;
          border: none;
          cursor: pointer;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .control-btn:hover {
          background: rgba(192, 168, 96, 0.15);
        }

        .control-btn:active {
          transform: scale(0.95);
        }

        .play-btn {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, rgba(192, 168, 96, 0.2) 0%, rgba(192, 168, 96, 0.1) 100%);
          border: 1px solid rgba(192, 168, 96, 0.3);
          margin: 0 8px;
        }

        .play-btn:hover {
          background: linear-gradient(135deg, rgba(192, 168, 96, 0.3) 0%, rgba(192, 168, 96, 0.15) 100%);
          border-color: rgba(192, 168, 96, 0.5);
        }

        .speed-btn {
          width: auto;
          padding: 0 12px;
          border-radius: 16px;
          background: rgba(192, 168, 96, 0.1);
          border: 1px solid rgba(192, 168, 96, 0.2);
        }

        .speed-label {
          color: var(--theme-primary, #C0A860);
          font-family: var(--font-ui);
          font-size: 12px;
          font-weight: 600;
        }

        .control-btn.active {
          background: rgba(192, 168, 96, 0.2);
        }

        .icon-with-badge {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .badge {
          position: absolute;
          bottom: -2px;
          right: -2px;
          background: var(--theme-primary, #C0A860);
          color: #1a1a2e;
          font-size: 9px;
          font-weight: 700;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .secondary-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid rgba(192, 168, 96, 0.1);
        }

        .secondary-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 12px;
          transition: all 0.2s ease;
        }

        .secondary-btn:hover {
          background: rgba(192, 168, 96, 0.1);
        }

        .secondary-btn.active {
          background: rgba(192, 168, 96, 0.15);
        }

        .timer-label {
          color: var(--theme-primary, #C0A860);
          font-family: var(--font-ui);
          font-size: 11px;
          font-weight: 500;
        }

        .volume-control {
          position: relative;
        }

        .volume-slider-popup {
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(35, 35, 45, 0.98);
          padding: 12px 8px;
          border-radius: 8px;
          border: 1px solid rgba(192, 168, 96, 0.2);
          margin-bottom: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .volume-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 80px;
          height: 4px;
          background: rgba(192, 168, 96, 0.2);
          border-radius: 2px;
          outline: none;
        }

        .volume-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          background: var(--theme-primary, #C0A860);
          border-radius: 50%;
          cursor: pointer;
        }

        .volume-slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          background: var(--theme-primary, #C0A860);
          border-radius: 50%;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
}

/**
 * Mini player for collapsed state
 */
interface MiniPlayerProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  title?: string;
  progress: number; // 0-100
  onExpand: () => void;
}

export function MiniPlayer({
  isPlaying,
  onPlayPause,
  title,
  progress,
  onExpand,
}: MiniPlayerProps) {
  return (
    <div className="mini-player" onClick={onExpand}>
      <div className="mini-progress" style={{ width: `${progress}%` }} />

      <div className="mini-content">
        <span className="mini-title">{title || 'Now Playing'}</span>
        <button
          className="mini-play-btn"
          onClick={(e) => {
            e.stopPropagation();
            onPlayPause();
          }}
        >
          <Image
            src={isPlaying ? '/images/icons/pause.png' : '/images/icons/play.png'}
            alt={isPlaying ? 'Pause' : 'Play'}
            width={24}
            height={24}
          />
        </button>
      </div>

      <style jsx>{`
        .mini-player {
          height: 48px;
          background: linear-gradient(180deg, rgba(35, 35, 45, 0.98) 0%, rgba(25, 25, 35, 0.98) 100%);
          border-top: 1px solid rgba(192, 168, 96, 0.2);
          position: relative;
          cursor: pointer;
        }

        .mini-progress {
          position: absolute;
          top: 0;
          left: 0;
          height: 2px;
          background: var(--theme-primary, #C0A860);
          transition: width 0.1s linear;
        }

        .mini-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          padding: 0 12px 0 16px;
        }

        .mini-title {
          color: var(--theme-text, #F5EBD7);
          font-family: var(--font-ui);
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
          margin-right: 12px;
        }

        .mini-play-btn {
          width: 36px;
          height: 36px;
          background: rgba(192, 168, 96, 0.1);
          border: 1px solid rgba(192, 168, 96, 0.2);
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .mini-play-btn:hover {
          background: rgba(192, 168, 96, 0.2);
        }
      `}</style>
    </div>
  );
}
