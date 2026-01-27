/**
 * AchievementsScreen - Badges, XP, and levels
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
import {
  getBadgesManager,
  Badge,
  BadgeProgress,
  UserLevel,
  RARITY_COLORS,
  BadgeRarity,
} from '@/lib/gamification/badges';

interface AchievementsScreenProps {
  onBack?: () => void;
}

export function AchievementsScreen({ onBack }: AchievementsScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [userLevel, setUserLevel] = useState<UserLevel>({
    level: 1,
    title: 'Beginner Reader',
    currentXP: 0,
    requiredXP: 100,
    totalXP: 0,
  });
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[]>([]);
  const [inProgressBadges, setInProgressBadges] = useState<BadgeProgress[]>([]);
  const [totalBadges, setTotalBadges] = useState(0);

  // Load badge data
  useEffect(() => {
    const manager = getBadgesManager();

    // Get user level
    setUserLevel(manager.getUserLevel());

    // Get unlocked badges
    setUnlockedBadges(manager.getUnlockedBadges());

    // Get all progress
    const allProgress = manager.getAllProgress();
    const inProgress = allProgress.filter(
      (p) => !p.isUnlocked && p.percentage > 0
    ).sort((a, b) => b.percentage - a.percentage);
    setInProgressBadges(inProgress.slice(0, 5)); // Show top 5 in progress

    // Get total count
    setTotalBadges(manager.getAllBadges().length);

    // Subscribe to changes
    const unsubscribe = manager.subscribe((state) => {
      setUserLevel(manager.getUserLevel());
      setUnlockedBadges(manager.getUnlockedBadges());
    });

    return () => unsubscribe();
  }, []);

  // Get badge icon emoji
  const getBadgeEmoji = (icon: string) => {
    const iconMap: Record<string, string> = {
      'book': '📖',
      'book-open': '📚',
      'flame': '🔥',
      'fire': '🔥',
      'trophy': '🏆',
      'star': '⭐',
      'crown': '👑',
      'scroll': '📜',
      'award': '🎖️',
      'shield': '🛡️',
      'clock': '⏰',
      'zap': '⚡',
      'calendar': '📅',
      'sunrise': '🌅',
      'moon': '🌙',
      'library': '📚',
      'building': '🏛️',
      'castle': '🏰',
      'highlighter': '✏️',
      'edit': '📝',
      'cross': '✝️',
      'music': '🎵',
      'lightbulb': '💡',
      'check-circle': '✅',
      'compass': '🧭',
      'mic': '🎤',
      'headphones': '🎧',
      'target': '🎯',
      'file-text': '📄',
    };
    return iconMap[icon] || '🎖️';
  };

  // Get rarity color
  const getRarityStyle = (rarity: BadgeRarity) => RARITY_COLORS[rarity];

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
          Achievements
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* XP & Level Display */}
        <div
          className="mx-3 mt-4 p-4 rounded-xl text-center"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`,
            border: `1px solid ${theme.colors.accent}40`,
          }}
        >
          <div className="flex justify-center mb-2">
            <Image src="/images/icons/trophy.png" alt="Level" width={48} height={48} />
          </div>
          <div
            className="text-2xl font-bold"
            style={{ color: theme.colors.accent }}
          >
            Level {userLevel.level}
          </div>
          <div
            className="text-sm opacity-70"
            style={{ color: theme.colors.text }}
          >
            {userLevel.title}
          </div>
          <div
            className="text-xs mt-1"
            style={{ color: theme.colors.text }}
          >
            {userLevel.totalXP.toLocaleString()} XP •{' '}
            {(userLevel.requiredXP - userLevel.currentXP).toLocaleString()} to next level
          </div>

          {/* Progress Bar */}
          <div
            className="h-2 rounded-full mt-3 overflow-hidden"
            style={{ background: `${theme.colors.text}20` }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(userLevel.currentXP / userLevel.requiredXP) * 100}%`,
                background: `linear-gradient(90deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
              }}
            />
          </div>
        </div>

        {/* Badges Earned */}
        <div className="px-3 mt-4">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Badges Earned ({unlockedBadges.length}/{totalBadges})
          </h2>

          {unlockedBadges.length === 0 ? (
            <div
              className="text-center py-6 rounded-xl"
              style={{
                background: `${theme.colors.primary}60`,
                color: theme.colors.text,
              }}
            >
              <p className="opacity-70">No badges yet</p>
              <p className="text-sm opacity-50">Keep reading to earn badges!</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {unlockedBadges.map((badge) => {
                const colors = getRarityStyle(badge.rarity);
                return (
                  <div
                    key={badge.id}
                    className="flex flex-col items-center p-3 rounded-xl transition-all"
                    style={{
                      background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                      border: `2px solid ${colors.border}`,
                    }}
                    title={badge.description}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center mb-1 text-2xl"
                      style={{ background: colors.bg }}
                    >
                      {getBadgeEmoji(badge.icon)}
                    </div>
                    <span
                      className="text-xs text-center leading-tight"
                      style={{ color: theme.colors.text }}
                    >
                      {badge.name}
                    </span>
                    <span
                      className="text-[10px] mt-0.5 opacity-60"
                      style={{ color: theme.colors.accent }}
                    >
                      +{badge.points} XP
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* In Progress */}
        {inProgressBadges.length > 0 && (
          <div className="px-3 mt-4">
            <h2
              className="text-sm font-semibold px-1 mb-2"
              style={{
                fontFamily: headingFont.family,
                color: theme.colors.accent,
              }}
            >
              In Progress
            </h2>

            <div className="space-y-2">
              {inProgressBadges.map((progress) => (
                <div
                  key={progress.badge.id}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{
                    background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  {/* Icon */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-xl opacity-50"
                    style={{ background: `${theme.colors.accent}30` }}
                  >
                    {getBadgeEmoji(progress.badge.icon)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-semibold"
                      style={{ color: theme.colors.text }}
                    >
                      {progress.badge.name}
                    </div>
                    <div
                      className="text-sm opacity-70"
                      style={{ color: theme.colors.text }}
                    >
                      {progress.badge.description}
                    </div>

                    {/* Progress Bar */}
                    <div
                      className="h-1 rounded-full mt-2 overflow-hidden"
                      style={{ background: `${theme.colors.text}20` }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${progress.percentage}%`,
                          background: theme.colors.accent,
                        }}
                      />
                    </div>
                    <div
                      className="text-xs opacity-50 mt-1"
                      style={{ color: theme.colors.text }}
                    >
                      {progress.current}/{progress.target}
                    </div>
                  </div>

                  {/* XP Reward */}
                  <span
                    className="text-xs font-semibold"
                    style={{ color: theme.colors.accent }}
                  >
                    +{progress.badge.points} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
