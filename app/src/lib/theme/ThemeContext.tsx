'use client';

/**
 * BiblesVoice Theme Context
 * Provides theme state management across the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Theme, THEMES, DEFAULT_THEME, getTheme } from './config';

interface ThemeContextType {
  theme: Theme;
  themeId: string;
  setThemeId: (id: string) => void;
  availableThemes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'bv_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<string>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  // Load saved theme on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && THEMES[saved]) {
        setThemeIdState(saved);
      }
      setMounted(true);
    }
  }, []);

  // Apply CSS variables when theme changes
  useEffect(() => {
    if (!mounted) return;

    const theme = getTheme(themeId);
    const root = document.documentElement;

    // Set CSS custom properties
    root.style.setProperty('--theme-primary', theme.colors.primary);
    root.style.setProperty('--theme-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-text', theme.colors.text);
    root.style.setProperty('--theme-text-muted', theme.colors.textMuted);
    root.style.setProperty('--theme-surface', theme.colors.surface);
    root.style.setProperty('--theme-surface-alt', theme.colors.surfaceAlt);
    root.style.setProperty('--theme-border', theme.colors.border);
    root.style.setProperty('--theme-cover', `url(${theme.cover})`);
    root.style.setProperty('--theme-background', `url(${theme.background})`);

    // Save to localStorage
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
  }, [themeId, mounted]);

  const setThemeId = useCallback((id: string) => {
    if (THEMES[id]) {
      setThemeIdState(id);
    }
  }, []);

  const value: ThemeContextType = {
    theme: getTheme(themeId),
    themeId,
    setThemeId,
    availableThemes: Object.values(THEMES),
  };

  // Prevent flash of wrong theme
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Hook for getting just the current theme colors
export function useThemeColors() {
  const { theme } = useTheme();
  return theme.colors;
}

// Hook for getting theme images
export function useThemeImages() {
  const { theme } = useTheme();
  return {
    cover: theme.cover,
    background: theme.background,
  };
}
