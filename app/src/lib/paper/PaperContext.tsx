'use client';

/**
 * BiblesVoice Paper Context
 * Provides paper style state management across the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PaperStyle, PAPER_STYLES, DEFAULT_PAPER, getPaper } from './config';

interface PaperContextType {
  paper: PaperStyle;
  paperId: string;
  setPaperId: (id: string) => void;
  availablePapers: PaperStyle[];
  getPaperStyle: () => React.CSSProperties;
}

const PaperContext = createContext<PaperContextType | undefined>(undefined);

const PAPER_STORAGE_KEY = 'bv_paper';

export function PaperProvider({ children }: { children: React.ReactNode }) {
  const [paperId, setPaperIdState] = useState<string>(DEFAULT_PAPER);
  const [mounted, setMounted] = useState(false);

  // Load saved paper on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(PAPER_STORAGE_KEY);
      if (saved && PAPER_STYLES.find(p => p.id === saved)) {
        setPaperIdState(saved);
      }
      setMounted(true);
    }
  }, []);

  // Save to localStorage when paper changes
  useEffect(() => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.setItem(PAPER_STORAGE_KEY, paperId);
    }
  }, [paperId, mounted]);

  const setPaperId = useCallback((id: string) => {
    if (PAPER_STYLES.find(p => p.id === id)) {
      setPaperIdState(id);
    }
  }, []);

  const getPaperStyle = useCallback((): React.CSSProperties => {
    const currentPaper = getPaper(paperId);
    return {
      background: currentPaper.image
        ? `url(${currentPaper.image})`
        : currentPaper.css.background,
      backgroundColor: currentPaper.css.background,
      color: currentPaper.css.color,
      textShadow: currentPaper.css.textShadow,
      backgroundSize: currentPaper.image ? 'cover' : undefined,
      backgroundPosition: currentPaper.image ? 'center' : undefined,
    };
  }, [paperId]);

  const value: PaperContextType = {
    paper: getPaper(paperId),
    paperId,
    setPaperId,
    availablePapers: PAPER_STYLES,
    getPaperStyle,
  };

  // Prevent flash of wrong paper
  if (!mounted) {
    return null;
  }

  return (
    <PaperContext.Provider value={value}>
      {children}
    </PaperContext.Provider>
  );
}

export function usePaper(): PaperContextType {
  const context = useContext(PaperContext);
  if (context === undefined) {
    throw new Error('usePaper must be used within a PaperProvider');
  }
  return context;
}

// Hook for getting paper CSS styles
export function usePaperStyles() {
  const { paper } = usePaper();

  return {
    background: paper.image
      ? `url(${paper.image})`
      : paper.css.background,
    backgroundColor: paper.css.background,
    color: paper.css.color,
    textShadow: paper.css.textShadow,
    backgroundSize: paper.image ? 'cover' : undefined,
    backgroundPosition: paper.image ? 'center' : undefined,
  };
}
