'use client';

/**
 * BiblesVoice Reader Screen
 * Main reading interface with leather theme, paper styles, and audio player
 * Phase 10: Integrated with Handwriting & Annotations
 * Phase 11: Integrated with Animated Bible Video
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useTheme } from '@/lib/theme';
import { usePaper } from '@/lib/paper';
import { useTypography } from '@/lib/typography';
import { AudioPlayer, MiniPlayer } from '@/components/ui/AudioPlayer';
import { TabBar } from '@/components/ui/TabBar';
import { HamburgerMenu } from '@/components/ui/HamburgerMenu';
import {
  AnnotationCanvas,
  AnnotationToolbar,
  ConversionDialog,
  LandscapeSplitScreen,
  AnnotationCanvasRef,
} from '@/components/annotations';
import { exportAnnotations, downloadExport } from '@/lib/annotations';
import { VideoOverlay } from '@/components/video';
import { AnimatedPage, VideoSegment } from '@/lib/video/types';
import { getKaraokeHighlighter } from '@/lib/immersion/karaoke';
import { useMultiVoice } from '@/lib/multi-voice';
import { useLicense } from '@/lib/licensing/LicenseContext';
import { CharacterVoiceAssignment } from '@/components/multi-voice';
import { AskBookPanel } from '@/components/ai';
import { useTTS } from '@/lib/tts/useTTS';

interface ReaderScreenProps {
  content: string;
  title: string;
  subtitle?: string;
  currentPage?: number;
  bookId?: string;
  onPageChange?: (page: number) => void;
  onBack?: () => void;
  /** Animated video page data (if this book has videos) */
  videoPage?: AnimatedPage | null;
  /** Callback to fetch video data for a page */
  onFetchVideoPage?: (pageNumber: number) => Promise<AnimatedPage | null>;
  /** Whether this book has video content */
  hasVideoContent?: boolean;
}

type RepeatMode = 'off' | 'all' | 'one';

