/**
 * Journaling
 * Notes, highlights, and bookmarks for books
 *
 * Created: browneyes09 session - Jan 2026
 */

// Highlight colors
export type HighlightColor =
  | 'yellow'
  | 'green'
  | 'blue'
  | 'pink'
  | 'purple'
  | 'orange';

export const HIGHLIGHT_COLORS: Record<HighlightColor, { bg: string; text: string }> = {
  yellow: { bg: '#fef08a', text: '#713f12' },
  green: { bg: '#bbf7d0', text: '#14532d' },
  blue: { bg: '#bfdbfe', text: '#1e3a8a' },
  pink: { bg: '#fbcfe8', text: '#831843' },
  purple: { bg: '#ddd6fe', text: '#4c1d95' },
  orange: { bg: '#fed7aa', text: '#7c2d12' },
};

// Text highlight
export interface TextHighlight {
  id: string;
  bookId: string;
  chapterId?: string;
  text: string;
  startOffset: number;
  endOffset: number;
  color: HighlightColor;
  note?: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

// Bookmark
export interface Bookmark {
  id: string;
  bookId: string;
  chapterId?: string;
  position: number; // Character position or percentage
  positionType: 'character' | 'percentage';
  title: string;
  note?: string;
  icon?: string;
  createdAt: number;
  updatedAt: number;
}

// Note (standalone, not attached to highlight)
export interface Note {
  id: string;
  bookId: string;
  chapterId?: string;
  content: string;
  type: 'thought' | 'question' | 'insight' | 'prayer' | 'general';
  createdAt: number;
  updatedAt: number;
  tags: string[];
  linkedHighlights: string[]; // IDs of related highlights
}

// Journal entry (daily/reading session summary)
export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  bookId?: string;
  title: string;
  content: string;
  mood?: 'inspired' | 'thoughtful' | 'confused' | 'moved' | 'neutral';
  readingTimeMinutes?: number;
  pagesRead?: number;
  highlights: string[]; // IDs of highlights made this session
  notes: string[]; // IDs of notes made this session
  createdAt: number;
  updatedAt: number;
}

// Storage structure per book
export interface BookJournal {
  bookId: string;
  highlights: TextHighlight[];
  bookmarks: Bookmark[];
  notes: Note[];
  lastReadPosition?: number;
  lastReadDate?: number;
  totalReadingTimeMinutes: number;
}

// Journal manager state
export interface JournalState {
  isLoaded: boolean;
  currentBookId: string | null;
  highlightCount: number;
  bookmarkCount: number;
  noteCount: number;
}

// Storage key prefix
const STORAGE_PREFIX = 'journal_';
const ENTRIES_KEY = 'journal_entries';

/**
 * JournalManager - Manages notes, highlights, and bookmarks
 */
export class JournalManager {
  private journals: Map<string, BookJournal> = new Map();
  private entries: JournalEntry[] = [];
  private state: JournalState = {
    isLoaded: false,
    currentBookId: null,
    highlightCount: 0,
    bookmarkCount: 0,
    noteCount: 0,
  };
  private listeners: Set<(state: JournalState) => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Load journals from localStorage
   */
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      // Load journal entries
      const entriesJson = localStorage.getItem(ENTRIES_KEY);
      if (entriesJson) {
        this.entries = JSON.parse(entriesJson);
      }

