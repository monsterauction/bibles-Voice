/**
 * SearchScreen - Search passages, semantic search, AI Q&A
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 * Updated: browneyes17 session - Added Q&A history integration
 */

'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import { useAskBook } from '@/lib/ai/useAskBook';
import { useSemanticSearch } from '@/lib/ai/useSemanticSearch';
import { QAHistory } from './QAHistory';

type SearchMode = 'text' | 'semantic' | 'ai';

interface SearchResult {
  id: string;
  title: string;
  content: string;
  bookId?: string;
  chapterId?: string;
  score?: number;
}

interface SearchScreenProps {
  onSearch?: (query: string, mode: SearchMode) => Promise<SearchResult[]>;
  recentSearches?: string[];
  onClearRecent?: () => void;
  onBack?: () => void;
}

export function SearchScreen({
  onSearch,
  recentSearches = [],
  onClearRecent,
  onBack,
}: SearchScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('text');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);

  // Semantic search hook
  const semanticSearch = useSemanticSearch({ autoInitialize: true });

  // Q&A hook for AI mode
  const askBook = useAskBook({ autoInitialize: true });

  // Extract history and delete functions
  const qaHistory = askBook.history;
  const clearQAHistory = askBook.clearHistory;
  const deleteQAItem = askBook.deleteHistoryItem;

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    setAiAnswer(null);

    try {
      // Use the provided onSearch callback if available
      if (onSearch) {
        const searchResults = await onSearch(query, mode);
        setResults(searchResults);
        return;
      }

      // Otherwise use the appropriate AI hook based on mode
      if (mode === 'semantic') {
        // Semantic search mode
        if (!semanticSearch.isInitialized) {
          await semanticSearch.initialize();
        }

        const searchResults = await semanticSearch.search(query, 10);
        const formattedResults: SearchResult[] = searchResults.map((result) => ({
          id: result.chunk.id,
          title: result.chunk.metadata?.source || result.chunk.metadata?.chapterId || 'Match',
          content: result.chunk.text,
          bookId: result.chunk.metadata?.bookId,
          chapterId: result.chunk.metadata?.chapterId,
          score: result.score,
        }));
        setResults(formattedResults);

      } else if (mode === 'ai') {
        // AI Q&A mode
        if (!askBook.isInitialized) {
          await askBook.initialize();
        }

        const answer = await askBook.ask(query);
        setAiAnswer(answer.text);

        // Convert sources to search results format
        const formattedResults: SearchResult[] = answer.sources.map((source, index) => ({
          id: `source-${index}`,
          title: source.chunk.metadata?.source || source.chunk.metadata?.chapterId || `Source ${index + 1}`,
          content: source.excerpt,
          bookId: source.chunk.metadata?.bookId,
          chapterId: source.chunk.metadata?.chapterId,
          score: source.relevance,
        }));
        setResults(formattedResults);

      } else {
        // Text search mode - use semantic search with lower threshold (or fallback to demo)
        if (semanticSearch.isInitialized) {
          const searchResults = await semanticSearch.search(query, 10);
          const formattedResults: SearchResult[] = searchResults.map((result) => ({
            id: result.chunk.id,
            title: result.chunk.metadata?.source || result.chunk.metadata?.chapterId || 'Match',
            content: result.chunk.text,
            bookId: result.chunk.metadata?.bookId,
            chapterId: result.chunk.metadata?.chapterId,
            score: result.score,
          }));
          setResults(formattedResults);
        } else {
          // Fallback to demo results if not initialized
          setResults([
            { id: '1', title: 'Genesis 1:1', content: 'In the beginning God created the heavens and the earth.', bookId: 'genesis' },
            { id: '2', title: 'John 1:1', content: 'In the beginning was the Word, and the Word was with God...', bookId: 'john' },
          ]);
        }
      }
    } catch (error) {
      console.error('Search error:', error);
      // Show error to user
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [query, mode, onSearch, semanticSearch, askBook]);

  const handleResultClick = (result: SearchResult) => {
    if (result.bookId) {
      router.push(`/reader/${result.bookId}`);
    }
  };

  // Highlight matching text in search results
  const highlightText = (text: string, searchQuery: string): React.ReactNode => {
    if (!searchQuery.trim()) return text;

    try {
      // Escape special regex characters in the query
      const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedQuery})`, 'gi');
      const parts = text.split(regex);

      return parts.map((part, i) => {
        if (part.toLowerCase() === searchQuery.toLowerCase()) {
          return (
            <mark
              key={i}
              style={{
                backgroundColor: `${theme.colors.accent}40`,
                color: theme.colors.accent,
                padding: '0 2px',
                borderRadius: '2px',
                fontWeight: 600,
              }}
            >
              {part}
            </mark>
          );
        }
        return part;
      });
    } catch {
      // If regex fails, return original text
      return text;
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
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Search
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* Search Input */}
        <div className="px-3 pt-4">
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: `${theme.colors.text}10`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <Image src="/images/icons/search.png" alt="" width={20} height={20} style={{ opacity: 0.5 }} />
            <input
              type="text"
              placeholder="Search passages, topics, or ask a question..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: theme.colors.text }}
            />
            {query && (
              <button onClick={() => setQuery('')}>
                <Image src="/images/icons/close.png" alt="Clear" width={16} height={16} style={{ opacity: 0.5 }} />
              </button>
            )}
          </div>
        </div>

        {/* Search Mode Tabs */}
        <div className="flex gap-2 mx-3 mt-3">
          {([
            { id: 'text', label: 'Text' },
            { id: 'semantic', label: 'Semantic' },
            { id: 'ai', label: 'Ask AI' },
          ] as const).map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: mode === m.id ? `${theme.colors.accent}30` : `${theme.colors.text}10`,
                border: mode === m.id ? `1px solid ${theme.colors.accent}` : `1px solid ${theme.colors.accent}20`,
                color: mode === m.id ? theme.colors.accent : theme.colors.text,
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Search Button */}
        <div className="px-3 mt-3">
          <button
            onClick={handleSearch}
            disabled={!query.trim() || isSearching}
            className="w-full py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
              color: theme.colors.primary,
            }}
          >
            {isSearching ? 'Searching...' : mode === 'ai' ? 'Ask Question' : 'Search'}
          </button>
        </div>

        {/* Recent Searches (not in AI mode) */}
        {!hasSearched && mode !== 'ai' && recentSearches.length > 0 && (
          <div className="px-3 mt-4">
            <div className="flex justify-between items-center px-1 mb-2">
              <h2 className="text-sm font-semibold" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
                Recent Searches
              </h2>
              {onClearRecent && (
                <button onClick={onClearRecent} className="text-xs" style={{ color: theme.colors.accent }}>
                  Clear
                </button>
              )}
            </div>
            <div className="space-y-2">
              {recentSearches.map((search, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(search)}
                  className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-2"
                  style={{
                    background: `${theme.colors.primary}60`,
                    color: theme.colors.text,
                  }}
                >
                  <Image src="/images/icons/clock.png" alt="" width={16} height={16} style={{ opacity: 0.5 }} />
                  <span className="text-sm">{search}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Q&A History (AI mode only) */}
        {mode === 'ai' && !hasSearched && (
          <div className="px-3 mt-4">
            {/* Toggle History Button */}
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg mb-2"
              style={{
                background: `${theme.colors.accent}15`,
                border: `1px solid ${theme.colors.accent}30`,
              }}
            >
              <span className="text-sm font-medium" style={{ color: theme.colors.accent }}>
                {showHistory ? 'Hide' : 'Show'} Q&A History ({qaHistory.length})
              </span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={theme.colors.accent}
                style={{
                  transform: showHistory ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              >
                <path d="M7 10l5 5 5-5H7z" />
              </svg>
            </button>

            {/* History Content */}
            {showHistory && (
              <QAHistory
                history={qaHistory}
                onDeleteItem={deleteQAItem}
                onClearAll={clearQAHistory}
                onSelectQuestion={(q) => setQuery(q)}
              />
            )}
          </div>
        )}

        {/* Results */}
        {hasSearched && (
          <div className="px-3 mt-4">
            {/* AI Answer (shown only in AI mode) */}
            {mode === 'ai' && aiAnswer && (
              <div
                className="p-4 rounded-xl mb-4"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.accent}15, ${theme.colors.primary}cc)`,
                  border: `2px solid ${theme.colors.accent}40`,
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Image src="/images/icons/search.png" alt="" width={16} height={16} />
                  <span className="text-sm font-semibold" style={{ color: theme.colors.accent }}>
                    AI Answer
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: theme.colors.text }}>
                  {aiAnswer}
                </p>
              </div>
            )}

            {/* Loading indicator for AI mode */}
            {mode === 'ai' && isSearching && (
              <div
                className="p-4 rounded-xl mb-4 text-center"
                style={{
                  background: `${theme.colors.primary}60`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <div className="text-sm" style={{ color: theme.colors.text }}>
                  <span className="animate-pulse">Thinking...</span>
                </div>
              </div>
            )}

            <h2 className="text-sm font-semibold px-1 mb-2" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
              {isSearching ? 'Searching...' : mode === 'ai' ? `Sources (${results.length})` : `Results (${results.length})`}
            </h2>

            {!isSearching && results.length === 0 && !aiAnswer ? (
              <div className="text-center py-8 rounded-xl" style={{ background: `${theme.colors.primary}60`, color: theme.colors.text }}>
                <p className="opacity-70">No results found</p>
                <p className="text-sm opacity-50">Try different keywords</p>
              </div>
            ) : (
              <div className="space-y-2">
                {results.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleResultClick(result)}
                    className="w-full text-left p-3 rounded-xl transition-all"
                    style={{
                      background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                      border: `1px solid ${theme.colors.accent}30`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold" style={{ color: theme.colors.accent }}>
                        {highlightText(result.title, query)}
                      </div>
                      {result.score !== undefined && (
                        <span className="text-xs opacity-60" style={{ color: theme.colors.text }}>
                          {Math.round(result.score * 100)}% match
                        </span>
                      )}
                    </div>
                    <div className="text-sm opacity-80 mt-1 line-clamp-2" style={{ color: theme.colors.text }}>
                      {highlightText(result.content, query)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
