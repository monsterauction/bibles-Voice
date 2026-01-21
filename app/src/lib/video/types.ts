/**
 * Video Types
 * Phase 11: Animated Bible Video Integration
 *
 * Created: browneyes15 session - Jan 2026
 */

/**
 * A single video segment that maps to a portion of text
 */
export interface VideoSegment {
  id: string;
  pageId: string;
  segmentNumber: number;
  /** The text this segment covers */
  text: string;
  /** Starting word index in page text (0-based) */
  startWord: number;
  /** Ending word index in page text (0-based, inclusive) */
  endWord: number;
  /** URL to video file (R2 or local cache) */
  videoUrl: string;
  /** Duration in milliseconds */
  videoDuration: number;
  /** File size in bytes */
  fileSize: number;
  /** Optional thumbnail URL */
  thumbnailUrl?: string;
}

/**
 * A page with video content
 */
export interface AnimatedPage {
  id: string;
  chapterId: string;
  pageNumber: number;
  /** Full text content of the page */
  text: string;
  /** Video segments for this page */
  segments: VideoSegment[];
  /** Total duration of all segments in milliseconds */
  totalDuration: number;
}

/**
 * A chapter containing animated pages
 */
export interface AnimatedChapter {
  id: string;
  bookId: string;
  chapterNumber: number;
  title: string;
  pages: AnimatedPage[];
}

/**
 * An animated book with video content
 */
export interface AnimatedBook {
  id: string;
  /** Unique code for the book (e.g., "kids-bible-genesis") */
  code: string;
  title: string;
  description?: string;
  coverUrl?: string;
  /** Total number of video segments */
  totalSegments: number;
  /** Total duration of all videos in milliseconds */
  totalDuration: number;
  /** Total file size of all videos in bytes */
  fileSize: number;
  /** Whether this is premium content */
  isPremium: boolean;
  chapters: AnimatedChapter[];
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Video playback state
 */
export interface VideoPlaybackState {
  /** Whether video is currently playing */
  isPlaying: boolean;
  /** Whether video panel is visible */
  isVisible: boolean;
  /** Current video time in milliseconds */
  currentTime: number;
  /** Duration of current segment in milliseconds */
  duration: number;
  /** Currently active segment */
  activeSegment: VideoSegment | null;
  /** Index of active segment in the page */
  activeSegmentIndex: number;
  /** Whether video is buffering */
  isBuffering: boolean;
  /** Playback rate (1.0 = normal) */
  playbackRate: number;
  /** Whether video is muted (should always be true - TTS provides audio) */
  isMuted: boolean;
  /** Error message if any */
  error: string | null;
}

/**
 * Video sync state - connects video to karaoke and TTS
 */
export interface VideoSyncState {
  /** Current word index being highlighted */
  currentWordIndex: number;
  /** Whether sync is active */
  isSyncing: boolean;
  /** Sync mode */
  mode: 'tts' | 'manual' | 'video-only';
  /** Whether TTS is driving the sync */
  ttsControlled: boolean;
}

/**
 * Video cache entry for IndexedDB
 */
export interface VideoCacheEntry {
  id: string;
  segmentId: string;
  bookId: string;
  /** Video blob data */
  blob: Blob;
  /** When this was cached */
  cachedAt: Date;
  /** File size in bytes */
  size: number;
}

/**
 * Book download metadata for IndexedDB
 */
export interface VideoDownloadMetadata {
  bookId: string;
  bookCode: string;
  title: string;
  /** Total segments downloaded */
  segmentsDownloaded: number;
  /** Total segments in book */
  totalSegments: number;
  /** Total bytes downloaded */
  bytesDownloaded: number;
  /** Total bytes to download */
  totalBytes: number;
  /** Download status */
  status: 'pending' | 'downloading' | 'complete' | 'error';
  /** Error message if status is 'error' */
  error?: string;
  /** When download started */
  startedAt: Date;
  /** When download completed */
  completedAt?: Date;
}

/**
 * Download progress callback
 */
export type DownloadProgressCallback = (progress: {
  segmentsDownloaded: number;
  totalSegments: number;
  bytesDownloaded: number;
  totalBytes: number;
  currentSegment?: VideoSegment;
  percentage: number;
}) => void;

/**
 * Video gesture types
 */
export type VideoGesture =
  | 'tap-center'      // Play/pause
  | 'hold-left'       // Rewind
  | 'hold-right'      // Fast forward
  | 'swipe-up'        // Hide video
  | 'swipe-down'      // Show video
  | 'double-tap';     // Toggle fullscreen

/**
 * Gesture handler options
 */
export interface GestureHandlerOptions {
  /** Threshold for swipe detection in pixels */
  swipeThreshold: number;
  /** Minimum hold duration in milliseconds */
  holdDuration: number;
  /** Double tap timeout in milliseconds */
  doubleTapTimeout: number;
  /** Left zone width percentage (0-1) */
  leftZoneWidth: number;
  /** Right zone width percentage (0-1) */
  rightZoneWidth: number;
}

/**
 * Default gesture handler options
 */
export const DEFAULT_GESTURE_OPTIONS: GestureHandlerOptions = {
  swipeThreshold: 50,
  holdDuration: 300,
  doubleTapTimeout: 300,
  leftZoneWidth: 0.4,
  rightZoneWidth: 0.4,
};

/**
 * Kids Bible JSON format for import
 */
export interface KidsBibleFormat {
  book: string;
  title: string;
  chapters: Array<{
    id: string;
    title: string;
    pages: Array<{
      pageNumber: number;
      text: string;
      segments: Array<{
        id: string;
        text: string;
        startWord: number;
        endWord: number;
        videoUrl: string;
        videoDuration: number;
      }>;
    }>;
  }>;
}

/**
 * Video API response types
 */
export interface VideoBookCatalogResponse {
  books: Array<{
    id: string;
    code: string;
    title: string;
    description?: string;
    coverUrl?: string;
    totalSegments: number;
    totalDuration: number;
    fileSize: number;
    isPremium: boolean;
  }>;
}

export interface VideoBookDetailsResponse {
  book: AnimatedBook;
}

export interface VideoSegmentListResponse {
  segments: VideoSegment[];
  totalCount: number;
  totalSize: number;
}
