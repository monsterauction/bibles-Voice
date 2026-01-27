'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme, THEME_LIST } from '@/lib/theme';

export type MenuItemId =
  | 'voicetraining'
  | 'soundscapes'
  | 'journal'
  | 'handwriting'
  | 'achievements'
  | 'search'
  | 'stats'
  | 'multivoice'
  | 'marketplace'
  | 'scanner'
  | 'landscape'
  | 'settings'
  | 'videos'
  | 'help'
  | 'cover';

interface MenuItem {
  id: MenuItemId;
  label: string;
  icon: string;
  href: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'voicetraining',
    label: 'Train Your Voice',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 01_17_19 PM.png',
    href: '/settings/voice-training',
  },
  {
    id: 'soundscapes',
    label: 'Soundscapes',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_57_45 AM.png',
    href: '/soundscapes',
  },
  {
    id: 'journal',
    label: 'Journal & Notes',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_04_05 AM.png',
    href: '/journal',
  },
  {
    id: 'handwriting',
    label: 'Handwriting Tools',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 02_40_10 PM.png',
    href: '/handwriting',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_05_39 AM.png',
    href: '/achievements',
  },
  {
    id: 'search',
    label: 'Search',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_15_11 AM.png',
    href: '/search',
  },
  {
    id: 'stats',
    label: 'Reading Stats',
    icon: '/images/icons/ChatGPT Image Jan 13, 2026, 10_13_02 AM.png',
    href: '/stats',
  },
  {
    id: 'multivoice',
    label: 'Multi-Voice',
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_48_40 PM.png',
    href: '/multivoice',
  },
  {
    id: 'marketplace',
    label: 'Voice Marketplace',
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_48_40 PM.png',
    href: '/marketplace',
  },
  {
    id: 'scanner',
    label: 'OCR Scanner',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_15_11 AM.png',
    href: '/scanner',
  },
  {
    id: 'landscape',
    label: 'Split-Screen Mode',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 02_35_58 PM.png',
    href: '/landscape',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 12_54_09 AM.png',
    href: '/settings',
  },
  {
    id: 'videos',
    label: 'Video Library',
    icon: '/images/icons/play.png',
    href: '/videos',
  },
  {
    id: 'help',
    label: 'Help & Support',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 02_28_21 PM.png',
    href: '/help',
  },
  {
    id: 'cover',
    label: 'Close Book',
    icon: '/images/icons/ChatGPT Image Jan 15, 2026, 02_24_04 PM.png',
    href: '/',
  },
];

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}


export function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const router = useRouter();
  const { themeId, setThemeId } = useTheme();
  const [showThemePicker, setShowThemePicker] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setShowThemePicker(false);
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleItemClick = (item: MenuItem) => {
    onClose();
    router.push(item.href);
  };

  const handleThemeSelect = (newThemeId: string) => {
    setThemeId(newThemeId);
  };

  // Split menu items to insert Themes between Settings and Videos
  const settingsIndex = MENU_ITEMS.findIndex(item => item.id === 'settings');

  return (
    <>
      {/* Overlay backdrop */}
      <div
        className={`hamburger-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      {/* Menu panel */}
      <div className={`hamburger-menu ${isOpen ? 'open' : ''}`}>
        <div className="menu-header">
          <span className="menu-title">{showThemePicker ? 'Choose Theme' : 'Menu'}</span>
          <button className="menu-close" onClick={onClose}>
            <Image
              src="/images/icons/ChatGPT Image Jan 15, 2026, 02_24_04 PM.png"
              alt="Close"
              width={20}
              height={20}
              unoptimized
            />
          </button>
        </div>

        {showThemePicker ? (
          /* Theme Picker Panel */
          <div className="menu-list" style={{ padding: '8px 12px' }}>
            <button
              onClick={() => setShowThemePicker(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'none',
                border: 'none',
                color: 'var(--theme-text, #F5EBD7)',
                fontSize: '14px',
                cursor: 'pointer',
                padding: '8px 0',
                marginBottom: '12px',
              }}
            >
              <span style={{ fontSize: '18px' }}>&larr;</span> Back to Menu
            </button>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                padding: '4px',
                maxHeight: '400px',
                overflowY: 'auto',
              }}
            >
              {THEME_LIST.map((theme) => {
                const isActive = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeSelect(theme.id)}
                    title={theme.name}
                    style={{
                      aspectRatio: '2/3',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      transition: 'transform 0.15s, border-color 0.15s',
                      transform: isActive ? 'scale(1.05)' : 'scale(1)',
                      border: isActive
                        ? '3px solid #D4AF37'
                        : '2px solid rgba(255,255,255,0.2)',
                      boxShadow: isActive
                        ? '0 0 10px rgba(212, 175, 55, 0.5)'
                        : '0 2px 4px rgba(0,0,0,0.3)',
                      padding: 0,
                      background: 'none',
                    }}
                  >
                    <Image
                      src={theme.cover}
                      alt={theme.name}
                      width={60}
                      height={90}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                      unoptimized
                    />
                  </button>
                );
              })}
            </div>

            <p style={{
              textAlign: 'center',
              color: 'var(--theme-text-muted, #A89880)',
              fontSize: '12px',
              marginTop: '12px',
            }}>
              {THEME_LIST.find(t => t.id === themeId)?.name || themeId}
            </p>
          </div>
        ) : (
          /* Normal Menu Items */
          <div className="menu-list">
            {MENU_ITEMS.map((item, index) => (
              <React.Fragment key={item.id}>
                <div
                  className="menu-item"
                  onClick={() => handleItemClick(item)}
                >
                  <div className="menu-icon">
                    <Image
                      src={item.icon}
                      alt={item.label}
                      width={26}
                      height={26}
                      unoptimized
                    />
                  </div>
                  <span className="menu-text">{item.label}</span>
                  <span className="menu-arrow">&rsaquo;</span>
                </div>
                {/* Insert Themes item after Settings */}
                {index === settingsIndex && (
                  <div
                    className="menu-item"
                    onClick={() => setShowThemePicker(true)}
                  >
                    <div className="menu-icon" style={{
                      width: '26px',
                      height: '26px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C0A860" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="13.5" cy="6.5" r="2.5"/>
                        <circle cx="17.5" cy="10.5" r="2.5"/>
                        <circle cx="8.5" cy="7.5" r="2.5"/>
                        <circle cx="6.5" cy="12" r="2.5"/>
                        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                      </svg>
                    </div>
                    <span className="menu-text">Themes</span>
                    <span className="menu-arrow">&rsaquo;</span>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function MenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="header-btn" onClick={onClick}>
      <Image
        src="/images/icons/ChatGPT Image Jan 15, 2026, 01_10_08 AM.png"
        alt="Menu"
        width={24}
        height={24}
        unoptimized
      />
    </button>
  );
}

export function useHamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);
  return { isOpen, open, close, toggle };
}
