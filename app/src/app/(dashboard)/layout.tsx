'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { DashboardProvider, useDashboard } from '@/lib/dashboard/DashboardContext';
import { TabBar } from '@/components/ui/TabBar';
import { HamburgerMenu } from '@/components/ui/HamburgerMenu';
import { AudioPlayer } from '@/components/ui/AudioPlayer';

// Routes that show the tab bar (main 4 tabs)
const TAB_BAR_ROUTES = ['/read', '/library', '/voices', '/profile'];

// The reader route shows the audio player
const AUDIO_PLAYER_ROUTES = ['/read'];

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isMenuOpen, closeMenu } = useDashboard();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(154); // 2:34
  const [duration] = useState(492); // 8:12
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [volume, setVolume] = useState(1);

  const showTabBar = TAB_BAR_ROUTES.some(route => pathname?.startsWith(route));
  const showAudioPlayer = AUDIO_PLAYER_ROUTES.some(route => pathname?.startsWith(route));

  return (
    <div className="dashboard-container">
      {/* Main content area */}
      <div className="dashboard-content">
        {children}
      </div>

      {/* Audio Player - positioned above tab bar, only on reader */}
      {showAudioPlayer && (
        <AudioPlayer
          isPlaying={isPlaying}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          onPrevious={() => {}}
          onNext={() => {}}
          currentTime={currentTime}
          duration={duration}
          onSeek={(time) => setCurrentTime(time)}
          playbackRate={playbackRate}
          onPlaybackRateChange={setPlaybackRate}
          repeatMode={repeatMode}
          onRepeatModeChange={setRepeatMode}
          sleepTimer={sleepTimer}
          onSleepTimerChange={setSleepTimer}
          volume={volume}
          onVolumeChange={setVolume}
        />
      )}

      {/* Tab Bar - only on main 4 routes */}
      {showTabBar && <TabBar />}

      {/* Hamburger Menu */}
      <HamburgerMenu
        isOpen={isMenuOpen}
        onClose={closeMenu}
      />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProvider>
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}
