/**
 * AnnotationSearch Component
 * Search across all converted handwriting notes
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useAnnotations } from '@/lib/annotations';
import { HandwritingRecognitionResult } from '@/lib/annotations/types';

interface SearchResult {
  bookId: string;
  pageId: string;
  text: string;
  recognition: HandwritingRecognitionResult;
}

interface AnnotationSearchProps {
  bookId?: string; // If provided, search only within this book
  onResultClick?: (result: SearchResult) => void;
  className?: string;
}

export function AnnotationSearch({
  bookId,
  onResultClick,
  className = '',
}: AnnotationSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { searchConvertedText } = useAnnotations({
    bookId,
  });

  const handleSearch = useCallback(
    (searchQuery: string) => {
      setQuery(searchQuery);

      if (searchQuery.trim().length < 2) {
        setResults([]);
        return;
      }

      setIsSearching(true);

      // Debounce search
      const timeoutId = setTimeout(() => {
        const searchResults = searchConvertedText(searchQuery);
        setResults(searchResults);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timeoutId);
    },
    [searchConvertedText]
  );

  // Highlight matching text
  const highlightMatch = useCallback(
    (text: string, searchTerm: string): React.ReactNode => {
      if (!searchTerm.trim()) return text;

      const regex = new RegExp(`(${escapeRegex(searchTerm)})`, 'gi');
      const parts = text.split(regex);

      return parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-[#c4a574]/30 text-[#c4a574] rounded px-0.5">
            {part}
          </mark>
        ) : (
          part
        )
      );
    },
    []
  );

  return (
    <div className={`annotation-search ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search converted notes..."
          className="w-full bg-[#1a0f0a] border border-[#c4a574] rounded-lg px-4 py-2 pl-10 text-[#c4a574] placeholder-[#c4a574]/50 focus:outline-none focus:ring-2 focus:ring-[#c4a574]/50"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c4a574]/50"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        {isSearching && (
          <svg
            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c4a574] animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
      </div>

      {/* Results */}
      {query.trim().length >= 2 && (
        <div className="mt-4 space-y-2">
          {results.length === 0 && !isSearching && (
            <p className="text-[#c4a574]/50 text-sm text-center py-4">
              No results found for "{query}"
            </p>
          )}

          {results.map((result, index) => (
            <button
              key={`${result.recognition.id}-${index}`}
              onClick={() => onResultClick?.(result)}
              className="w-full text-left bg-[#1a0f0a] hover:bg-[#2a1810] border border-[#c4a574]/30 rounded-lg p-3 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {/* Result text with highlighting */}
                  <p className="text-[#c4a574] text-sm line-clamp-3">
                    {highlightMatch(result.text, query)}
                  </p>

                  {/* Metadata */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[#c4a574]/50 text-xs">
                      {!bookId && result.bookId}
                    </span>
                    <span className="text-[#c4a574]/30">·</span>
                    <span className="text-[#c4a574]/50 text-xs">
                      Confidence: {Math.round(result.recognition.confidence * 100)}%
                    </span>
                  </div>
                </div>

                {/* Navigate icon */}
                <svg
                  className="w-5 h-5 text-[#c4a574]/30 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>
          ))}

          {/* Results count */}
          {results.length > 0 && (
            <p className="text-[#c4a574]/50 text-xs text-center pt-2">
              Found {results.length} result{results.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Escape special regex characters
 */
function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
