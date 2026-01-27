'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// ChatGPT brass icon paths
const ICONS = {
  menu: '/images/icons/ChatGPT Image Jan 15, 2026, 01_10_08 AM.png',
  back: '/images/icons/ChatGPT Image Jan 15, 2026, 01_41_28 AM.png',
  close: '/images/icons/ChatGPT Image Jan 15, 2026, 02_24_04 PM.png',
  pen: '/images/icons/ChatGPT Image Jan 15, 2026, 02_40_10 PM.png',
  search: '/images/icons/ChatGPT Image Jan 15, 2026, 12_15_11 AM.png',
};

interface AppHeaderProps {
  title: string;
  leftIcon?: 'menu' | 'back';
  rightIcon?: 'pen' | 'search' | 'close';
  onLeftClick?: () => void;
  onRightClick?: () => void;
}

export function AppHeader({
  title,
  leftIcon = 'menu',
  rightIcon,
  onLeftClick,
  onRightClick,
}: AppHeaderProps) {
  const router = useRouter();

  const handleLeftClick = () => {
    if (onLeftClick) {
      onLeftClick();
    } else if (leftIcon === 'back') {
      router.back();
    }
  };

  return (
    <header className="app-header">
      <button className="header-btn" onClick={handleLeftClick}>
        <Image
          src={ICONS[leftIcon]}
          alt={leftIcon === 'menu' ? 'Menu' : 'Back'}
          width={24}
          height={24}
          unoptimized
        />
      </button>

      <span className="header-title">{title}</span>

      {rightIcon ? (
        <button className="header-btn" onClick={onRightClick}>
          <Image
            src={ICONS[rightIcon]}
            alt={rightIcon}
            width={24}
            height={24}
            unoptimized
          />
        </button>
      ) : (
        <div className="header-btn-placeholder" />
      )}
    </header>
  );
}
