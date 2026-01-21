/**
 * SettingsScreen - App settings and preferences
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme, THEME_LIST } from '@/lib/theme';
import { usePaper, PAPER_STYLES } from '@/lib/paper';
import { useTypography, BODY_FONTS, HEADING_FONTS } from '@/lib/typography';

interface SettingsScreenProps {
  onBack?: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { theme, setThemeId, themeId } = useTheme();
  const { paper, setPaperId, paperId } = usePaper();
  const { bodyFont, headingFont, fontSize, lineHeight, setBodyFontId, setHeadingFontId, setFontSize, setLineHeight } = useTypography();
  const router = useRouter();

  const [activeSection, setActiveSection] = useState<'theme' | 'paper' | 'fonts' | 'reading' | null>(null);

  // Toggle settings
  const [settings, setSettings] = useState({
    autoNightMode: false,
    keepScreenOn: true,
    syncAcrossDevices: true,
    emotionAI: true,
    karaokeHighlight: true,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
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
          <Image src="/images/icons/prev.png" alt="Back" width={24} height={24} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Settings
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* Theme Section */}
        <div className="px-3 pt-4">
          <button
            onClick={() => setActiveSection(activeSection === 'theme' ? null : 'theme')}
            className="w-full flex items-center justify-between p-4 rounded-xl"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <div className="flex items-center gap-3">
              <Image src="/images/icons/palette.png" alt="" width={24} height={24} />
              <div className="text-left">
                <div className="font-semibold" style={{ color: theme.colors.text }}>Theme</div>
                <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>{theme.name}</div>
              </div>
            </div>
            <span style={{ color: theme.colors.accent, transform: activeSection === 'theme' ? 'rotate(90deg)' : '' }}>›</span>
          </button>

          {activeSection === 'theme' && (
            <div className="grid grid-cols-4 gap-2 mt-2 p-2 rounded-lg" style={{ background: `${theme.colors.primary}60` }}>
              {THEME_LIST.slice(0, 16).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  className="p-2 rounded-lg transition-all"
                  style={{
                    background: t.colors.primary,
                    border: themeId === t.id ? `2px solid ${theme.colors.accent}` : `1px solid ${t.colors.accent}40`,
                  }}
                >
                  <div className="w-full h-6 rounded" style={{ background: t.colors.accent }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Paper Section */}
        <div className="px-3 pt-3">
          <button
            onClick={() => setActiveSection(activeSection === 'paper' ? null : 'paper')}
            className="w-full flex items-center justify-between p-4 rounded-xl"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <div className="flex items-center gap-3">
              <Image src="/images/icons/paper.png" alt="" width={24} height={24} />
              <div className="text-left">
                <div className="font-semibold" style={{ color: theme.colors.text }}>Paper Style</div>
                <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>{paper.name}</div>
              </div>
            </div>
            <span style={{ color: theme.colors.accent, transform: activeSection === 'paper' ? 'rotate(90deg)' : '' }}>›</span>
          </button>

          {activeSection === 'paper' && (
            <div className="grid grid-cols-4 gap-2 mt-2 p-2 rounded-lg" style={{ background: `${theme.colors.primary}60` }}>
              {PAPER_STYLES.slice(0, 12).map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPaperId(p.id)}
                  className="p-1 rounded-lg transition-all h-12"
                  style={{
                    background: p.css.background,
                    border: paperId === p.id ? `2px solid ${theme.colors.accent}` : `1px solid ${theme.colors.accent}40`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Font Size */}
        <div className="px-3 pt-3">
          <div
            className="p-4 rounded-xl"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Image src="/images/icons/font.png" alt="" width={24} height={24} />
                <span className="font-semibold" style={{ color: theme.colors.text }}>Font Size</span>
              </div>
              <span style={{ color: theme.colors.accent }}>{fontSize}px</span>
            </div>
            <input
              type="range"
              min="12"
              max="28"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              className="w-full"
              style={{ accentColor: theme.colors.accent }}
            />
          </div>
        </div>

        {/* Toggle Settings */}
        <div className="px-3 pt-3 space-y-2">
          {[
            { key: 'emotionAI', label: 'Emotion AI', desc: 'Voice changes with story mood' },
            { key: 'karaokeHighlight', label: 'Karaoke Highlight', desc: 'Highlight words as read aloud' },
            { key: 'keepScreenOn', label: 'Keep Screen On', desc: 'While reading' },
            { key: 'syncAcrossDevices', label: 'Sync Progress', desc: 'Across all your devices' },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-4 rounded-xl"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                border: `1px solid ${theme.colors.accent}30`,
              }}
            >
              <div>
                <div className="font-semibold" style={{ color: theme.colors.text }}>{item.label}</div>
                <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>{item.desc}</div>
              </div>
              <button
                onClick={() => toggleSetting(item.key as keyof typeof settings)}
                className="w-12 h-7 rounded-full transition-all relative"
                style={{
                  background: settings[item.key as keyof typeof settings] ? theme.colors.accent : `${theme.colors.text}30`,
                }}
              >
                <div
                  className="absolute w-5 h-5 rounded-full bg-white top-1 transition-all"
                  style={{ left: settings[item.key as keyof typeof settings] ? '26px' : '4px' }}
                />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
