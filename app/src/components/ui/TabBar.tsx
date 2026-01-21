'use client';

/**
 * BiblesVoice Tab Bar Navigation
 * 4 tabs with custom brass/gold icons
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type TabId = 'read' | 'library' | 'voices' | 'profile';

interface Tab {
  id: TabId;
  label: string;
  icon: string;
  href: string;
}

const TABS: Tab[] = [
  {
    id: 'read',
    label: 'Read',
    icon: '/images/icons/bible.png',
    href: '/read',
  },
  {
    id: 'library',
    label: 'Library',
    icon: '/images/icons/library.png',
    href: '/library',
  },
  {
    id: 'voices',
    label: 'Voices',
    icon: '/images/icons/microphone.png',
    href: '/voices',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: '/images/icons/profile.png',
    href: '/profile',
  },
];

interface TabBarProps {
  activeTab?: TabId;
}

export function TabBar({ activeTab }: TabBarProps) {
  const pathname = usePathname();

  // Determine active tab from pathname if not provided
  const currentTab = activeTab || TABS.find(tab => pathname?.startsWith(tab.href))?.id || 'read';

  return (
    <nav className="tab-bar">
      {TABS.map((tab) => {
        const isActive = currentTab === tab.id;

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`tab-item ${isActive ? 'active' : ''}`}
          >
            <div className="tab-icon-wrapper">
              <Image
                src={tab.icon}
                alt={tab.label}
                width={26}
                height={26}
                className="tab-icon"
              />
            </div>
            <span className="tab-label">{tab.label}</span>
          </Link>
        );
      })}

      <style jsx>{`
        .tab-bar {
          height: 70px;
          background: linear-gradient(180deg, rgba(35, 35, 45, 0.98) 0%, rgba(25, 25, 35, 0.98) 100%);
          display: flex;
          justify-content: space-around;
          align-items: center;
          border-top: 1px solid rgba(192, 168, 96, 0.2);
          padding-bottom: 10px;
          flex-shrink: 0;
        }

        .tab-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 12px;
          transition: all 0.2s ease;
          text-decoration: none;
        }

        .tab-item:hover {
          background: rgba(192, 168, 96, 0.1);
        }

        .tab-item.active {
          background: rgba(192, 168, 96, 0.15);
        }

        .tab-icon-wrapper {
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        :global(.tab-icon) {
          width: 26px;
          height: 26px;
          object-fit: contain;
          opacity: 0.7;
          transition: opacity 0.2s ease;
        }

        .tab-item.active :global(.tab-icon) {
          opacity: 1;
        }

        .tab-item:hover :global(.tab-icon) {
          opacity: 0.9;
        }

        .tab-label {
          font-size: 10px;
          color: #888;
          font-family: var(--font-ui);
          transition: color 0.2s ease;
        }

        .tab-item.active .tab-label {
          color: var(--theme-primary, #C0A860);
        }

        .tab-item:hover .tab-label {
          color: #aaa;
        }
      `}</style>
    </nav>
  );
}

/**
 * Hook to get current active tab
 */
export function useActiveTab(): TabId {
  const pathname = usePathname();
  return TABS.find(tab => pathname?.startsWith(tab.href))?.id || 'read';
}