export function ReaderScreen({
  content,
  title,
  subtitle,
  currentPage = 1,
  bookId = 'default-book',
  onPageChange,
  onBack,
  videoPage: externalVideoPage,
  onFetchVideoPage,
  hasVideoContent = false,
}: ReaderScreenProps) {
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont, fontSize, lineHeight } = useTypography();
  const { isPro } = useLicense();

  // Piper TTS hook
  const tts = useTTS({ autoInitialize: true });

  // Multi-voice state
  const [multiVoiceEnabled, setMultiVoiceEnabled] = useState(false);
  const [showSpeakerIndicator, setShowSpeakerIndicator] = useState(true);
  const [showVoiceAssignment, setShowVoiceAssignment] = useState(false);
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);

  // Ask Your Book state
  const [showAskBook, setShowAskBook] = useState(false);

  // Emotion display state
  const [currentEmotion, setCurrentEmotion] = useState<{
    emotion: string;
    intensity: 'low' | 'medium' | 'high';
    confidence: number;
  } | null>(null);

  // Multi-voice hook
  const multiVoice = useMultiVoice({
    isPro,
    enableEmotionDetection: true,
    autoInitialize: multiVoiceEnabled,
    onSpeakerChange: (speaker, voiceId) => {
      // Speaker changed during playback
      console.log(`Speaker: ${speaker || 'Narrator'}, Voice: ${voiceId}`);
    },
    onEmotionChange: (emotion) => {
      // Update emotion display
      setCurrentEmotion({
        emotion: emotion.emotion,
        intensity: emotion.intensity,
        confidence: emotion.confidence,
      });
    },
    onComplete: () => {
      // Multi-voice playback completed
      setIsPlaying(false);
      setCurrentEmotion(null);
      // Handle repeat mode and auto-advance
      if (repeatMode === 'one') {
        handleMultiVoicePlay();
      } else if (page < pages.length) {
        setPage(p => p + 1);
        if (repeatMode === 'all') {
          setTimeout(() => handleMultiVoicePlay(), 500);
        }
      } else if (repeatMode === 'all') {
        setPage(1);
        setTimeout(() => handleMultiVoicePlay(), 500);
      }
    },
  });

  // Reader state
  const [pages, setPages] = useState<string[]>([]);
  const [page, setPage] = useState(currentPage);
  const [showPlayer, setShowPlayer] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);

  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [volume, setVolume] = useState(1);
  const [wasPlaying, setWasPlaying] = useState(false); // Track if we intentionally started playback

  // Annotation state
  const [annotationMode, setAnnotationMode] = useState(false);
  const [showConversionDialog, setShowConversionDialog] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // Video state (Phase 11)
  const [videoPage, setVideoPage] = useState<AnimatedPage | null>(externalVideoPage || null);
  const [videoVisible, setVideoVisible] = useState(false);
  const [videoSyncMode, setVideoSyncMode] = useState<'tts' | 'manual'>('manual');
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  // Karaoke highlighter reference
  const karaokeRef = useRef(getKaraokeHighlighter());

  // Refs
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<AnnotationCanvasRef>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  // Words per page estimate
  const WORDS_PER_PAGE = 250;

  // Split content into pages
  useEffect(() => {
    const words = content.split(/\s+/);
    const pageArray: string[] = [];
    for (let i = 0; i < words.length; i += WORDS_PER_PAGE) {
      pageArray.push(words.slice(i, i + WORDS_PER_PAGE).join(' '));
    }
    setPages(pageArray.length > 0 ? pageArray : [content]);
  }, [content]);

  // Notify parent of page change
  useEffect(() => {
    if (onPageChange) {
      onPageChange(page);
    }
  }, [page, onPageChange]);

  // Calculate estimated duration based on words and rate
  useEffect(() => {
    const currentPageContent = pages[page - 1] || '';
    const wordCount = currentPageContent.split(/\s+/).length;
    const wordsPerMinute = 150 * playbackRate;
    const estimatedDuration = (wordCount / wordsPerMinute) * 60;
    setDuration(estimatedDuration);
  }, [page, pages, playbackRate]);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepTimer || !isPlaying) return;

    const interval = setInterval(() => {
      setSleepTimer(prev => {
        if (prev && prev <= 1) {
          // Stop all playback methods
          tts.stop();
          if (multiVoiceEnabled && multiVoice.isPlaying) {
            multiVoice.stop();
          }
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
          }
          setWasPlaying(false);
          setIsPlaying(false);
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [sleepTimer, isPlaying, tts, multiVoiceEnabled, multiVoice]);

  // Speak current page using Piper TTS
  const speak = useCallback(async (text: string) => {
    if (!text.trim()) return;

    // Stop any current playback
    tts.stop();

    setWasPlaying(true);
    setIsPlaying(true);

    const startTime = Date.now();

    // Update current time during playback
    const updateTime = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      setCurrentTime(Math.min(elapsed, duration));
    }, 100);

    try {
      await tts.speak(text);
      // Speech completed naturally - cleanup handled by useEffect
    } catch (err) {
      console.error('TTS speak error:', err);
      // Fallback to browser TTS if Piper fails
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = playbackRate;
        utterance.volume = volume;
        utterance.onend = () => {
          clearInterval(updateTime);
          setIsPlaying(false);
          setCurrentTime(0);
        };
        utterance.onerror = () => {
          clearInterval(updateTime);
          setIsPlaying(false);
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setIsPlaying(false);
      }
    }

    // Cleanup interval when speech stops
    return () => clearInterval(updateTime);
  }, [tts, duration, playbackRate, volume]);

  // Handle TTS completion for auto-advance and repeat modes
  useEffect(() => {
    // When tts.isSpeaking goes from true to false and we were playing
    if (!tts.isSpeaking && wasPlaying && !multiVoiceEnabled) {
      setIsPlaying(false);
      setCurrentTime(0);
      setWasPlaying(false);

      // Handle repeat and auto-advance
      if (repeatMode === 'one') {
        setTimeout(() => speak(pages[page - 1] || ''), 300);
      } else if (page < pages.length) {
        setPage(p => p + 1);
        if (repeatMode === 'all') {
          setTimeout(() => speak(pages[page] || ''), 500);
        }
      } else if (repeatMode === 'all') {
        setPage(1);
        setTimeout(() => speak(pages[0] || ''), 500);
      }
    }
  }, [tts.isSpeaking, wasPlaying, multiVoiceEnabled, repeatMode, page, pages, speak]);

  // Multi-voice play handler
  const handleMultiVoicePlay = useCallback(async () => {
    const text = pages[page - 1] || '';
    if (!text.trim()) return;

    try {
      // Initialize if not yet initialized
      if (!multiVoice.isInitialized) {
        await multiVoice.initialize();
      }
      // Analyze the text first (detects characters, dialogue, etc.)
      await multiVoice.analyzeText(text);
      // Start multi-voice playback
      await multiVoice.play();
      setIsPlaying(true);
    } catch (err) {
      console.error('Multi-voice playback error:', err);
      // Fallback to basic TTS
      speak(text);
    }
  }, [pages, page, multiVoice, speak]);

  // Play/pause toggle
  const togglePlayPause = () => {
    if (isPlaying) {
      // Stop playback
      if (multiVoiceEnabled && multiVoice.isPlaying) {
        multiVoice.stop();
      } else {
        tts.stop();
        // Also stop browser TTS fallback if active
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      }
      setWasPlaying(false);
      setIsPlaying(false);
    } else {
      // Start playback
      if (multiVoiceEnabled) {
        // Multi-voice will auto-initialize if needed
        handleMultiVoicePlay();
      } else {
        speak(pages[page - 1] || '');
      }
    }
  };

  // Voice preview handler
  const handlePreviewVoice = useCallback(async (text: string, voiceId: string) => {
    setIsPreviewingVoice(true);
    try {
      await multiVoice.previewVoice(text, voiceId);
    } catch (err) {
      console.error('Voice preview error:', err);
    } finally {
      setIsPreviewingVoice(false);
    }
  }, [multiVoice]);

  // Navigation
  const goToPage = (newPage: number) => {
    if (newPage >= 1 && newPage <= pages.length) {
      // Stop any current playback
      tts.stop();
      if (multiVoiceEnabled && multiVoice.isPlaying) {
        multiVoice.stop();
      }
      // Also stop browser TTS fallback if active
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setWasPlaying(false);
      setIsPlaying(false);
      setPage(newPage);
      setCurrentTime(0);
    }
  };

  // Swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0 && page < pages.length) {
        goToPage(page + 1);
      } else if (diff < 0 && page > 1) {
        goToPage(page - 1);
      }
    }
  };

  // Get paper styles
  const paperStyle = getPaperStyle();

  // Update canvas size when paper element resizes
  useEffect(() => {
    if (!paperRef.current) return;

    const updateSize = () => {
      if (paperRef.current) {
        setCanvasSize({
          width: paperRef.current.clientWidth,
          height: paperRef.current.clientHeight,
        });
      }
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(paperRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  // Fetch video data when page changes (Phase 11)
  useEffect(() => {
    if (!hasVideoContent || !onFetchVideoPage) {
      setVideoPage(null);
      return;
    }

    const fetchVideoData = async () => {
      setIsLoadingVideo(true);
      try {
        const pageData = await onFetchVideoPage(page);
        setVideoPage(pageData);
      } catch (error) {
        console.error('Failed to fetch video page data:', error);
        setVideoPage(null);
      } finally {
        setIsLoadingVideo(false);
      }
    };

    fetchVideoData();
  }, [page, hasVideoContent, onFetchVideoPage]);

  // Update from external video page prop
  useEffect(() => {
    if (externalVideoPage) {
      setVideoPage(externalVideoPage);
    }
  }, [externalVideoPage]);

  // Handle video word change - sync with karaoke highlighter
  const handleVideoWordChange = useCallback((wordIndex: number) => {
    setCurrentWordIndex(wordIndex);

    // Calculate time for karaoke sync based on word index
    // This syncs the text highlighting with video playback
    if (videoPage && karaokeRef.current) {
      const segment = videoPage.segments.find(
        s => wordIndex >= s.startWord && wordIndex <= s.endWord
      );
      if (segment) {
        const wordsInSegment = segment.endWord - segment.startWord + 1;
        const wordPosition = wordIndex - segment.startWord;
        const timeInSegment = (wordPosition / wordsInSegment) * segment.videoDuration;

        // Calculate cumulative time
        let cumulativeTime = 0;
        for (const s of videoPage.segments) {
          if (s.id === segment.id) break;
          cumulativeTime += s.videoDuration;
        }

        const totalTime = cumulativeTime + timeInSegment;
        karaokeRef.current.syncWithAudio(totalTime);
      }
    }
  }, [videoPage]);

  // Toggle video visibility
  const handleVideoVisibilityChange = useCallback((visible: boolean) => {
    setVideoVisible(visible);
  }, []);

  // Determine if current page has video
  const pageHasVideo = videoPage && videoPage.segments && videoPage.segments.length > 0;

  // Handle export
  const handleExport = async () => {
    const result = await exportAnnotations(bookId, {
      format: 'text',
      includeOriginalText: true,
      includeAnnotations: true,
      includeHandwriting: true,
      includeConvertedText: true,
    });

    if (result.success) {
      downloadExport(result);
    }
  };

  // Generate page ID
  const pageId = `${bookId}_page_${page}`;

  return (
    <div
      className="reader-screen"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <header className="reader-header">
        <button className="menu-btn" onClick={() => setShowMenu(true)}>
          <Image src="/images/icons/menu.png" alt="Menu" width={24} height={24} />
        </button>

        <div className="header-title">
          <h1 style={{ fontFamily: headingFont.family }}>{title}</h1>
          {subtitle && <span className="subtitle">{subtitle}</span>}
        </div>

        {/* Multi-voice toggle button (Pro only) */}
        {isPro && (
          <button
            className={`multivoice-btn ${multiVoiceEnabled ? 'active' : ''}`}
            onClick={() => setMultiVoiceEnabled(!multiVoiceEnabled)}
            title={multiVoiceEnabled ? 'Disable multi-voice narration' : 'Enable multi-voice narration'}
          >
            <Image src="/images/icons/microphone.png" alt="Multi-voice" width={24} height={24} />
          </button>
        )}

        {/* Voice assignment button (when multi-voice is enabled) */}
        {isPro && multiVoiceEnabled && (
          <button
            className="voice-assign-btn"
            onClick={() => setShowVoiceAssignment(true)}
            title="Assign voices to characters"
          >
            <Image src="/images/icons/gears.png" alt="Voice Assignment" width={24} height={24} />
          </button>
        )}

        {/* Ask Your Book button */}
        <button
          className="ask-btn"
          onClick={() => setShowAskBook(true)}
          title="Ask Your Book - AI Q&A"
        >
          <Image src="/images/icons/search.png" alt="Ask" width={24} height={24} />
        </button>

        {/* Annotation toggle button */}
        <button
          className={`annotation-btn ${annotationMode ? 'active' : ''}`}
          onClick={() => setAnnotationMode(!annotationMode)}
          title={annotationMode ? 'Exit annotation mode' : 'Enter annotation mode'}
        >
          <Image src="/images/icons/edit.png" alt="Annotate" width={24} height={24} />
        </button>

        <button className="settings-btn" onClick={onBack}>
          <Image src="/images/icons/settings.png" alt="Settings" width={24} height={24} />
        </button>
      </header>

      {/* Speaker indicator during multi-voice playback */}
      {multiVoiceEnabled && showSpeakerIndicator && multiVoice.isPlaying && (
        <div className="speaker-indicator">
          <div className="speaker-icon">
            <Image src="/images/icons/microphone.png" alt="" width={16} height={16} />
          </div>
          <span className="speaker-name">
            {multiVoice.currentSpeaker || 'Narrator'}
          </span>
          {multiVoice.totalSegments > 0 && (
            <span className="segment-progress">
              {multiVoice.currentSegmentIndex + 1}/{multiVoice.totalSegments}
            </span>
          )}
        </div>
      )}

      {/* Emotion indicator during playback */}
      {multiVoiceEnabled && currentEmotion && multiVoice.isPlaying && (
        <div className={`emotion-indicator emotion-${currentEmotion.emotion} intensity-${currentEmotion.intensity}`}>
          <span className="emotion-emoji">
            {currentEmotion.emotion === 'joy' && '😊'}
            {currentEmotion.emotion === 'sadness' && '😢'}
            {currentEmotion.emotion === 'anger' && '😠'}
            {currentEmotion.emotion === 'fear' && '😨'}
            {currentEmotion.emotion === 'surprise' && '😮'}
            {currentEmotion.emotion === 'love' && '❤️'}
            {currentEmotion.emotion === 'neutral' && '😐'}
          </span>
          <span className="emotion-label">
            {currentEmotion.emotion.charAt(0).toUpperCase() + currentEmotion.emotion.slice(1)}
          </span>
          <div className="emotion-confidence" style={{ width: `${currentEmotion.confidence * 100}%` }} />
        </div>
      )}

      {/* Main content area - wrapped with LandscapeSplitScreen for landscape mode */}
      <LandscapeSplitScreen
        bookId={bookId}
        bookTitle={title}
        pageId={pageId}
        pageNumber={page}
        currentVerse={subtitle}
        audioCurrentTime={currentTime}
        isAudioPlaying={isPlaying}
        onPlayPause={togglePlayPause}
        onPrevious={() => goToPage(page - 1)}
        onNext={() => goToPage(page + 1)}
        onRewind={(seconds) => setCurrentTime(Math.max(0, currentTime - seconds))}
      >
        <main
          className="reader-content"
          ref={contentRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Video Overlay - Phase 11 Animated Bible Video */}
          {pageHasVideo && (
            <VideoOverlay
              page={videoPage}
              isVisible={videoVisible}
              onVisibilityChange={handleVideoVisibilityChange}
              onWordChange={handleVideoWordChange}
              syncMode={videoSyncMode}
              ttsCurrentTime={currentTime * 1000} // Convert to ms
              ttsIsPlaying={isPlaying}
              showPlayIndicator={true}
            />
          )}

          {/* Paper page */}
          <div className="paper-page" style={paperStyle} ref={paperRef}>
            {/* Video Play Button Indicator - shows when page has video */}
            {pageHasVideo && !videoVisible && (
              <button
                className="video-play-indicator"
                onClick={() => setVideoVisible(true)}
                title="Play animated video"
                aria-label="Play animated video for this page"
              >
                <Image
                  src="/images/icons/play.png"
                  alt="Play Video"
                  width={32}
                  height={32}
                  style={{ opacity: 0.9 }}
                />
              </button>
            )}

            {/* Page content */}
            <div
              className="page-text"
              style={{
                fontFamily: bodyFont.family,
                fontSize: `${fontSize}px`,
                lineHeight: lineHeight,
                color: paper.css.color,
              }}
            >
              {pages[page - 1] || 'No content to display.'}
            </div>

            {/* Annotation Canvas Overlay */}
            {annotationMode && canvasSize.width > 0 && (
              <AnnotationCanvas
                ref={canvasRef}
                bookId={bookId}
                bookTitle={title}
                pageId={pageId}
                pageNumber={page}
                width={canvasSize.width}
                height={canvasSize.height}
                className="annotation-overlay"
              />
            )}

            {/* Page number */}
            <div className="page-number" style={{ color: paper.css.color }}>
              {page} / {pages.length}
            </div>
          </div>

          {/* Page turn buttons (invisible tap zones) */}
          <button
            className="tap-zone tap-left"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          />
          <button
            className="tap-zone tap-right"
            onClick={() => goToPage(page + 1)}
            disabled={page >= pages.length}
            aria-label="Next page"
          />
        </main>
      </LandscapeSplitScreen>

      {/* Audio Player */}
      {showPlayer ? (
        <AudioPlayer
          isPlaying={isPlaying}
          onPlayPause={togglePlayPause}
          onPrevious={() => goToPage(page - 1)}
          onNext={() => goToPage(page + 1)}
          currentTime={currentTime}
          duration={duration}
          onSeek={(time) => setCurrentTime(time)}
          playbackRate={playbackRate}
          onPlaybackRateChange={setPlaybackRate}
          repeatMode={repeatMode}
          onRepeatModeChange={setRepeatMode}
          sleepTimer={sleepTimer}
          onSleepTimerChange={setSleepTimer}
          volume={volume}
          onVolumeChange={setVolume}
          title={title}
          subtitle={`Page ${page} of ${pages.length}`}
        />
      ) : (
        <MiniPlayer
          isPlaying={isPlaying}
          onPlayPause={togglePlayPause}
          title={title}
          progress={(page / pages.length) * 100}
          onExpand={() => setShowPlayer(true)}
        />
      )}

      {/* Tab Bar */}
      <TabBar activeTab="read" />

      {/* Hamburger Menu */}
      <HamburgerMenu isOpen={showMenu} onClose={() => setShowMenu(false)} />

      {/* Annotation Toolbar - shown when annotation mode is active */}
      {annotationMode && (
        <AnnotationToolbar
          bookId={bookId}
          pageId={pageId}
          pageNumber={page}
          position="bottom"
          onConvertClick={() => setShowConversionDialog(true)}
          onExportClick={handleExport}
        />
      )}

      {/* Conversion Dialog */}
      <ConversionDialog
        isOpen={showConversionDialog}
        onClose={() => setShowConversionDialog(false)}
        bookId={bookId}
        pageId={pageId}
        pageNumber={page}
        canvasWidth={canvasSize.width}
        canvasHeight={canvasSize.height}
      />

      {/* Character Voice Assignment Dialog */}
      {showVoiceAssignment && (
        <CharacterVoiceAssignment
          characters={multiVoice.characters}
          assignments={multiVoice.assignments}
          narratorVoice={multiVoice.assignments.get('narrator')?.voiceId || 'en_US-lessac-medium'}
          isPro={isPro}
          onVoiceChange={(characterName, voiceId) => multiVoice.setCharacterVoice(characterName, voiceId)}
          onNarratorVoiceChange={(voiceId) => multiVoice.setNarratorVoice(voiceId)}
          onPreviewVoice={handlePreviewVoice}
          onClose={() => setShowVoiceAssignment(false)}
          isPreviewLoading={isPreviewingVoice}
        />
      )}

      {/* Ask Your Book Panel */}
      {showAskBook && (
        <AskBookPanel
          bookId={bookId}
          bookTitle={title}
          pageContent={pages[page - 1] || ''}
          onClose={() => setShowAskBook(false)}
        />
      )}

      <style jsx>{`
        .reader-screen {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          padding-bottom: 120px; /* Space for player + tab bar */
        }

        .reader-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%);
        }

        .menu-btn, .settings-btn, .annotation-btn, .multivoice-btn, .voice-assign-btn, .ask-btn {
          width: 40px;
          height: 40px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s, box-shadow 0.2s;
        }

        .menu-btn:hover, .settings-btn:hover, .annotation-btn:hover, .multivoice-btn:hover, .voice-assign-btn:hover, .ask-btn:hover {
          background: rgba(255,255,255,0.1);
        }

        .annotation-btn.active, .multivoice-btn.active {
          background: ${theme.colors.primary}33;
          box-shadow: 0 0 0 2px ${theme.colors.primary};
        }

        /* Speaker indicator */
        .speaker-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          margin: 0 16px;
          background: linear-gradient(135deg, ${theme.colors.primary}dd, ${theme.colors.primary}bb);
          border-radius: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .speaker-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          background: ${theme.colors.accent}33;
          border-radius: 50%;
        }

        .speaker-name {
          color: ${theme.colors.text};
          font-size: 14px;
          font-weight: 500;
        }

        .segment-progress {
          color: ${theme.colors.textMuted};
          font-size: 12px;
          margin-left: auto;
        }

        /* Emotion indicator */
        .emotion-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          margin: 0 16px 8px;
          background: linear-gradient(135deg, ${theme.colors.surface}ee, ${theme.colors.surfaceAlt}dd);
          border-radius: 20px;
          border: 1px solid ${theme.colors.border};
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          animation: fadeIn 0.3s ease-out;
          position: relative;
          overflow: hidden;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .emotion-emoji {
          font-size: 20px;
          line-height: 1;
        }

        .emotion-label {
          color: ${theme.colors.text};
          font-size: 13px;
          font-weight: 500;
        }

        .emotion-confidence {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 3px;
          background: linear-gradient(90deg, ${theme.colors.accent}, ${theme.colors.primary});
          border-radius: 0 3px 3px 0;
          transition: width 0.3s ease;
        }

        /* Emotion intensity variations */
        .emotion-indicator.intensity-high {
          border-color: ${theme.colors.accent};
          box-shadow: 0 2px 12px ${theme.colors.accent}44;
        }

        .emotion-indicator.intensity-medium {
          border-color: ${theme.colors.border};
        }

        .emotion-indicator.intensity-low {
          opacity: 0.85;
        }

        /* Emotion-specific colors */
        .emotion-indicator.emotion-joy {
          background: linear-gradient(135deg, #FFF9E6ee, #FFF3CDdd);
        }

        .emotion-indicator.emotion-sadness {
          background: linear-gradient(135deg, #E8F4FDee, #D1E9F9dd);
        }

        .emotion-indicator.emotion-anger {
          background: linear-gradient(135deg, #FDECEC, #F9D6D6dd);
        }

        .emotion-indicator.emotion-fear {
          background: linear-gradient(135deg, #F3E8FDee, #E6D6F9dd);
        }

        .emotion-indicator.emotion-surprise {
          background: linear-gradient(135deg, #FFF0E6ee, #FFE4CCdd);
        }

        .emotion-indicator.emotion-love {
          background: linear-gradient(135deg, #FDE8EFee, #F9D1DEdd);
        }

        .emotion-indicator.emotion-neutral {
          background: linear-gradient(135deg, ${theme.colors.surface}ee, ${theme.colors.surfaceAlt}dd);
        }

        .header-title {
          text-align: center;
          flex: 1;
        }

        .header-title h1 {
          color: ${theme.colors.primary};
          font-size: 18px;
          margin: 0;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }

        .header-title .subtitle {
          color: ${theme.colors.textMuted};
          font-size: 12px;
        }

        .reader-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 16px;
          position: relative;
          gap: 16px;
        }

        /* Video Play Button Indicator - Brass Style */
        .video-play-indicator {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 20;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(145deg, #C9A86C, #A67C52);
          border: 2px solid #8B6914;
          box-shadow:
            0 2px 8px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .video-play-indicator:hover {
          transform: scale(1.05);
          box-shadow:
            0 4px 12px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }

        .video-play-indicator:active {
          transform: scale(0.95);
        }

        .paper-page {
          width: 100%;
          max-width: 600px;
          min-height: 60vh;
          padding: 24px 20px;
          border-radius: 4px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.4);
          position: relative;
          overflow: hidden;
        }

        .page-text {
          text-align: justify;
          hyphens: auto;
          position: relative;
          z-index: 1;
        }

        :global(.annotation-overlay) {
          position: absolute !important;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 10;
          touch-action: none;
        }

        :global(.annotation-overlay canvas) {
          cursor: crosshair;
        }

        .page-number {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 12px;
          opacity: 0.7;
          font-family: var(--font-ui);
        }

        .tap-zone {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 25%;
          background: none;
          border: none;
          cursor: pointer;
        }

        .tap-zone:disabled {
          cursor: default;
        }

        .tap-left {
          left: 0;
        }

        .tap-right {
          right: 0;
        }

        .tap-zone:active {
          background: rgba(255,255,255,0.05);
        }

        @media (max-width: 480px) {
          .reader-content {
            padding: 8px;
          }

          .paper-page {
            min-height: 50vh;
            padding: 20px 16px;
          }
        }
      `}</style>
    </div>
  );
}