      // Load book journals
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(STORAGE_PREFIX) && key !== ENTRIES_KEY) {
          const bookId = key.replace(STORAGE_PREFIX, '');
          const journalJson = localStorage.getItem(key);
          if (journalJson) {
            this.journals.set(bookId, JSON.parse(journalJson));
          }
        }
      }

      this.state.isLoaded = true;
      this.updateCounts();
    } catch (error) {
      console.error('Failed to load journals:', error);
    }
  }

  /**
   * Save book journal to storage
   */
  private saveJournal(bookId: string): void {
    if (typeof window === 'undefined') return;

    const journal = this.journals.get(bookId);
    if (journal) {
      localStorage.setItem(
        `${STORAGE_PREFIX}${bookId}`,
        JSON.stringify(journal)
      );
    }
  }

  /**
   * Save journal entries to storage
   */
  private saveEntries(): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(this.entries));
  }

  /**
   * Get or create journal for a book
   */
  private getOrCreateJournal(bookId: string): BookJournal {
    if (!this.journals.has(bookId)) {
      this.journals.set(bookId, {
        bookId,
        highlights: [],
        bookmarks: [],
        notes: [],
        totalReadingTimeMinutes: 0,
      });
    }
    return this.journals.get(bookId)!;
  }

  /**
   * Update state counts
   */
  private updateCounts(): void {
    if (this.state.currentBookId) {
      const journal = this.journals.get(this.state.currentBookId);
      if (journal) {
        this.state.highlightCount = journal.highlights.length;
        this.state.bookmarkCount = journal.bookmarks.length;
        this.state.noteCount = journal.notes.length;
      }
    }
    this.notifyListeners();
  }

  /**
   * Get current state
   */
  getState(): JournalState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: JournalState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  /**
   * Set current book
   */
  setCurrentBook(bookId: string): void {
    this.state.currentBookId = bookId;
    this.getOrCreateJournal(bookId);
    this.updateCounts();
  }

  // ============ HIGHLIGHTS ============

  /**
   * Add a highlight
   */
  addHighlight(
    bookId: string,
    text: string,
    startOffset: number,
    endOffset: number,
    color: HighlightColor = 'yellow',
    options?: {
      chapterId?: string;
      note?: string;
      tags?: string[];
    }
  ): TextHighlight {
    const journal = this.getOrCreateJournal(bookId);
    const now = Date.now();

    const highlight: TextHighlight = {
      id: `hl_${now}_${Math.random().toString(36).slice(2, 9)}`,
      bookId,
      chapterId: options?.chapterId,
      text,
      startOffset,
      endOffset,
      color,
      note: options?.note,
      createdAt: now,
      updatedAt: now,
      tags: options?.tags || [],
    };

    journal.highlights.push(highlight);
    this.saveJournal(bookId);
    this.updateCounts();

    return highlight;
  }

  /**
   * Update a highlight
   */
  updateHighlight(
    bookId: string,
    highlightId: string,
    updates: Partial<Pick<TextHighlight, 'color' | 'note' | 'tags'>>
  ): TextHighlight | null {
    const journal = this.journals.get(bookId);
    if (!journal) return null;

    const highlight = journal.highlights.find(h => h.id === highlightId);
    if (!highlight) return null;

    Object.assign(highlight, updates, { updatedAt: Date.now() });
    this.saveJournal(bookId);
    this.notifyListeners();

    return highlight;
  }

  /**
   * Remove a highlight
   */
  removeHighlight(bookId: string, highlightId: string): boolean {
    const journal = this.journals.get(bookId);
    if (!journal) return false;

    const index = journal.highlights.findIndex(h => h.id === highlightId);
    if (index === -1) return false;

    journal.highlights.splice(index, 1);
    this.saveJournal(bookId);
    this.updateCounts();

    return true;
  }

  /**
   * Get highlights for a book
   */
  getHighlights(bookId: string, chapterId?: string): TextHighlight[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];

    if (chapterId) {
      return journal.highlights.filter(h => h.chapterId === chapterId);
    }
    return [...journal.highlights];
  }

  /**
   * Get highlights by color
   */
  getHighlightsByColor(bookId: string, color: HighlightColor): TextHighlight[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];
    return journal.highlights.filter(h => h.color === color);
  }

  /**
   * Get highlights by tag
   */
  getHighlightsByTag(bookId: string, tag: string): TextHighlight[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];
    return journal.highlights.filter(h =>
      h.tags.some(t => t.toLowerCase() === tag.toLowerCase())
    );
  }

  // ============ BOOKMARKS ============

  /**
   * Add a bookmark
   */
  addBookmark(
    bookId: string,
    position: number,
    title: string,
    options?: {
      chapterId?: string;
      note?: string;
      icon?: string;
      positionType?: 'character' | 'percentage';
    }
  ): Bookmark {
    const journal = this.getOrCreateJournal(bookId);
    const now = Date.now();

    const bookmark: Bookmark = {
      id: `bm_${now}_${Math.random().toString(36).slice(2, 9)}`,
      bookId,
      chapterId: options?.chapterId,
      position,
      positionType: options?.positionType || 'character',
      title,
      note: options?.note,
      icon: options?.icon,
      createdAt: now,
      updatedAt: now,
    };

    journal.bookmarks.push(bookmark);
    this.saveJournal(bookId);
    this.updateCounts();

    return bookmark;
  }

  /**
   * Update a bookmark
   */
  updateBookmark(
    bookId: string,
    bookmarkId: string,
    updates: Partial<Pick<Bookmark, 'title' | 'note' | 'icon'>>
  ): Bookmark | null {
    const journal = this.journals.get(bookId);
    if (!journal) return null;

    const bookmark = journal.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return null;

    Object.assign(bookmark, updates, { updatedAt: Date.now() });
    this.saveJournal(bookId);
    this.notifyListeners();

    return bookmark;
  }

  /**
   * Remove a bookmark
   */
  removeBookmark(bookId: string, bookmarkId: string): boolean {
    const journal = this.journals.get(bookId);
    if (!journal) return false;

    const index = journal.bookmarks.findIndex(b => b.id === bookmarkId);
    if (index === -1) return false;

    journal.bookmarks.splice(index, 1);
    this.saveJournal(bookId);
    this.updateCounts();

    return true;
  }

  /**
   * Get bookmarks for a book
   */
  getBookmarks(bookId: string): Bookmark[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];
    return [...journal.bookmarks].sort((a, b) => a.position - b.position);
  }

  // ============ NOTES ============

  /**
   * Add a note
   */
  addNote(
    bookId: string,
    content: string,
    type: Note['type'] = 'general',
    options?: {
      chapterId?: string;
      tags?: string[];
      linkedHighlights?: string[];
    }
  ): Note {
    const journal = this.getOrCreateJournal(bookId);
    const now = Date.now();

    const note: Note = {
      id: `note_${now}_${Math.random().toString(36).slice(2, 9)}`,
      bookId,
      chapterId: options?.chapterId,
      content,
      type,
      createdAt: now,
      updatedAt: now,
      tags: options?.tags || [],
      linkedHighlights: options?.linkedHighlights || [],
    };

    journal.notes.push(note);
    this.saveJournal(bookId);
    this.updateCounts();

    return note;
  }

  /**
   * Update a note
   */
  updateNote(
    bookId: string,
    noteId: string,
    updates: Partial<Pick<Note, 'content' | 'type' | 'tags' | 'linkedHighlights'>>
  ): Note | null {
    const journal = this.journals.get(bookId);
    if (!journal) return null;

    const note = journal.notes.find(n => n.id === noteId);
    if (!note) return null;

    Object.assign(note, updates, { updatedAt: Date.now() });
    this.saveJournal(bookId);
    this.notifyListeners();

    return note;
  }

  /**
   * Remove a note
   */
  removeNote(bookId: string, noteId: string): boolean {
    const journal = this.journals.get(bookId);
    if (!journal) return false;

    const index = journal.notes.findIndex(n => n.id === noteId);
    if (index === -1) return false;

    journal.notes.splice(index, 1);
    this.saveJournal(bookId);
    this.updateCounts();

    return true;
  }

  /**
   * Get notes for a book
   */
  getNotes(bookId: string, chapterId?: string): Note[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];

    if (chapterId) {
      return journal.notes.filter(n => n.chapterId === chapterId);
    }
    return [...journal.notes].sort((a, b) => b.createdAt - a.createdAt);
  }

  /**
   * Get notes by type
   */
  getNotesByType(bookId: string, type: Note['type']): Note[] {
    const journal = this.journals.get(bookId);
    if (!journal) return [];
    return journal.notes.filter(n => n.type === type);
  }

  // ============ JOURNAL ENTRIES ============

  /**
   * Add a journal entry
   */
  addJournalEntry(
    title: string,
    content: string,
    options?: {
      bookId?: string;
      mood?: JournalEntry['mood'];
      readingTimeMinutes?: number;
      pagesRead?: number;
      highlights?: string[];
      notes?: string[];
    }
  ): JournalEntry {
    const now = Date.now();
    const today = new Date().toISOString().split('T')[0];

    const entry: JournalEntry = {
      id: `entry_${now}_${Math.random().toString(36).slice(2, 9)}`,
      date: today,
      bookId: options?.bookId,
      title,
      content,
      mood: options?.mood,
      readingTimeMinutes: options?.readingTimeMinutes,
      pagesRead: options?.pagesRead,
      highlights: options?.highlights || [],
      notes: options?.notes || [],
      createdAt: now,
      updatedAt: now,
    };

    this.entries.push(entry);
    this.saveEntries();
    this.notifyListeners();

    return entry;
  }

  /**
   * Get journal entries
   */
  getJournalEntries(options?: {
    bookId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): JournalEntry[] {
    let filtered = [...this.entries];

    if (options?.bookId) {
      filtered = filtered.filter(e => e.bookId === options.bookId);
    }

    if (options?.startDate) {
      filtered = filtered.filter(e => e.date >= options.startDate!);
    }

    if (options?.endDate) {
      filtered = filtered.filter(e => e.date <= options.endDate!);
    }

    // Sort by date descending
    filtered.sort((a, b) => b.createdAt - a.createdAt);

    if (options?.limit) {
      filtered = filtered.slice(0, options.limit);
    }

    return filtered;
  }

  // ============ READING PROGRESS ============

  /**
   * Update last read position
   */
  updateReadingProgress(
    bookId: string,
    position: number,
    timeSpentMinutes?: number
  ): void {
    const journal = this.getOrCreateJournal(bookId);
    journal.lastReadPosition = position;
    journal.lastReadDate = Date.now();

    if (timeSpentMinutes) {
      journal.totalReadingTimeMinutes += timeSpentMinutes;
    }

    this.saveJournal(bookId);
  }

  /**
   * Get last read position
   */
  getLastReadPosition(bookId: string): number | undefined {
    return this.journals.get(bookId)?.lastReadPosition;
  }

  /**
   * Get total reading time
   */
  getTotalReadingTime(bookId: string): number {
    return this.journals.get(bookId)?.totalReadingTimeMinutes || 0;
  }

  // ============ EXPORT/IMPORT ============

  /**
   * Export book journal
   */
  exportBookJournal(bookId: string): BookJournal | null {
    return this.journals.get(bookId) || null;
  }

  /**
   * Export all journals
   */
  exportAll(): {
    journals: BookJournal[];
    entries: JournalEntry[];
  } {
    return {
      journals: Array.from(this.journals.values()),
      entries: this.entries,
    };
  }

  /**
   * Import journals
   */
  importJournals(data: {
    journals?: BookJournal[];
    entries?: JournalEntry[];
  }): void {
    if (data.journals) {
      for (const journal of data.journals) {
        this.journals.set(journal.bookId, journal);
        this.saveJournal(journal.bookId);
      }
    }

    if (data.entries) {
      // Merge entries, avoiding duplicates
      const existingIds = new Set(this.entries.map(e => e.id));
      for (const entry of data.entries) {
        if (!existingIds.has(entry.id)) {
          this.entries.push(entry);
        }
      }
      this.saveEntries();
    }

    this.updateCounts();
  }

  /**
   * Clear all data for a book
   */
  clearBook(bookId: string): void {
    this.journals.delete(bookId);
    localStorage.removeItem(`${STORAGE_PREFIX}${bookId}`);
    this.updateCounts();
  }

  /**
   * Get all tags used
   */
  getAllTags(bookId?: string): string[] {
    const tags = new Set<string>();

    const journals = bookId
      ? [this.journals.get(bookId)].filter(Boolean)
      : Array.from(this.journals.values());

    for (const journal of journals) {
      if (!journal) continue;
      for (const highlight of journal.highlights) {
        highlight.tags.forEach(t => tags.add(t));
      }
      for (const note of journal.notes) {
        note.tags.forEach(t => tags.add(t));
      }
    }

    return Array.from(tags).sort();
  }

  /**
   * Search across highlights and notes
   */
  search(
    query: string,
    options?: { bookId?: string }
  ): { highlights: TextHighlight[]; notes: Note[] } {
    const lowerQuery = query.toLowerCase();
    const results = {
      highlights: [] as TextHighlight[],
      notes: [] as Note[],
    };

    const journals = options?.bookId
      ? [this.journals.get(options.bookId)].filter(Boolean)
      : Array.from(this.journals.values());

    for (const journal of journals) {
      if (!journal) continue;

      // Search highlights
      for (const highlight of journal.highlights) {
        if (
          highlight.text.toLowerCase().includes(lowerQuery) ||
          highlight.note?.toLowerCase().includes(lowerQuery) ||
          highlight.tags.some(t => t.toLowerCase().includes(lowerQuery))
        ) {
          results.highlights.push(highlight);
        }
      }

      // Search notes
      for (const note of journal.notes) {
        if (
          note.content.toLowerCase().includes(lowerQuery) ||
          note.tags.some(t => t.toLowerCase().includes(lowerQuery))
        ) {
          results.notes.push(note);
        }
      }
    }

    return results;
  }
}

// Singleton instance
let journalManager: JournalManager | null = null;

export function getJournalManager(): JournalManager {
  if (!journalManager) {
    journalManager = new JournalManager();
  }
  return journalManager;
}
