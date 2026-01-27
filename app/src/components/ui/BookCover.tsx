'use client';

/**
 * BiblesVoice Book Cover Component
 * 3D opening animation like a real book
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

import React, { useState, useCallback } from 'react';
import { useTheme } from '@/lib/theme';

interface BookCoverProps {
  onOpen?: () => void;
  children?: React.ReactNode;
}

export function BookCover({ onOpen, children }: BookCoverProps) {
  const { theme } = useTheme();
  const [isOpening, setIsOpening] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleTap = useCallback(() => {
    if (isOpen || isOpening) return;

    setIsOpening(true);

    // After animation completes, mark as fully open
    setTimeout(() => {
      setIsOpen(true);
      onOpen?.();
    }, 800);
  }, [isOpen, isOpening, onOpen]);

  // If book is fully open, just show the content
  if (isOpen) {
    return <>{children}</>;
  }

  return (
    <div className="book-container">
      {/* Content behind the cover */}
      <div className="book-content">
        {children}
      </div>

      {/* The cover that opens */}
      <div
        className={`book-cover ${isOpening ? 'opening' : ''}`}
        onClick={handleTap}
        style={{
          backgroundImage: `url(${theme.cover})`,
        }}
      >
        {!isOpening && (
          <div className="tap-hint">
            <span>TAP TO OPEN</span>
          </div>
        )}
      </div>

      <style jsx>{`
        .book-container {
          position: relative;
          width: 100%;
          height: 100%;
          perspective: 2000px;
          overflow: hidden;
        }

        .book-content {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 100%;
        }

        .book-cover {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 100%;
          background-size: 100% 100%;
          background-position: center;
          background-repeat: no-repeat;
          cursor: pointer;
          z-index: 50;
          transform-origin: left center;
          transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
          box-shadow:
            5px 0 15px rgba(0, 0, 0, 0.3),
            inset -5px 0 20px rgba(0, 0, 0, 0.2);
        }

        .book-cover.opening {
          transform: rotateY(-170deg);
          box-shadow:
            -5px 0 15px rgba(0, 0, 0, 0.3),
            inset 5px 0 20px rgba(0, 0, 0, 0.2);
        }

        .tap-hint {
          position: absolute;
          bottom: 80px;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255, 255, 255, 0.8);
          font-size: 16px;
          font-family: var(--font-ui);
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8);
          animation: pulse 2s infinite;
          letter-spacing: 2px;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

/**
 * Hook to control book cover state from parent
 */
export function useBookCover() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  return { isOpen, open, close, toggle };
}
