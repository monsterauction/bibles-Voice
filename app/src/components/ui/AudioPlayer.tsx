'use client';

import React, { useState, useRef, useCallback } from 'react';
import Image from 'next/image';

type RepeatMode = 'off' | 'all' | 'one';

// ChatGPT brass icon paths for audio player
const PLAYER_ICONS = {
  play: '/images/icons/ChatGPT Image Jan 15, 2026, 01_11_32 AM.png',
  pause: '/images/icons/ChatGPT Image Jan 15, 2026, 01_38_31 AM.png',
  prev: '/images/icons/ChatGPT Image Jan 15, 2026, 01_41_28 AM.png',
  next: '/images/icons/ChatGPT Image Jan 15, 2026, 01_47_05 AM.png',
  sleep: '/images/icons/ChatGPT Image Jan 15, 2026, 02_05_51 AM.png',
  repeat: '/images/icons/ChatGPT Image Jan 15, 2026, 01_58_02 AM.png',
  speed: '/images/icons/ChatGPT Image Jan 15, 2026, 02_03_19 AM.png',
  volume: '/images/icons/ChatGPT Image Jan 15, 2026, 01_57_03 AM.png',
};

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
  sleepTimer?: number | null;
  onSleepTimerChange?: (minutes: number | null) => void;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  title?: string;
  subtitle?: string;
}

const PLAYBACK_RATES = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
const SLEEP_TIMER_OPTIONS: (number | null)[] = [null, 5, 10, 15, 30, 45, 60];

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
}: AudioPlayerProps) {
  const progressRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number) => {
    if (!seconds || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    onSeek(percentage * duration);
  }, [duration, onSeek]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const cyclePlaybackRate = () => {
    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextIndex = (currentIndex + 1) % PLAYBACK_RATES.length;
    onPlaybackRateChange(PLAYBACK_RATES[nextIndex]);
  };

  const cycleRepeatMode = () => {
    if (!onRepeatModeChange) return;
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    onRepeatModeChange(modes[nextIndex]);
  };

  const cycleSleepTimer = () => {
    if (!onSleepTimerChange) return;
    const currentIndex = SLEEP_TIMER_OPTIONS.indexOf(sleepTimer);
    const nextIndex = (currentIndex + 1) % SLEEP_TIMER_OPTIONS.length;
    onSleepTimerChange(SLEEP_TIMER_OPTIONS[nextIndex]);
  };

  return (
    <div className="audio-player">
      {/* Row 1: Controls - [Sleep][Repeat] | [Prev][PLAY][Next] | [Speed][Vol] */}
      <div className="player-row-1">
        <div className="player-extra">
          <button className="player-btn player-btn-small" onClick={cycleSleepTimer} title="Sleep Timer">
            <Image src={PLAYER_ICONS.sleep} alt="Sleep" width={26} height={26} unoptimized />
          </button>
          <button className="player-btn player-btn-small" onClick={cycleRepeatMode} title="Repeat">
            <Image
              src={PLAYER_ICONS.repeat}
              alt="Repeat"
              width={26}
              height={26}
              style={{ opacity: repeatMode === 'off' ? 0.6 : 1 }}
              unoptimized
            />
          </button>
        </div>

        <div className="player-controls">
          <button className="player-btn" onClick={onPrevious} title="Previous">
            <Image src={PLAYER_ICONS.prev} alt="Previous" width={32} height={32} unoptimized style={{ transform: 'scaleX(-1)' }} />
          </button>
          <button className="player-btn play-btn" onClick={onPlayPause} title={isPlaying ? 'Pause' : 'Play'}>
            <Image
              src={isPlaying ? PLAYER_ICONS.pause : PLAYER_ICONS.play}
              alt={isPlaying ? 'Pause' : 'Play'}
              width={24}
              height={24}
              unoptimized
            />
          </button>
          <button className="player-btn" onClick={onNext} title="Next">
            <Image src={PLAYER_ICONS.next} alt="Next" width={32} height={32} unoptimized />
          </button>
        </div>

        <div className="player-extra">
          <button className="player-btn player-btn-small" onClick={cyclePlaybackRate} title={`Speed: ${playbackRate}x`}>
            <Image src={PLAYER_ICONS.speed} alt="Speed" width={26} height={26} unoptimized />
          </button>
          <button className="player-btn player-btn-small" title="Volume">
            <Image src={PLAYER_ICONS.volume} alt="Volume" width={26} height={26} unoptimized />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar" ref={progressRef} onClick={handleProgressClick}>
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Time display */}
      <div className="player-time">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

export function MiniPlayer({
  isPlaying,
  onPlayPause,
  title,
  progress,
  onExpand,
}: {
  isPlaying: boolean;
  onPlayPause: () => void;
  title?: string;
  progress: number;
  onExpand: () => void;
}) {
  return (
    <div className="mini-player" onClick={onExpand}>
      <div className="mini-progress" style={{ width: `${progress}%` }} />
      <div className="mini-content">
        <span className="mini-title">{title || 'Now Playing'}</span>
        <button
          className="mini-play-btn"
          onClick={(e) => { e.stopPropagation(); onPlayPause(); }}
        >
          <Image
            src={isPlaying ? PLAYER_ICONS.pause : PLAYER_ICONS.play}
            alt={isPlaying ? 'Pause' : 'Play'}
            width={20}
            height={20}
            unoptimized
          />
        </button>
      </div>
    </div>
  );
}
