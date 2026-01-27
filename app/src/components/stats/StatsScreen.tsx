/**
 * StatsScreen - Reading statistics and analytics
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import { useStreaks } from '@/lib/gamification/useStreaks';

interface StatsScreenProps {
  onBack?: () => void;
}

export function StatsScreen({ onBack }: StatsScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const { totalStats, getReadingHistory, currentStreak, longestStreak } = useStreaks();
  const history = getReadingHistory(30);

  // Calculate weekly totals
  const thisWeekMinutes = history.slice(0, 7).reduce((sum, d) => sum + d.minutesRead, 0);
  const lastWeekMinutes = history.slice(7, 14).reduce((sum, d) => sum + d.minutesRead, 0);

  // Stats data
  const stats = [
    { label: 'Total Hours', value: Math.floor(totalStats.totalMinutes / 60), icon: 'clock.png' },
    { label: 'Pages Read', value: totalStats.totalPages, icon: 'book.png' },
    { label: 'Chapters', value: totalStats.totalChapters, icon: 'library.png' },
    { label: 'Books', value: totalStats.uniqueBooksRead, icon: 'bookshelf.png' },
    { label: 'Verses', value: totalStats.totalVerses, icon: 'bible.png' },
    { label: 'Current Streak', value: `${currentStreak} days`, icon: 'fire.png' },
  ];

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

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Reading Stats
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6 px-3">
        {/* This Week Summary */}
        <div
          className="mt-4 p-4 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`,
            border: `1px solid ${theme.colors.accent}40`,
          }}
        >
          <h2 className="text-sm font-semibold mb-3" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            This Week
          </h2>
          <div className="flex justify-around text-center">
            <div>
              <div className="text-2xl font-bold" style={{ color: theme.colors.accent }}>
                {Math.floor(thisWeekMinutes / 60)}h {thisWeekMinutes % 60}m
              </div>
              <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>Reading Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: theme.colors.accent }}>
                {thisWeekMinutes > lastWeekMinutes ? '+' : ''}{Math.round(((thisWeekMinutes - lastWeekMinutes) / (lastWeekMinutes || 1)) * 100)}%
              </div>
              <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>vs Last Week</div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl p-4 flex items-center gap-3"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                border: `1px solid ${theme.colors.accent}30`,
              }}
            >
              <Image src={`/images/icons/${stat.icon}`} alt={stat.label} width={28} height={28} style={{ opacity: 0.8 }} />
              <div>
                <div className="text-lg font-bold" style={{ color: theme.colors.accent }}>{stat.value}</div>
                <div className="text-xs opacity-70" style={{ color: theme.colors.text }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Reading History Chart */}
        <div
          className="mt-4 p-4 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          <h2 className="text-sm font-semibold mb-3" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Last 14 Days
          </h2>
          <div className="flex items-end justify-around h-24 gap-1">
            {history.slice(0, 14).reverse().map((day, i) => {
              const maxMinutes = Math.max(...history.slice(0, 14).map(d => d.minutesRead), 30);
              const height = day.minutesRead > 0 ? Math.max(8, (day.minutesRead / maxMinutes) * 100) : 4;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full rounded-t transition-all"
                    style={{
                      height: `${height}%`,
                      background: day.minutesRead > 0 ? theme.colors.accent : `${theme.colors.text}30`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
