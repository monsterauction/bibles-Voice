/**
 * ProfileScreen - User profile with streaks, stats, and bookshelf
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTheme } from '@/lib/theme';
import { usePaper } from '@/lib/paper';
import { useTypography } from '@/lib/typography';
import { useStreaks } from '@/lib/gamification/useStreaks';
import { useBookshelf } from '@/lib/gamification/useBookshelf';
import { getBadgesManager, RARITY_COLORS, BadgeRarity } from '@/lib/gamification/badges';
import { TabBar } from '@/components/ui/TabBar';
import { HamburgerMenu } from '@/components/ui/HamburgerMenu';

interface ProfileScreenProps {
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  isPremium?: boolean;
  onLogout?: () => void;
  onUpgrade?: () => void;
  onEditProfile?: () => void;
}

export function ProfileScreen({
  userName = 'Reader',
  userEmail = '',
  userAvatar,
  isPremium = false,
  onLogout,
  onUpgrade,
  onEditProfile,
}: ProfileScreenProps) {
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont, fontSize, lineHeight } = useTypography();

  const { currentStreak, longestStreak, totalStats, getReadingHistory } = useStreaks();
  const { allBooks, stats: bookshelfStats, getSpineStyle } = useBookshelf();

  const badgesManager = getBadgesManager();
  const userLevel = badgesManager.getUserLevel();
  const unlockedBadges = badgesManager.getUnlockedBadges();
  const badgeStats = badgesManager.getStats();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookshelf' | 'badges'>('overview');

  // Calculate reading history for chart (last 7 days)
  const readingHistory = getReadingHistory(7);
  const maxMinutes = Math.max(...readingHistory.map(r => r.minutesRead), 30);

  // Get rarity color
  const getRarityColor = (rarity: BadgeRarity) => RARITY_COLORS[rarity];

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
        className="flex items-center justify-between px-4 py-3"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}`,
        }}
      >
        <button
          onClick={() => setMenuOpen(true)}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/menu.png" alt="Menu" width={24} height={24} />
        </button>

        <h1
          className="text-xl"
          style={{
            fontFamily: headingFont.family,
            color: theme.colors.accent,
          }}
        >
          Profile
        </h1>

        {onEditProfile && (
          <button
            onClick={onEditProfile}
            className="p-2 rounded-lg"
            style={{ background: `${theme.colors.accent}20` }}
          >
            <Image src="/images/icons/edit.png" alt="Edit" width={24} height={24} />
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 pb-24">
        {/* User Info Card */}
        <div
          className="rounded-xl p-4 mb-4"
          style={{
            background: `linear-gradient(135deg, ${theme.colors.primary}ee, ${theme.colors.secondary}cc)`,
            border: `1px solid ${theme.colors.accent}40`,
          }}
        >
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}80)`,
                border: `3px solid ${theme.colors.accent}`,
              }}
            >
              {userAvatar ? (
                <Image src={userAvatar} alt={userName} width={80} height={80} className="object-cover" />
              ) : (
                <span
                  className="text-3xl font-bold"
                  style={{ color: theme.colors.primary }}
                >
                  {userName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* User Details */}
            <div className="flex-1">
              <h2
                className="text-xl font-bold"
                style={{
                  fontFamily: headingFont.family,
                  color: theme.colors.accent,
                }}
              >
                {userName}
              </h2>
              {userEmail && (
                <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                  {userEmail}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    background: isPremium ? theme.colors.accent : `${theme.colors.text}40`,
                    color: isPremium ? theme.colors.primary : theme.colors.text,
                  }}
                >
                  {isPremium ? 'Premium' : 'Free'}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    background: `${theme.colors.accent}30`,
                    color: theme.colors.accent,
                  }}
                >
                  Level {userLevel.level}
                </span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1" style={{ color: theme.colors.text }}>
              <span>{userLevel.title}</span>
              <span>{userLevel.currentXP} / {userLevel.requiredXP} XP</span>
            </div>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ background: `${theme.colors.text}30` }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(userLevel.currentXP / userLevel.requiredXP) * 100}%`,
                  background: `linear-gradient(90deg, ${theme.colors.accent}, ${theme.colors.accent}80)`,
                }}
              />
            </div>
          </div>

          {/* Upgrade Button (if not premium) */}
          {!isPremium && onUpgrade && (
            <button
              onClick={onUpgrade}
              className="w-full mt-4 py-2 rounded-lg font-bold text-sm transition-all"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              Upgrade to Premium
            </button>
          )}
        </div>

        {/* Tab Switcher */}
        <div
          className="flex rounded-lg mb-4 overflow-hidden"
          style={{ background: `${theme.colors.primary}80` }}
        >
          {(['overview', 'bookshelf', 'badges'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-2 text-sm font-semibold transition-all"
              style={{
                background: activeTab === tab ? theme.colors.accent : 'transparent',
                color: activeTab === tab ? theme.colors.primary : theme.colors.text,
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Streak Card */}
            <div
              className="rounded-xl p-4"
              style={{
                ...getPaperStyle(),
                border: `1px solid ${theme.colors.accent}40`,
              }}
            >
              <h3
                className="text-lg font-bold mb-3"
                style={{
                  fontFamily: headingFont.family,
                  color: theme.colors.accent,
                }}
              >
                Reading Streak
              </h3>
              <div className="flex justify-around text-center">
                <div>
                  <div
                    className="text-3xl font-bold"
                    style={{ color: theme.colors.accent }}
                  >
                    {currentStreak}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: paper.css.color }}>
                    Current Streak
                  </div>
                </div>
                <div>
                  <div
                    className="text-3xl font-bold"
                    style={{ color: theme.colors.accent }}
                  >
                    {longestStreak}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: paper.css.color }}>
                    Best Streak
                  </div>
                </div>
              </div>

              {/* Weekly Chart */}
              <div className="mt-4 flex items-end justify-around h-24 gap-1">
                {readingHistory.slice(-7).map((day, i) => {
                  const height = day.minutesRead > 0
                    ? Math.max(8, (day.minutesRead / maxMinutes) * 100)
                    : 4;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full rounded-t transition-all"
                        style={{
                          height: `${height}%`,
                          background: day.minutesRead > 0
                            ? theme.colors.accent
                            : `${theme.colors.text}30`,
                        }}
                      />
                      <span className="text-[10px] mt-1 opacity-50" style={{ color: paper.css.color }}>
                        {new Date(day.date).toLocaleDateString('en', { weekday: 'short' }).charAt(0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Hours', value: Math.floor(totalStats.totalMinutes / 60), icon: 'clock.png' },
                { label: 'Pages Read', value: totalStats.totalPages, icon: 'book.png' },
                { label: 'Chapters', value: totalStats.totalChapters, icon: 'library.png' },
                { label: 'Books', value: totalStats.uniqueBooksRead, icon: 'bookshelf.png' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-4 flex items-center gap-3"
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors.primary}ee, ${theme.colors.secondary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  <Image
                    src={`/images/icons/${stat.icon}`}
                    alt={stat.label}
                    width={32}
                    height={32}
                    style={{ opacity: 0.8 }}
                  />
                  <div>
                    <div
                      className="text-xl font-bold"
                      style={{ color: theme.colors.accent }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bookshelf Tab */}
        {activeTab === 'bookshelf' && (
          <div
            className="rounded-xl p-4"
            style={{
              ...getPaperStyle(),
              border: `1px solid ${theme.colors.accent}40`,
            }}
          >
            <div className="flex justify-between items-center mb-4">
              <h3
                className="text-lg font-bold"
                style={{
                  fontFamily: headingFont.family,
                  color: theme.colors.accent,
                }}
              >
                My Bookshelf
              </h3>
              <span className="text-sm" style={{ color: paper.css.color }}>
                {bookshelfStats.totalBooks} books
              </span>
            </div>

            {allBooks.length === 0 ? (
              <div className="text-center py-8 opacity-60" style={{ color: paper.css.color }}>
                <Image
                  src="/images/icons/library.png"
                  alt="Empty"
                  width={48}
                  height={48}
                  className="mx-auto mb-2 opacity-50"
                />
                <p>Your bookshelf is empty</p>
                <p className="text-sm">Start reading to fill it!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Bookshelf Visual */}
                <div
                  className="rounded-lg p-3 min-h-[120px] flex items-end gap-1 overflow-x-auto"
                  style={{
                    background: `linear-gradient(180deg, ${theme.colors.secondary}40, ${theme.colors.primary}60)`,
                    borderBottom: `4px solid ${theme.colors.accent}60`,
                  }}
                >
                  {allBooks.slice(0, 15).map((book) => (
                    <div
                      key={book.id}
                      className="flex-shrink-0 rounded-sm relative"
                      style={{
                        ...getSpineStyle(book),
                        width: '24px',
                        height: `${60 + (book.title.length % 40)}px`,
                      }}
                      title={book.title}
                    >
                      {/* Progress overlay */}
                      {book.progress < 100 && (
                        <div
                          className="absolute bottom-0 left-0 right-0 bg-black/30"
                          style={{ height: `${100 - book.progress}%` }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Stats Row */}
                <div className="flex justify-around text-center pt-2">
                  <div>
                    <div className="text-lg font-bold" style={{ color: theme.colors.accent }}>
                      {bookshelfStats.completedBooks}
                    </div>
                    <div className="text-xs opacity-70" style={{ color: paper.css.color }}>
                      Completed
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold" style={{ color: theme.colors.accent }}>
                      {bookshelfStats.currentlyReading}
                    </div>
                    <div className="text-xs opacity-70" style={{ color: paper.css.color }}>
                      Reading
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold" style={{ color: theme.colors.accent }}>
                      {Math.round(bookshelfStats.averageProgress)}%
                    </div>
                    <div className="text-xs opacity-70" style={{ color: paper.css.color }}>
                      Avg Progress
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Badges Tab */}
        {activeTab === 'badges' && (
          <div className="space-y-4">
            {/* Badge Summary */}
            <div
              className="rounded-xl p-4"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.primary}ee, ${theme.colors.secondary}cc)`,
                border: `1px solid ${theme.colors.accent}40`,
              }}
            >
              <div className="flex justify-around text-center">
                <div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: theme.colors.accent }}
                  >
                    {badgeStats.unlockedBadges}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>
                    Unlocked
                  </div>
                </div>
                <div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: theme.colors.accent }}
                  >
                    {badgeStats.totalBadges}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>
                    Total
                  </div>
                </div>
                <div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: theme.colors.accent }}
                  >
                    {badgeStats.totalXP}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>
                    Total XP
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Badges */}
            <div
              className="rounded-xl p-4"
              style={{
                ...getPaperStyle(),
                border: `1px solid ${theme.colors.accent}40`,
              }}
            >
              <h3
                className="text-lg font-bold mb-3"
                style={{
                  fontFamily: headingFont.family,
                  color: theme.colors.accent,
                }}
              >
                Recent Badges
              </h3>

              {unlockedBadges.length === 0 ? (
                <div className="text-center py-6 opacity-60" style={{ color: paper.css.color }}>
                  <Image
                    src="/images/icons/trophy.png"
                    alt="No badges"
                    width={48}
                    height={48}
                    className="mx-auto mb-2 opacity-50"
                  />
                  <p>No badges yet</p>
                  <p className="text-sm">Keep reading to earn badges!</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {unlockedBadges.slice(0, 8).map((badge) => {
                    const colors = getRarityColor(badge.rarity);
                    return (
                      <div
                        key={badge.id}
                        className="flex flex-col items-center p-2 rounded-lg"
                        style={{
                          background: colors.bg,
                          border: `2px solid ${colors.border}`,
                        }}
                        title={badge.description}
                      >
                        <div className="text-2xl mb-1">
                          {badge.icon === 'flame' ? '🔥' :
                           badge.icon === 'book' ? '📖' :
                           badge.icon === 'trophy' ? '🏆' :
                           badge.icon === 'star' ? '⭐' :
                           badge.icon === 'crown' ? '👑' :
                           badge.icon === 'scroll' ? '📜' :
                           '🎖️'}
                        </div>
                        <span
                          className="text-[10px] text-center leading-tight"
                          style={{ color: colors.text }}
                        >
                          {badge.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {unlockedBadges.length > 8 && (
                <p className="text-center text-sm mt-3" style={{ color: paper.css.color }}>
                  +{unlockedBadges.length - 8} more badges
                </p>
              )}
            </div>
          </div>
        )}

        {/* Logout Button */}
        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full mt-4 py-3 rounded-lg font-semibold transition-all"
            style={{
              background: `${theme.colors.primary}80`,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            Sign Out
          </button>
        )}
      </main>

      {/* Tab Bar */}
      <TabBar activeTab="profile" />

      {/* Hamburger Menu */}
      <HamburgerMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </div>
  );
}
