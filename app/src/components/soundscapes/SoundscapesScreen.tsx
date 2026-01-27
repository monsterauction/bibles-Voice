/**
 * SoundscapesScreen - Ambient audio backgrounds for immersive reading
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import { SOUNDSCAPES, Soundscape, SoundscapeCategory } from '@/lib/immersion/soundscapes';

interface SoundscapesScreenProps {
  currentSoundscapeId?: string | null;
  volume?: number;
  onSelectSoundscape?: (soundscape: Soundscape) => void;
  onVolumeChange?: (volume: number) => void;
  onStop?: () => void;
  isPremiumUser?: boolean;
  onBack?: () => void;
}

// Category metadata
const CATEGORY_INFO: Record<SoundscapeCategory, { label: string; icon: string }> = {
  nature: { label: 'Nature', icon: 'leaf.png' },
  weather: { label: 'Weather', icon: 'cloud.png' },
  urban: { label: 'Urban', icon: 'city.png' },
  indoor: { label: 'Indoor', icon: 'home.png' },
  spiritual: { label: 'Spiritual', icon: 'cross.png' },
  fantasy: { label: 'Fantasy', icon: 'star.png' },
  focus: { label: 'Focus', icon: 'brain.png' },
};

export function SoundscapesScreen({
  currentSoundscapeId,
  volume = 0.4,
  onSelectSoundscape,
  onVolumeChange,
  onStop,
  isPremiumUser = false,
  onBack,
}: SoundscapesScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [localVolume, setLocalVolume] = useState(volume);

  // Get current soundscape
  const currentSoundscape = SOUNDSCAPES.find(s => s.id === currentSoundscapeId);

  // Group soundscapes by category
  const soundscapesByCategory = SOUNDSCAPES.reduce((acc, soundscape) => {
    if (!acc[soundscape.category]) {
      acc[soundscape.category] = [];
    }
    acc[soundscape.category].push(soundscape);
    return acc;
  }, {} as Record<SoundscapeCategory, Soundscape[]>);

  // Handle volume change
  const handleVolumeChange = (newVolume: number) => {
    setLocalVolume(newVolume);
    onVolumeChange?.(newVolume);
  };

  // Handle soundscape selection
  const handleSelect = (soundscape: Soundscape) => {
    if (soundscape.isPremium && !isPremiumUser) {
      router.push('/pricing');
      return;
    }
    onSelectSoundscape?.(soundscape);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={onBack || (() => router.back())}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
        </button>

        <h1
          className="text-xl"
          style={{
            fontFamily: headingFont.family,
            color: theme.colors.accent,
          }}
        >
          Soundscapes
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* Now Playing Card */}
        {currentSoundscape && (
          <div className="px-3 pt-4">
            <h2
              className="text-sm font-semibold px-1 mb-2"
              style={{
                fontFamily: headingFont.family,
                color: theme.colors.accent,
              }}
            >
              Now Playing
            </h2>
            <div
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`,
                border: `2px solid ${theme.colors.accent}`,
              }}
            >
              {/* Icon */}
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}80)`,
                }}
              >
                <Image
                  src="/images/icons/soundscape.png"
                  alt={currentSoundscape.name}
                  width={28}
                  height={28}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div
                  className="font-semibold truncate"
                  style={{ color: theme.colors.text }}
                >
                  {currentSoundscape.name}
                </div>
                <div
                  className="text-sm opacity-70 truncate"
                  style={{ color: theme.colors.text }}
                >
                  {currentSoundscape.description}
                </div>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={localVolume * 100}
                  onChange={(e) => handleVolumeChange(parseInt(e.target.value) / 100)}
                  className="w-16 h-1 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${theme.colors.accent} ${localVolume * 100}%, ${theme.colors.text}30 ${localVolume * 100}%)`,
                  }}
                />
                <button
                  onClick={onStop}
                  className="p-2 rounded-full"
                  style={{ background: `${theme.colors.accent}30` }}
                >
                  <Image src="/images/icons/close.png" alt="Stop" width={16} height={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Categories */}
        {Object.entries(soundscapesByCategory).map(([category, soundscapes]) => (
          <div key={category} className="px-3 mt-4">
            <h2
              className="text-sm font-semibold px-1 mb-2"
              style={{
                fontFamily: headingFont.family,
                color: theme.colors.accent,
              }}
            >
              {CATEGORY_INFO[category as SoundscapeCategory]?.label || category} ({soundscapes.length})
            </h2>

            {/* Grid of soundscapes */}
            <div className="grid grid-cols-3 gap-2">
              {soundscapes.map((soundscape) => {
                const isSelected = currentSoundscapeId === soundscape.id;
                const isLocked = soundscape.isPremium && !isPremiumUser;

                return (
                  <button
                    key={soundscape.id}
                    onClick={() => handleSelect(soundscape)}
                    className="flex flex-col items-center p-3 rounded-xl transition-all relative"
                    style={{
                      background: isSelected
                        ? `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`
                        : `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                      border: isSelected
                        ? `2px solid ${theme.colors.accent}`
                        : `1px solid ${theme.colors.accent}30`,
                      opacity: isLocked ? 0.7 : 1,
                    }}
                  >
                    {/* Lock indicator */}
                    {isLocked && (
                      <div
                        className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: theme.colors.accent }}
                      >
                        <Image src="/images/icons/lock.png" alt="Premium" width={12} height={12} />
                      </div>
                    )}

                    {/* Icon */}
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center mb-2"
                      style={{
                        background: isSelected
                          ? theme.colors.accent
                          : `${theme.colors.accent}30`,
                      }}
                    >
                      <Image
                        src="/images/icons/soundscape.png"
                        alt={soundscape.name}
                        width={24}
                        height={24}
                      />
                    </div>

                    {/* Name */}
                    <span
                      className="text-xs text-center leading-tight"
                      style={{ color: theme.colors.text }}
                    >
                      {soundscape.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Premium Upgrade Banner */}
        {!isPremiumUser && (
          <div className="px-3 mt-6 mb-4">
            <button
              onClick={() => router.push('/pricing')}
              className="w-full py-3 rounded-xl flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              <Image src="/images/icons/unlock.png" alt="" width={20} height={20} />
              <span className="font-semibold">Unlock All Soundscapes</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
