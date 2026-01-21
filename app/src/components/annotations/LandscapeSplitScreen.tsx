/**
 * LandscapeSplitScreen Component
 * Split-screen mode for Bible + Notepad when device is in landscape
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  NotepadPosition,
  SplitRatio,
  LandscapeSettings,
} from '@/lib/annotations/types';
import { AnnotationCanvas, AnnotationCanvasRef } from './AnnotationCanvas';
import { AnnotationToolbar } from './AnnotationToolbar';

interface LandscapeSplitScreenProps {
  // Reader content
  children: React.ReactNode;

  // Book/Page info
  bookId: string;
  bookTitle?: string;
  pageId: string;
  pageNumber: number;
  currentVerse?: string; // e.g., "Genesis 1:1"

  // Audio info (for timestamp tagging)
  audioCurrentTime?: number;
  isAudioPlaying?: boolean;

  // Audio controls
  onPlayPause?: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onRewind?: (seconds: number) => void;

  // Settings
  settings?: Partial<LandscapeSettings>;
  onSettingsChange?: (settings: LandscapeSettings) => void;

  className?: string;
}

const DEFAULT_SETTINGS: LandscapeSettings = {
  enabled: true,
  notepadPosition: 'right',
  splitRatio: '50-50',
  autoRotate: true,
  autoTagVerse: true,
  audioTimestamp: true,
};

export function LandscapeSplitScreen({
  children,
  bookId,
  bookTitle,
  pageId,
  pageNumber,
  currentVerse,
  audioCurrentTime,
  isAudioPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  onRewind,
  settings: propSettings,
  onSettingsChange,
  className = '',
}: LandscapeSplitScreenProps) {
  const [isLandscape, setIsLandscape] = useState(false);
  const [settings, setSettings] = useState<LandscapeSettings>({
    ...DEFAULT_SETTINGS,
    ...propSettings,
  });
  const [showSettings, setShowSettings] = useState(false);
  const canvasRef = useRef<AnnotationCanvasRef>(null);
  const notepadRef = useRef<HTMLDivElement>(null);

  // Detect orientation changes
  useEffect(() => {
    const checkOrientation = () => {
      const isLandscapeMode = window.innerWidth > window.innerHeight;
      setIsLandscape(isLandscapeMode && settings.enabled);
    };

    checkOrientation();

    // Listen for resize events
    window.addEventListener('resize', checkOrientation);

    // Also listen for orientation change on mobile
    if (screen.orientation) {
      screen.orientation.addEventListener('change', checkOrientation);
    }

    return () => {
      window.removeEventListener('resize', checkOrientation);
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', checkOrientation);
      }
    };
  }, [settings.enabled]);

  // Update settings
  const updateSettings = useCallback(
    (updates: Partial<LandscapeSettings>) => {
      const newSettings = { ...settings, ...updates };
      setSettings(newSettings);
      onSettingsChange?.(newSettings);
    },
    [settings, onSettingsChange]
  );

  // Get split percentages
  const getSplitPercentages = (): [number, number] => {
    switch (settings.splitRatio) {
      case '50-50':
        return [50, 50];
      case '60-40':
        return [60, 40];
      case '70-30':
        return [70, 30];
      default:
        return [50, 50];
    }
  };

  // Get notepad dimensions
  const [readerPercent, notepadPercent] = getSplitPercentages();

  // Auto-tag current note with verse reference
  const getAutoTag = useCallback(() => {
    const tags: string[] = [];

    if (settings.autoTagVerse && currentVerse) {
      tags.push(currentVerse);
    }

    if (settings.audioTimestamp && audioCurrentTime !== undefined && isAudioPlaying) {
      const minutes = Math.floor(audioCurrentTime / 60);
      const seconds = Math.floor(audioCurrentTime % 60);
      tags.push(`@${minutes}:${seconds.toString().padStart(2, '0')}`);
    }

    return tags.join(' ');
  }, [settings, currentVerse, audioCurrentTime, isAudioPlaying]);

  // If not in landscape mode, just render children
  if (!isLandscape) {
    return <>{children}</>;
  }

  // Render split-screen
  return (
    <div className={`landscape-split-screen h-screen flex ${className}`}>
      {/* Reader Side */}
      <div
        className={`reader-side relative overflow-hidden ${
          settings.notepadPosition === 'left' ? 'order-2' : 'order-1'
        }`}
        style={{ width: `${readerPercent}%` }}
      >
        {/* Reader Content */}
        <div className="h-full overflow-y-auto">{children}</div>

        {/* Divider with resize handle */}
        <div
          className={`absolute top-0 bottom-0 w-1 bg-[#c4a574]/30 cursor-col-resize ${
            settings.notepadPosition === 'left' ? 'left-0' : 'right-0'
          }`}
        />
      </div>

      {/* Notepad Side */}
      <div
        ref={notepadRef}
        className={`notepad-side relative bg-[#1a0f0a] flex flex-col ${
          settings.notepadPosition === 'left' ? 'order-1' : 'order-2'
        }`}
        style={{ width: `${notepadPercent}%` }}
      >
        {/* Notepad Header */}
        <div className="flex items-center justify-between p-2 border-b border-[#c4a574]/30">
          <h3 className="text-[#c4a574] text-sm font-medium">Notes</h3>
          <div className="flex items-center gap-2">
            {/* Auto-tag display */}
            {getAutoTag() && (
              <span className="text-[#c4a574]/60 text-xs bg-[#c4a574]/10 px-2 py-1 rounded">
                {getAutoTag()}
              </span>
            )}

            {/* Settings button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-[#c4a574] hover:text-white p-1 rounded"
              title="Notepad Settings"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="p-3 bg-[#2a1810] border-b border-[#c4a574]/30 space-y-3">
            {/* Position */}
            <div>
              <label className="text-[#c4a574] text-xs font-medium mb-1 block">
                Position
              </label>
              <div className="flex gap-2">
                {(['left', 'right'] as NotepadPosition[]).map((pos) => (
                  <button
                    key={pos}
                    onClick={() => updateSettings({ notepadPosition: pos })}
                    className={`px-3 py-1 rounded text-xs transition-colors ${
                      settings.notepadPosition === pos
                        ? 'bg-[#c4a574] text-[#1a0f0a]'
                        : 'text-[#c4a574] hover:bg-[#c4a574]/20'
                    }`}
                  >
                    {pos.charAt(0).toUpperCase() + pos.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Split Ratio */}
            <div>
              <label className="text-[#c4a574] text-xs font-medium mb-1 block">
                Split Ratio (Reader : Notes)
              </label>
              <div className="flex gap-2">
                {(['50-50', '60-40', '70-30'] as SplitRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => updateSettings({ splitRatio: ratio })}
                    className={`px-3 py-1 rounded text-xs transition-colors ${
                      settings.splitRatio === ratio
                        ? 'bg-[#c4a574] text-[#1a0f0a]'
                        : 'text-[#c4a574] hover:bg-[#c4a574]/20'
                    }`}
                  >
                    {ratio.replace('-', ':')}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto-tag toggles */}
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-[#c4a574] text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoTagVerse}
                  onChange={(e) => updateSettings({ autoTagVerse: e.target.checked })}
                  className="accent-[#c4a574]"
                />
                Auto-tag verse
              </label>
              <label className="flex items-center gap-2 text-[#c4a574] text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.audioTimestamp}
                  onChange={(e) =>
                    updateSettings({ audioTimestamp: e.target.checked })
                  }
                  className="accent-[#c4a574]"
                />
                Audio timestamp
              </label>
            </div>
          </div>
        )}

        {/* Canvas Area */}
        <div className="flex-1 relative">
          <AnnotationCanvas
            ref={canvasRef}
            bookId={bookId}
            bookTitle={bookTitle}
            pageId={`${pageId}_landscape_notes`}
            pageNumber={pageNumber}
            width={
              notepadRef.current?.clientWidth ||
              window.innerWidth * (notepadPercent / 100)
            }
            height={
              notepadRef.current?.clientHeight ||
              window.innerHeight - 120 // Subtract header and player
            }
          />
        </div>

        {/* Toolbar */}
        <AnnotationToolbar
          bookId={bookId}
          pageId={`${pageId}_landscape_notes`}
          pageNumber={pageNumber}
          position="bottom"
          compact={true}
        />
      </div>

      {/* Audio Player (always visible at bottom) */}
      {audioCurrentTime !== undefined && (
        <div className="absolute bottom-0 left-0 right-0 bg-[#2a1810]/95 backdrop-blur border-t border-[#c4a574]/30 p-2">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={onPrevious}
              className="text-[#c4a574] hover:text-white disabled:opacity-50"
              disabled={!onPrevious}
              title="Previous"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={onPlayPause}
              className="text-[#c4a574] hover:text-white disabled:opacity-50"
              disabled={!onPlayPause}
              title={isAudioPlaying ? 'Pause' : 'Play'}
            >
              {isAudioPlaying ? (
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button
              onClick={onNext}
              className="text-[#c4a574] hover:text-white disabled:opacity-50"
              disabled={!onNext}
              title="Next"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <span className="text-[#c4a574] text-sm ml-4">
              {formatTime(audioCurrentTime)}
            </span>

            {/* "What was that?" rewind button */}
            <button
              onClick={() => onRewind?.(10)}
              className="text-[#c4a574]/70 hover:text-[#c4a574] text-xs ml-4 disabled:opacity-50"
              disabled={!onRewind}
              title="Rewind 10 seconds"
            >
              -10s
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Format seconds to MM:SS
 */
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
