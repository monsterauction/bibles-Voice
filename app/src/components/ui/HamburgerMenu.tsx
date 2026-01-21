'use client';

/**
 * BiblesVoice Hamburger Menu
 * 7 secondary menu items with custom brass/gold icons
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

import React, { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export type MenuItemId =
  | 'soundscapes'
  | 'journal'
  | 'achievements'
  | 'search'
  | 'stats'
  | 'settings'
  | 'help';

interface MenuItem {
  id: MenuItemId;
  label: string;
  icon: string;
  href: string;
  description?: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'soundscapes',
    label: 'Soundscapes',
    icon: '/images/icons/lamp.png',
    href: '/soundscapes',
    description: 'Ambient audio backgrounds',
  },
  {
    id: 'journal',
    label: 'Journal & Notes',
    icon: '/images/icons/journal.png',
    href: '/journal',
    description: 'Highlights, bookmarks, notes',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    icon: '/images/icons/trophy.png',
    href: '/achievements',
    description: 'Badges, progress, XP',
  },
  {
    id: 'search',
    label: 'Search',
    icon: '/images/icons/search.png',
    href: '/search',
    description: 'Find passages, semantic search',
  },
  {
    id: 'stats',
    label: 'Reading Stats',
    icon: '/images/icons/pocket-watch.png',
    href: '/stats',
    description: 'Analytics, time spent',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: '/images/icons/settings.png',
    href: '/settings',
    description: 'Paper, fonts, preferences',
  },
  {
    id: 'help',
    label: 'Help & Support',
    icon: '/images/icons/info.png',
    href: '/help',
    description: 'FAQ, contact',
  },
];

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="menu-backdrop" onClick={onClose} />

      {/* Menu Panel */}
      <div className="menu-panel">
        <div className="menu-header">
          <h2 className="menu-title">Menu</h2>
          <button className="close-btn" onClick={onClose}>
            <Image
              src="/images/icons/close.png"
              alt="Close"
              width={24}
              height={24}
            />
          </button>
        </div>

        <nav className="menu-items">
          {MENU_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="menu-item"
              onClick={onClose}
            >
              <div className="menu-item-icon">
                <Image
                  src={item.icon}
                  alt={item.label}
                  width={32}
                  height={32}
                />
              </div>
              <div className="menu-item-content">
                <span className="menu-item-label">{item.label}</span>
                {item.description && (
                  <span className="menu-item-desc">{item.description}</span>
                )}
              </div>
            </Link>
          ))}
        </nav>
      </div>

      <style jsx>{`
        .menu-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 100;
          animation: fadeIn 0.2s ease;
        }

        .menu-panel {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 280px;
          max-width: 85vw;
          background: linear-gradient(180deg, #2a2a35 0%, #1e1e28 100%);
          z-index: 101;
          display: flex;
          flex-direction: column;
          animation: slideIn 0.3s ease;
          box-shadow: 5px 0 20px rgba(0, 0, 0, 0.5);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }

        .menu-header {
          height: 60px;
          background: linear-gradient(180deg, rgba(30, 30, 40, 0.98) 0%, rgba(30, 30, 40, 0.95) 100%);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 15px;
          border-bottom: 1px solid rgba(192, 168, 96, 0.2);
          flex-shrink: 0;
        }

        .menu-title {
          color: var(--theme-primary, #C0A860);
          font-family: var(--font-ui);
          font-size: 18px;
          font-weight: 600;
          margin: 0;
        }

        .close-btn {
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          border-radius: 8px;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          background: rgba(192, 168, 96, 0.1);
        }

        .menu-items {
          flex: 1;
          overflow-y: auto;
          padding: 10px 0;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 12px 20px;
          cursor: pointer;
          transition: background 0.2s;
          text-decoration: none;
        }

        .menu-item:hover {
          background: rgba(192, 168, 96, 0.1);
        }

        .menu-item-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #3a3a4a, #2a2a3a);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .menu-item-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .menu-item-label {
          color: var(--theme-text, #F5EBD7);
          font-family: var(--font-ui);
          font-size: 15px;
          font-weight: 500;
        }

        .menu-item-desc {
          color: var(--theme-text-muted, #A89880);
          font-size: 12px;
        }
      `}</style>
    </>
  );
}

/**
 * Hamburger Menu Button
 */
interface MenuButtonProps {
  onClick: () => void;
}

export function MenuButton({ onClick }: MenuButtonProps) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <Image
        src="/images/icons/menu.png"
        alt="Menu"
        width={24}
        height={24}
      />

      <style jsx>{`
        .menu-btn {
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          border-radius: 8px;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .menu-btn:hover {
          background: rgba(192, 168, 96, 0.1);
        }
      `}</style>
    </button>
  );
}

/**
 * Hook to control hamburger menu state
 */
export function useHamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  return { isOpen, open, close, toggle };
}
