/**
 * SettingsScreen - App settings and preferences
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/lib/theme';
import { usePaper, PAPER_STYLES } from '@/lib/paper';
import { useTypography, BODY_FONTS, HEADING_FONTS } from '@/lib/typography';
import { useToast } from '@/components/ui/Toast';

const SETTINGS_STORAGE_KEY = 'myspokenpages_settings';

interface Settings {
  autoNightMode: boolean;
  keepScreenOn: boolean;
  syncAcrossDevices: boolean;
  emotionAI: boolean;
  karaokeHighlight: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  autoNightMode: false,
  keepScreenOn: true,
  syncAcrossDevices: true,
  emotionAI: true,
  karaokeHighlight: true,
};

interface SettingsScreenProps {
  onBack?: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { theme, setThemeId, themeId } = useTheme();
  const { paper, setPaperId, paperId } = usePaper();
  const { bodyFont, headingFont, fontSize, lineHeight, setBodyFontId, setHeadingFontId, setFontSize, setLineHeight } = useTypography();
  const router = useRouter();
  const { data: session } = useSession();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState<'paper' | 'fonts' | 'reading' | null>(null);
  const [billingLoading, setBillingLoading] = useState(false);

  // Toggle settings - load from localStorage
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch {
      // Use defaults if parse fails
    }
  }, []);

  // Persist settings to localStorage when changed
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const toggleSetting = (key: keyof Settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleManageBilling = async () => {
    setBillingLoading(true);
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnUrl: window.location.href }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        showToast(data.error || 'Failed to open billing portal', 'error');
      }
    } catch (error) {
      console.error('Billing portal error:', error);
      showToast('Failed to open billing portal', 'error');
    } finally {
      setBillingLoading(false);
    }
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
        {/* Paper Section */}
        <div className="px-3 pt-4">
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

        {/* Account & Subscription Section */}
        <div className="px-3 pt-6">
          <h2 className="text-sm font-semibold mb-2 px-1 opacity-70" style={{ color: theme.colors.text }}>
            ACCOUNT
          </h2>

          {/* Subscription Status */}
          <div
            className="p-4 rounded-xl mb-2"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `${theme.colors.accent}30` }}
                >
                  <span style={{ color: theme.colors.accent }}>⭐</span>
                </div>
                <div>
                  <div className="font-semibold" style={{ color: theme.colors.text }}>
                    {session?.user ? 'Pro Subscription' : 'Free Plan'}
                  </div>
                  <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                    {session?.user ? 'All features unlocked' : 'Upgrade for full access'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Manage Subscription Button */}
          {session?.user && (
            <button
              onClick={handleManageBilling}
              disabled={billingLoading}
              className="w-full p-4 rounded-xl flex items-center justify-between transition-all"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                border: `1px solid ${theme.colors.accent}30`,
                opacity: billingLoading ? 0.5 : 1,
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `${theme.colors.accent}30` }}
                >
                  <span style={{ color: theme.colors.accent }}>💳</span>
                </div>
                <div className="text-left">
                  <div className="font-semibold" style={{ color: theme.colors.text }}>
                    Manage Subscription
                  </div>
                  <div className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                    Update payment, cancel, or view invoices
                  </div>
                </div>
              </div>
              <span style={{ color: theme.colors.accent }}>
                {billingLoading ? '...' : '›'}
              </span>
            </button>
          )}

          {/* Upgrade Button for non-subscribers */}
          {!session?.user && (
            <button
              onClick={() => router.push('/pricing')}
              className="w-full p-4 rounded-xl flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              <span className="font-semibold">Upgrade to Pro</span>
              <span>→</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
