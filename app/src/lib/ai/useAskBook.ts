/**
 * useAskBook React Hook
 * Easy integration of AI Q&A in components
 *
 * Created: browneyes09 session - Jan 2026
 * Updated: browneyes17 session - Added localStorage persistence for history
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AskBook,
  getAskBook,
  type Answer,
  type Question,
  type AskBookConfig,
} from './ask-book';

// Storage key for Q&A history
const QA_HISTORY_STORAGE_KEY = 'biblesvoice-qa-history';

// Hook options
export interface UseAskBookOptions {
  autoInitialize?: boolean;
  bookId?: string;
  onError?: (error: Error) => void;
}

// Q&A history item
export interface QAHistoryItem {
  question: string;
  answer: Answer;
  timestamp: number;
}

// Hook return type
export interface UseAskBookReturn {
  // State
  isInitialized: boolean;
  isLoading: boolean;
  isAnswering: boolean;
  error: Error | null;
  history: QAHistoryItem[];
  currentAnswer: Answer | null;
  suggestedQuestions: string[];

  // Actions
  initialize: () => Promise<void>;
  ask: (question: string) => Promise<Answer>;
  clearHistory: () => void;
  getSuggestions: () => Promise<string[]>;
  loadHistory: () => QAHistoryItem[];
  deleteHistoryItem: (timestamp: number) => void;
}

// localStorage helpers
function loadHistoryFromStorage(bookId?: string): QAHistoryItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const key = bookId ? `${QA_HISTORY_STORAGE_KEY}-${bookId}` : QA_HISTORY_STORAGE_KEY;
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Failed to load Q&A history:', err);
  }
  return [];
}

function saveHistoryToStorage(history: QAHistoryItem[], bookId?: string): void {
  if (typeof window === 'undefined') return;

  try {
    const key = bookId ? `${QA_HISTORY_STORAGE_KEY}-${bookId}` : QA_HISTORY_STORAGE_KEY;
    // Keep only last 50 items
    const trimmed = history.slice(-50);
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to save Q&A history:', err);
  }
}

/**
 * useAskBook - React hook for AI Q&A
 */
export function useAskBook(options: UseAskBookOptions = {}): UseAskBookReturn {
  const { autoInitialize = true, bookId, onError } = options;

  // Ask book ref
  const askBookRef = useRef<AskBook | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  // State
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [history, setHistory] = useState<QAHistoryItem[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<Answer | null>(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = loadHistoryFromStorage(bookId);
    if (savedHistory.length > 0) {
      setHistory(savedHistory);
    }
  }, [bookId]);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (history.length > 0) {
      saveHistoryToStorage(history, bookId);
    }
  }, [history, bookId]);

  // Initialize
  useEffect(() => {
    askBookRef.current = getAskBook();

    if (autoInitialize) {
      initialize();
    }

    return () => {
      // Clean up session
      if (sessionIdRef.current) {
        askBookRef.current?.clearSession(sessionIdRef.current);
      }
    };
  }, []);

  // Initialize
  const initialize = useCallback(async () => {
    if (!askBookRef.current || isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      await askBookRef.current.initialize();

      // Create session
      if (bookId) {
        sessionIdRef.current = askBookRef.current.createSession(bookId);
      }

      // Get suggestions
      const suggestions = await askBookRef.current.suggestQuestions(bookId);
      setSuggestedQuestions(suggestions);

      setIsInitialized(true);
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized, bookId, onError]);

  // Ask question
  const ask = useCallback(async (question: string): Promise<Answer> => {
    if (!askBookRef.current) {
      throw new Error('AskBook not initialized');
    }

    setIsAnswering(true);
    setError(null);
    setCurrentAnswer(null);

    try {
      const answer = await askBookRef.current.ask(
        question,
        sessionIdRef.current || undefined
      );

      setCurrentAnswer(answer);

      // Add to history
      const historyItem: QAHistoryItem = {
        question,
        answer,
        timestamp: Date.now(),
      };
      setHistory(prev => [...prev, historyItem]);

      return answer;
    } catch (err) {
      setError(err as Error);
      onError?.(err as Error);
      throw err;
    } finally {
      setIsAnswering(false);
    }
  }, [onError]);

  // Clear history
  const clearHistory = useCallback(() => {
    setHistory([]);
    setCurrentAnswer(null);

    // Clear from localStorage
    if (typeof window !== 'undefined') {
      const key = bookId ? `${QA_HISTORY_STORAGE_KEY}-${bookId}` : QA_HISTORY_STORAGE_KEY;
      localStorage.removeItem(key);
    }

    if (sessionIdRef.current && askBookRef.current) {
      askBookRef.current.clearSession(sessionIdRef.current);
      sessionIdRef.current = askBookRef.current.createSession(bookId || 'default');
    }
  }, [bookId]);

  // Load history from storage (can be called manually)
  const loadHistory = useCallback((): QAHistoryItem[] => {
    const savedHistory = loadHistoryFromStorage(bookId);
    setHistory(savedHistory);
    return savedHistory;
  }, [bookId]);

  // Delete a specific history item by timestamp
  const deleteHistoryItem = useCallback((timestamp: number) => {
    setHistory(prev => {
      const updated = prev.filter(item => item.timestamp !== timestamp);
      saveHistoryToStorage(updated, bookId);
      return updated;
    });
  }, [bookId]);

  // Get suggestions
  const getSuggestions = useCallback(async (): Promise<string[]> => {
    if (!askBookRef.current) return [];

    const suggestions = await askBookRef.current.suggestQuestions(bookId);
    setSuggestedQuestions(suggestions);
    return suggestions;
  }, [bookId]);

  return {
    // State
    isInitialized,
    isLoading,
    isAnswering,
    error,
    history,
    currentAnswer,
    suggestedQuestions,

    // Actions
    initialize,
    ask,
    clearHistory,
    getSuggestions,
    loadHistory,
    deleteHistoryItem,
  };
}
