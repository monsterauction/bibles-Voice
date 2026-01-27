/**
 * JournalScreen - Notes, highlights, and bookmarks
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import {
  HIGHLIGHT_COLORS,
  HighlightColor,
  TextHighlight,
  Bookmark,
  Note,
} from '@/lib/immersion/journaling';

type FilterType = 'all' | 'highlights' | 'notes' | 'bookmarks';

interface JournalEntry {
  id: string;
  type: 'highlight' | 'note' | 'bookmark';
  title: string;
  content: string;
  color?: HighlightColor;
  createdAt: number;
  bookId?: string;
}

interface JournalScreenProps {
  highlights?: TextHighlight[];
  bookmarks?: Bookmark[];
  notes?: Note[];
  selectedColor?: HighlightColor;
  onColorSelect?: (color: HighlightColor) => void;
  onEntryClick?: (entry: JournalEntry) => void;
  onDeleteEntry?: (id: string, type: 'highlight' | 'note' | 'bookmark') => void;
  onConvertHandwriting?: () => void;
  handwrittenCount?: number;
  onBack?: () => void;
}

export function JournalScreen({
  highlights = [],
  bookmarks = [],
  notes = [],
  selectedColor = 'yellow',
  onColorSelect,
  onEntryClick,
  onDeleteEntry,
  onConvertHandwriting,
  handwrittenCount = 0,
  onBack,
}: JournalScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Combine all entries
  const allEntries: JournalEntry[] = [
    ...highlights.map((h) => ({
      id: h.id,
      type: 'highlight' as const,
      title: h.chapterId || 'Unknown',
      content: h.text,
      color: h.color,
      createdAt: h.createdAt,
      bookId: h.bookId,
    })),
    ...notes.map((n) => ({
      id: n.id,
      type: 'note' as const,
      title: n.chapterId || 'Unknown',
      content: n.content,
      createdAt: n.createdAt,
      bookId: n.bookId,
    })),
    ...bookmarks.map((b) => ({
      id: b.id,
      type: 'bookmark' as const,
      title: b.title,
      content: b.note || 'Bookmarked',
      createdAt: b.createdAt,
      bookId: b.bookId,
    })),
  ].sort((a, b) => b.createdAt - a.createdAt);

  // Filter entries
  const filteredEntries = allEntries.filter((entry) => {
    const matchesFilter = filter === 'all' ||
      (filter === 'highlights' && entry.type === 'highlight') ||
      (filter === 'notes' && entry.type === 'note') ||
      (filter === 'bookmarks' && entry.type === 'bookmark');

    const matchesSearch = !searchQuery ||
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Format date
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Get entry type label
  const getTypeLabel = (type: 'highlight' | 'note' | 'bookmark') => {
    switch (type) {
      case 'highlight': return 'Highlighted';
      case 'note': return 'Note';
      case 'bookmark': return 'Bookmark';
    }
  };

  // Get entry icon
  const getEntryIcon = (type: 'highlight' | 'note' | 'bookmark') => {
    switch (type) {
      case 'highlight': return '/images/icons/highlighter.png';
      case 'note': return '/images/icons/journal.png';
      case 'bookmark': return '/images/icons/bookmark.png';
    }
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

        <h1
          className="text-xl"
          style={{
            fontFamily: headingFont.family,
            color: theme.colors.accent,
          }}
        >
          Journal & Notes
        </h1>

        <button
          onClick={() => setShowSearch(!showSearch)}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/search.png" alt="Search" width={24} height={24} />
        </button>
      </header>

      {/* Search Bar (collapsible) */}
      {showSearch && (
        <div className="px-4 py-2" style={{ background: `${theme.colors.primary}cc` }}>
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg text-sm"
            style={{
              background: `${theme.colors.text}10`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* Filter Buttons */}
        <div className="flex gap-2 mx-3 my-3">
          {(['all', 'highlights', 'notes', 'bookmarks'] as FilterType[]).map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: filter === filterOption
                  ? `${theme.colors.accent}30`
                  : `${theme.colors.text}10`,
                border: filter === filterOption
                  ? `1px solid ${theme.colors.accent}`
                  : `1px solid ${theme.colors.accent}20`,
                color: filter === filterOption
                  ? theme.colors.accent
                  : theme.colors.text,
              }}
            >
              {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
            </button>
          ))}
        </div>

        {/* Highlight Colors */}
        <div className="px-3 mt-2">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Highlight Colors
          </h2>
          <div className="flex gap-3 px-1">
            {(Object.keys(HIGHLIGHT_COLORS) as HighlightColor[]).map((color) => (
              <button
                key={color}
                onClick={() => onColorSelect?.(color)}
                className="w-8 h-8 rounded-full transition-all"
                style={{
                  background: HIGHLIGHT_COLORS[color].bg,
                  border: selectedColor === color
                    ? `3px solid ${theme.colors.accent}`
                    : `2px solid ${HIGHLIGHT_COLORS[color].text}40`,
                  transform: selectedColor === color ? 'scale(1.1)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Handwritten Notes Section */}
        {handwrittenCount > 0 && (
          <div className="px-3 mt-4">
            <h2
              className="text-sm font-semibold px-1 mb-2"
              style={{
                fontFamily: headingFont.family,
                color: theme.colors.accent,
              }}
            >
              Handwritten Notes
            </h2>
            <div
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                border: `1px solid ${theme.colors.accent}30`,
              }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: `${theme.colors.accent}30` }}
              >
                <Image src="/images/icons/edit.png" alt="Handwritten" width={24} height={24} />
              </div>
              <div className="flex-1">
                <div className="font-semibold" style={{ color: theme.colors.text }}>
                  {handwrittenCount} annotations not converted
                </div>
                <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                  Convert to searchable text
                </div>
              </div>
              <button
                onClick={onConvertHandwriting}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold"
                style={{
                  background: `${theme.colors.accent}20`,
                  border: `1px solid ${theme.colors.accent}50`,
                  color: theme.colors.accent,
                }}
              >
                Convert
              </button>
            </div>
          </div>
        )}

        {/* Recent Entries */}
        <div className="px-3 mt-4">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Recent Entries ({filteredEntries.length})
          </h2>

          {filteredEntries.length === 0 ? (
            <div
              className="text-center py-8 rounded-xl"
              style={{
                background: `${theme.colors.primary}60`,
                color: theme.colors.text,
              }}
            >
              <Image
                src="/images/icons/journal.png"
                alt="No entries"
                width={48}
                height={48}
                className="mx-auto mb-2 opacity-50"
              />
              <p className="opacity-70">No entries yet</p>
              <p className="text-sm opacity-50">Start highlighting and taking notes!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                  style={{
                    background: entry.type === 'highlight' && entry.color
                      ? `${HIGHLIGHT_COLORS[entry.color].bg}30`
                      : `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                  onClick={() => onEntryClick?.(entry)}
                >
                  {/* Icon */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: entry.type === 'highlight' && entry.color
                        ? `${HIGHLIGHT_COLORS[entry.color].bg}60`
                        : `${theme.colors.accent}30`,
                    }}
                  >
                    <Image
                      src={getEntryIcon(entry.type)}
                      alt={entry.type}
                      width={22}
                      height={22}
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-semibold truncate"
                      style={{ color: theme.colors.text }}
                    >
                      {entry.title}
                    </div>
                    <div
                      className="text-sm opacity-80 truncate"
                      style={{ color: theme.colors.text }}
                    >
                      {entry.content.length > 50
                        ? `"${entry.content.substring(0, 50)}..."`
                        : `"${entry.content}"`}
                    </div>
                    <div
                      className="text-xs opacity-50 mt-1"
                      style={{ color: theme.colors.text }}
                    >
                      {getTypeLabel(entry.type)} • {formatDate(entry.createdAt)}
                    </div>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEntry?.(entry.id, entry.type);
                    }}
                    className="p-2 rounded-full"
                    style={{ background: `${theme.colors.accent}20` }}
                  >
                    <Image src="/images/icons/trash.png" alt="Delete" width={16} height={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
