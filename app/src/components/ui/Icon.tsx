'use client';

/**
 * BiblesVoice Icon Component
 * Unified icon component for custom brass/gold icons
 *
 * Created: browneyes13 session - Phase 9 Polish
 */

import Image from 'next/image';

export type IconName =
  // Tab bar
  | 'bible'
  | 'library'
  | 'microphone'
  | 'profile'
  // Player controls
  | 'play'
  | 'pause'
  | 'prev'
  | 'next'
  | 'repeat'
  | 'volume'
  | 'speed'
  | 'sleep-timer'
  // Menu
  | 'menu'
  | 'lamp'
  | 'journal'
  | 'trophy'
  | 'search'
  | 'settings'
  | 'info'
  | 'close'
  // Actions
  | 'download'
  | 'edit'
  | 'trash'
  | 'share'
  | 'sync'
  | 'checkmark'
  // Status
  | 'lock'
  | 'unlock'
  | 'key'
  | 'shield'
  | 'warning'
  | 'offline'
  // Content
  | 'pages'
  | 'bookmark'
  | 'star'
  | 'heart'
  | 'hourglass'
  | 'pocket-watch'
  // Misc
  | 'headphones'
  | 'envelope'
  | 'phone'
  | 'oil-lamp'
  | 'nail-cross'
  | 'gears';

const ICON_MAP: Record<IconName, string> = {
  // Tab bar
  bible: '/images/icons/bible.png',
  library: '/images/icons/library.png',
  microphone: '/images/icons/microphone.png',
  profile: '/images/icons/profile.png',
  // Player controls
  play: '/images/icons/play.png',
  pause: '/images/icons/pause.png',
  prev: '/images/icons/prev.png',
  next: '/images/icons/next.png',
  repeat: '/images/icons/repeat.png',
  volume: '/images/icons/volume.png',
  speed: '/images/icons/speed.png',
  'sleep-timer': '/images/icons/sleep-timer.png',
  // Menu
  menu: '/images/icons/menu.png',
  lamp: '/images/icons/lamp.png',
  journal: '/images/icons/journal.png',
  trophy: '/images/icons/trophy.png',
  search: '/images/icons/search.png',
  settings: '/images/icons/settings.png',
  info: '/images/icons/info.png',
  close: '/images/icons/close.png',
  // Actions
  download: '/images/icons/download.png',
  edit: '/images/icons/edit.png',
  trash: '/images/icons/trash.png',
  share: '/images/icons/share.png',
  sync: '/images/icons/sync.png',
  checkmark: '/images/icons/checkmark.png',
  // Status
  lock: '/images/icons/lock.png',
  unlock: '/images/icons/unlock.png',
  key: '/images/icons/key.png',
  shield: '/images/icons/shield.png',
  warning: '/images/icons/warning.png',
  offline: '/images/icons/offline.png',
  // Content
  pages: '/images/icons/pages.png',
  bookmark: '/images/icons/bookmark.png',
  star: '/images/icons/star.png',
  heart: '/images/icons/heart.png',
  hourglass: '/images/icons/hourglass.png',
  'pocket-watch': '/images/icons/pocket-watch.png',
  // Misc
  headphones: '/images/icons/headphones.png',
  envelope: '/images/icons/envelope.png',
  phone: '/images/icons/phone.png',
  'oil-lamp': '/images/icons/oil-lamp.png',
  'nail-cross': '/images/icons/nail-cross.png',
  gears: '/images/icons/gears-3.png',
};

interface IconProps {
  name: IconName;
  size?: number | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  style?: React.CSSProperties;
  alt?: string;
}

const SIZE_MAP = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  '2xl': 64,
};

export function Icon({
  name,
  size = 'md',
  className = '',
  style,
  alt,
}: IconProps) {
  const numericSize = typeof size === 'number' ? size : SIZE_MAP[size];
  const iconPath = ICON_MAP[name];

  if (!iconPath) {
    console.warn(`Icon not found: ${name}`);
    return null;
  }

  return (
    <Image
      src={iconPath}
      alt={alt || name}
      width={numericSize}
      height={numericSize}
      className={className}
      style={{
        objectFit: 'contain',
        ...style
      }}
    />
  );
}

/**
 * Decorative icon wrapper for larger display icons
 * Used in empty states, success screens, etc.
 */
interface DecorativeIconProps extends IconProps {
  animate?: 'pulse' | 'bounce' | 'spin' | 'none';
}

export function DecorativeIcon({
  name,
  size = 'xl',
  className = '',
  style,
  alt,
  animate = 'none',
}: DecorativeIconProps) {
  const animationClass = animate !== 'none' ? `animate-${animate}` : '';

  return (
    <div className={`inline-flex items-center justify-center ${animationClass}`}>
      <Icon
        name={name}
        size={size}
        className={className}
        style={style}
        alt={alt}
      />
    </div>
  );
}
