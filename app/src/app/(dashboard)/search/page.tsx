"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { SearchScreen } from "@/components/search/SearchScreen";
import { useSemanticSearch } from "@/lib/ai/useSemanticSearch";
import { useAskBook } from "@/lib/ai/useAskBook";

// Storage key for recent searches
const RECENT_SEARCHES_KEY = 'biblesvoice_recent_searches';
const MAX_RECENT_SEARCHES = 10;

type SearchMode = 'text' | 'semantic' | 'ai';

interface SearchResult {
  id: string;
  title: string;
  content: string;
  bookId?: string;
  chapterId?: string;
  score?: number;
}

export default function SearchPage() {
  const router = useRouter();

  // Recent searches state
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Initialize semantic search
  const {
    search: semanticSearch,
    isInitialized: semanticInitialized,
    isLoading: semanticLoading,
  } = useSemanticSearch({ autoInitialize: true });

  // Initialize AI Q&A
  const {
    ask: askAI,
    isInitialized: askInitialized,
    isAnswering,
  } = useAskBook({ autoInitialize: true });

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch {
        setRecentSearches([]);
      }
    }
  }, []);

  // Save a search to recent searches
  const addRecentSearch = useCallback((query: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== query.toLowerCase());
      const updated = [query, ...filtered].slice(0, MAX_RECENT_SEARCHES);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  }, []);

  // Unified search handler
  const handleSearch = useCallback(async (query: string, mode: SearchMode): Promise<SearchResult[]> => {
    // Save to recent searches
    addRecentSearch(query);

    try {
      if (mode === 'text') {
        // Text mode uses semantic search with higher topK for broader results
        // In the future, this could be a simpler text match
        const results = await semanticSearch(query, 20);
        return results.map((result, index) => ({
          id: result.chunk.id || `result-${index}`,
          title: result.chunk.metadata?.source || `Match ${index + 1}`,
          content: result.chunk.text,
          bookId: result.chunk.metadata?.bookId,
          chapterId: result.chunk.metadata?.chapterId,
          score: result.score,
        }));
      }

      if (mode === 'semantic') {
        // Semantic search - vector similarity
        const results = await semanticSearch(query, 10);
        return results.map((result, index) => ({
          id: result.chunk.id || `result-${index}`,
          title: result.chunk.metadata?.source || `Match ${index + 1}`,
          content: result.chunk.text,
          bookId: result.chunk.metadata?.bookId,
          chapterId: result.chunk.metadata?.chapterId,
          score: result.score,
        }));
      }

      if (mode === 'ai') {
        // AI Q&A mode
        const answer = await askAI(query);

        // Convert AI answer to search result format
        const results: SearchResult[] = [];

        // Main answer as first result
        results.push({
          id: 'ai-answer',
          title: 'AI Answer',
          content: answer.text,
          score: answer.confidence,
        });

        // Add sources as additional results
        if (answer.sources && answer.sources.length > 0) {
          answer.sources.forEach((source, index) => {
            results.push({
              id: `source-${index}`,
              title: source.chunk.metadata?.source || `Source ${index + 1}`,
              content: source.excerpt || source.chunk.text,
              bookId: source.chunk.metadata?.bookId,
              chapterId: source.chunk.metadata?.chapterId,
              score: source.relevance,
            });
          });
        }

        return results;
      }

      return [];
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }, [semanticSearch, askAI, addRecentSearch]);

  return (
    <SearchScreen
      onBack={() => router.back()}
      onSearch={handleSearch}
      recentSearches={recentSearches}
      onClearRecent={clearRecentSearches}
    />
  );
}
