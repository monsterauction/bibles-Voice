/**
 * Immersion Module
 * Soundscapes, Karaoke Highlighting, and Journaling
 *
 * Created: browneyes09 session - Jan 2026
 */

// Soundscapes
export {
  type SoundscapeCategory,
  type Soundscape,
  type SoundscapeState,
  SOUNDSCAPES,
  SoundscapePlayer,
  getSoundscapePlayer,
} from './soundscapes';

export { useSoundscapes, type UseSoundscapesOptions, type UseSoundscapesReturn } from './useSoundscapes';

// Karaoke Highlighting
export {
  type WordTiming,
  type HighlightState,
  type KaraokeConfig,
  type KaraokeCallbacks,
  KaraokeHighlighter,
  getKaraokeHighlighter,
} from './karaoke';

export { useKaraoke, type UseKaraokeOptions, type UseKaraokeReturn } from './useKaraoke';

// Journaling
export {
  type HighlightColor,
  type TextHighlight,
  type Bookmark,
  type Note,
  type JournalEntry,
  type BookJournal,
  type JournalState,
  HIGHLIGHT_COLORS,
  JournalManager,
  getJournalManager,
} from './journaling';

export { useJournaling, type UseJournalingOptions, type UseJournalingReturn } from './useJournaling';
