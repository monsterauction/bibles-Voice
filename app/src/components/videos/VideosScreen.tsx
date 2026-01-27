'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

interface VideosScreenProps {
  isPremiumUser?: boolean;
  onBack?: () => void;
}

interface VideoEntry {
  id: string;
  book: string;
  chapter: number;
  title: string;
  duration: string;
  thumbnail?: string;
}

const BIBLE_BOOKS_WITH_VIDEOS = [
  { name: 'Genesis', videoCount: 50 },
  { name: 'Exodus', videoCount: 40 },
  { name: 'Psalms', videoCount: 150 },
  { name: 'Proverbs', videoCount: 31 },
  { name: 'Isaiah', videoCount: 66 },
  { name: 'Matthew', videoCount: 28 },
  { name: 'Mark', videoCount: 16 },
  { name: 'Luke', videoCount: 24 },
  { name: 'John', videoCount: 21 },
  { name: 'Acts', videoCount: 28 },
  { name: 'Romans', videoCount: 16 },
  { name: 'Revelation', videoCount: 22 },
];

const RECENT_VIDEOS: VideoEntry[] = [
  { id: '1', book: 'Genesis', chapter: 1, title: 'The Creation', duration: '4:32' },
  { id: '2', book: 'Genesis', chapter: 3, title: 'The Fall of Man', duration: '3:45' },
  { id: '3', book: 'John', chapter: 1, title: 'The Word Became Flesh', duration: '5:12' },
];

export function VideosScreen({ isPremiumUser = false, onBack }: VideosScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<VideoEntry | null>(null);

  const handleBookClick = (bookName: string) => {
    if (!isPremiumUser) {
      router.push('/pricing');
      return;
    }
    setSelectedBook(selectedBook === bookName ? null : bookName);
  };

  const handleVideoClick = (video: VideoEntry) => {
    if (!isPremiumUser) {
      router.push('/pricing');
      return;
    }
    setCurrentVideo(video);
    setShowVideoPlayer(true);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={onBack || (() => router.back())}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Video Library
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6 px-3">
        {/* Premium Gate */}
        {!isPremiumUser && (
          <div className="mt-4 mb-2">
            <button
              onClick={() => router.push('/pricing')}
              className="w-full py-3 rounded-xl flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              <Image src="/images/icons/unlock.png" alt="" width={20} height={20} />
              <span className="font-semibold">Upgrade to Access Video Library</span>
            </button>
          </div>
        )}

        {/* Recent Videos */}
        <h2
          className="text-sm font-semibold mt-4 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Recent Videos
        </h2>

        <div className="space-y-2">
          {RECENT_VIDEOS.map(video => (
            <button
              key={video.id}
              onClick={() => handleVideoClick(video)}
              className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`,
                border: `1px solid ${theme.colors.accent}20`,
                opacity: isPremiumUser ? 1 : 0.6,
              }}
            >
              {/* Thumbnail */}
              <div
                className="w-16 h-10 rounded-lg flex items-center justify-center flex-shrink-0 relative"
                style={{ background: `${theme.colors.primary}` }}
              >
                <Image src="/images/icons/play.png" alt="Play" width={20} height={20} style={{ opacity: 0.8 }} />
                {!isPremiumUser && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <Image src="/images/icons/lock.png" alt="Locked" width={14} height={14} />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: theme.colors.text }}>
                  {video.book} {video.chapter} - {video.title}
                </div>
                <div className="text-xs opacity-60" style={{ color: theme.colors.text }}>
                  {video.duration}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Browse by Book */}
        <h2
          className="text-sm font-semibold mt-5 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Browse by Book
        </h2>

        <div className="grid grid-cols-3 gap-2">
          {BIBLE_BOOKS_WITH_VIDEOS.map(book => (
            <button
              key={book.name}
              onClick={() => handleBookClick(book.name)}
              className="flex flex-col items-center p-3 rounded-xl transition-all"
              style={{
                background: selectedBook === book.name
                  ? `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`
                  : `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                border: `1px solid ${selectedBook === book.name ? theme.colors.accent : theme.colors.accent + '20'}`,
                opacity: isPremiumUser ? 1 : 0.6,
              }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center mb-1"
                style={{ background: `${theme.colors.accent}30` }}
              >
                <Image src="/images/icons/play.png" alt="" width={14} height={14} style={{ opacity: 0.7 }} />
              </div>
              <span className="text-xs text-center leading-tight" style={{ color: theme.colors.text }}>
                {book.name}
              </span>
              <span className="text-xs opacity-50 mt-0.5" style={{ color: theme.colors.text }}>
                {book.videoCount} ch.
              </span>
            </button>
          ))}
        </div>

        {/* Chapter List (when book is selected) */}
        {selectedBook && isPremiumUser && (
          <div className="mt-3">
            <h3
              className="text-sm font-semibold mb-2 px-1"
              style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
            >
              {selectedBook} - Chapters
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {Array.from(
                { length: BIBLE_BOOKS_WITH_VIDEOS.find(b => b.name === selectedBook)?.videoCount || 0 },
                (_, i) => i + 1
              ).slice(0, 20).map(ch => (
                <button
                  key={ch}
                  onClick={() => handleVideoClick({
                    id: `${selectedBook}-${ch}`,
                    book: selectedBook,
                    chapter: ch,
                    title: `Chapter ${ch}`,
                    duration: '3:00',
                  })}
                  className="py-2 rounded-lg text-center text-sm"
                  style={{
                    background: `${theme.colors.secondary}99`,
                    border: `1px solid ${theme.colors.accent}20`,
                    color: theme.colors.text,
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>
            {(BIBLE_BOOKS_WITH_VIDEOS.find(b => b.name === selectedBook)?.videoCount || 0) > 20 && (
              <p className="text-xs mt-2 opacity-50 text-center" style={{ color: theme.colors.text }}>
                Showing first 20 chapters...
              </p>
            )}
          </div>
        )}
      </main>

      {/* Video Player Overlay */}
      {showVideoPlayer && currentVideo && (
        <div className="video-popup-overlay" onClick={() => setShowVideoPlayer(false)}>
          <div className="video-popup" onClick={(e) => e.stopPropagation()}>
            <button
              className="video-close"
              onClick={() => setShowVideoPlayer(false)}
            >
              <Image src="/images/icons/close.png" alt="Close" width={18} height={18} />
            </button>

            <div className="video-player-container flex items-center justify-center">
              <div className="text-center p-4">
                <Image src="/images/icons/play.png" alt="Play" width={48} height={48} style={{ opacity: 0.5 }} />
                <p className="text-sm mt-2" style={{ color: '#888' }}>
                  Video content will stream from Cloudflare R2
                </p>
              </div>
            </div>

            <div className="video-title">
              {currentVideo.book} {currentVideo.chapter} - {currentVideo.title}
            </div>

            <div className="px-4 pb-3">
              <p className="text-xs" style={{ color: '#888' }}>
                Duration: {currentVideo.duration}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
