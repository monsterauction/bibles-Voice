'use client';

/**
 * BiblesVoice Typography Context
 * Manages body and heading font selection
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  FontOption,
  BODY_FONTS,
  HEADING_FONTS,
  DEFAULT_BODY_FONT,
  DEFAULT_HEADING_FONT,
  getBodyFont,
  getHeadingFont,
  generateGoogleFontsUrl,
} from './config';

interface TypographyContextType {
  bodyFont: FontOption;
  headingFont: FontOption;
  bodyFontId: string;
  headingFontId: string;
  setBodyFontId: (id: string) => void;
  setHeadingFontId: (id: string) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  lineHeight: number;
  setLineHeight: (height: number) => void;
  availableBodyFonts: FontOption[];
  availableHeadingFonts: FontOption[];
}

const TypographyContext = createContext<TypographyContextType | undefined>(undefined);

const STORAGE_KEYS = {
  bodyFont: 'bv_body_font',
  headingFont: 'bv_heading_font',
  fontSize: 'bv_font_size',
  lineHeight: 'bv_line_height',
};

// Track loaded fonts to avoid duplicate requests
const loadedFonts = new Set<string>();

export function TypographyProvider({ children }: { children: React.ReactNode }) {
  const [bodyFontId, setBodyFontIdState] = useState<string>(DEFAULT_BODY_FONT);
  const [headingFontId, setHeadingFontIdState] = useState<string>(DEFAULT_HEADING_FONT);
  const [fontSize, setFontSizeState] = useState<number>(18);
  const [lineHeight, setLineHeightState] = useState<number>(1.8);
  const [mounted, setMounted] = useState(false);

  // Load saved preferences on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedBody = localStorage.getItem(STORAGE_KEYS.bodyFont);
      const savedHeading = localStorage.getItem(STORAGE_KEYS.headingFont);
      const savedSize = localStorage.getItem(STORAGE_KEYS.fontSize);
      const savedHeight = localStorage.getItem(STORAGE_KEYS.lineHeight);

      if (savedBody && BODY_FONTS.find(f => f.id === savedBody)) {
        setBodyFontIdState(savedBody);
      }
      if (savedHeading && HEADING_FONTS.find(f => f.id === savedHeading)) {
        setHeadingFontIdState(savedHeading);
      }
      if (savedSize) {
        const size = parseInt(savedSize);
        if (size >= 12 && size <= 32) setFontSizeState(size);
      }
      if (savedHeight) {
        const height = parseFloat(savedHeight);
        if (height >= 1.2 && height <= 2.5) setLineHeightState(height);
      }

      setMounted(true);
    }
  }, []);

  // Load Google Font when font changes
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;

    const fontsToLoad = [bodyFontId, headingFontId].filter(id => !loadedFonts.has(id));

    if (fontsToLoad.length === 0) return;

    const url = generateGoogleFontsUrl(fontsToLoad);
    if (!url) return;

    // Create link element for Google Fonts
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);

    // Mark fonts as loaded
    fontsToLoad.forEach(id => loadedFonts.add(id));
  }, [bodyFontId, headingFontId, mounted]);

  // Apply CSS variables when fonts change
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    const bodyFont = getBodyFont(bodyFontId);
    const headingFont = getHeadingFont(headingFontId);

    root.style.setProperty('--font-body', bodyFont.family);
    root.style.setProperty('--font-heading', headingFont.family);
    root.style.setProperty('--font-size-base', `${fontSize}px`);
    root.style.setProperty('--line-height-base', String(lineHeight));

    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.bodyFont, bodyFontId);
    localStorage.setItem(STORAGE_KEYS.headingFont, headingFontId);
    localStorage.setItem(STORAGE_KEYS.fontSize, String(fontSize));
    localStorage.setItem(STORAGE_KEYS.lineHeight, String(lineHeight));
  }, [bodyFontId, headingFontId, fontSize, lineHeight, mounted]);

  const setBodyFontId = useCallback((id: string) => {
    if (BODY_FONTS.find(f => f.id === id)) {
      setBodyFontIdState(id);
    }
  }, []);

  const setHeadingFontId = useCallback((id: string) => {
    if (HEADING_FONTS.find(f => f.id === id)) {
      setHeadingFontIdState(id);
    }
  }, []);

  const setFontSize = useCallback((size: number) => {
    if (size >= 12 && size <= 32) {
      setFontSizeState(size);
    }
  }, []);

  const setLineHeight = useCallback((height: number) => {
    if (height >= 1.2 && height <= 2.5) {
      setLineHeightState(height);
    }
  }, []);

  const value: TypographyContextType = {
    bodyFont: getBodyFont(bodyFontId),
    headingFont: getHeadingFont(headingFontId),
    bodyFontId,
    headingFontId,
    setBodyFontId,
    setHeadingFontId,
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    availableBodyFonts: BODY_FONTS,
    availableHeadingFonts: HEADING_FONTS,
  };

  if (!mounted) {
    return null;
  }

  return (
    <TypographyContext.Provider value={value}>
      {children}
    </TypographyContext.Provider>
  );
}

export function useTypography(): TypographyContextType {
  const context = useContext(TypographyContext);
  if (context === undefined) {
    throw new Error('useTypography must be used within a TypographyProvider');
  }
  return context;
}

// Convenience hooks
export function useBodyFont() {
  const { bodyFont, bodyFontId, setBodyFontId, availableBodyFonts } = useTypography();
  return { font: bodyFont, fontId: bodyFontId, setFontId: setBodyFontId, options: availableBodyFonts };
}

export function useHeadingFont() {
  const { headingFont, headingFontId, setHeadingFontId, availableHeadingFonts } = useTypography();
  return { font: headingFont, fontId: headingFontId, setFontId: setHeadingFontId, options: availableHeadingFonts };
}

export function useFontSize() {
  const { fontSize, setFontSize } = useTypography();
  return { size: fontSize, setSize: setFontSize };
}

export function useLineHeight() {
  const { lineHeight, setLineHeight } = useTypography();
  return { height: lineHeight, setHeight: setLineHeight };
}
