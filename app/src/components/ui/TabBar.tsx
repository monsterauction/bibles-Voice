'use client';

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
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_42_25 PM.png',
    href: '/read',
  },
  {
    id: 'library',
    label: 'Library',
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_46_17 PM.png',
    href: '/library',
  },
  {
    id: 'voices',
    label: 'Voices',
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_48_40 PM.png',
    href: '/voices',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: '/images/icons/ChatGPT Image Jan 14, 2026, 11_59_48 PM.png',
    href: '/profile',
  },
];

interface TabBarProps {
  activeTab?: TabId;
}

export function TabBar({ activeTab }: TabBarProps) {
  const pathname = usePathname();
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
            <Image
              src={tab.icon}
              alt={tab.label}
              width={26}
              height={26}
              className="tab-icon"
              unoptimized
            />
            <span className="tab-label">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function useActiveTab(): TabId {
  const pathname = usePathname();
  return TABS.find(tab => pathname?.startsWith(tab.href))?.id || 'read';
}
