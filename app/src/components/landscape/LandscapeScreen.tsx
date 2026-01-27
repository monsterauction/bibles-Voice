'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

interface LandscapeScreenProps {
  onBack?: () => void;
}

type SplitMode = 'text-notes' | 'text-reference' | 'text-translation';

const SPLIT_MODES: { id: SplitMode; label: string; leftLabel: string; rightLabel: string }[] = [
  { id: 'text-notes', label: 'Text + Notes', leftLabel: 'Reading', rightLabel: 'Notes' },
  { id: 'text-reference', label: 'Text + Reference', leftLabel: 'Reading', rightLabel: 'Cross-Ref' },
  { id: 'text-translation', label: 'Text + Translation', leftLabel: 'Primary', rightLabel: 'Translation' },
];

export function LandscapeScreen({ onBack }: LandscapeScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [selectedMode, setSelectedMode] = useState<SplitMode>('text-notes');
  const [splitRatio, setSplitRatio] = useState(50);

  const currentMode = SPLIT_MODES.find(m => m.id === selectedMode)!;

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
          Split-Screen
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6 px-3">
        {/* Description */}
        <div
          className="mt-4 p-3 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          <p className="text-sm" style={{ color: theme.colors.text, opacity: 0.8 }}>
            Read in split-screen mode with notes, cross-references, or a second translation
            side-by-side. Best suited for landscape/tablet orientation.
          </p>
        </div>

        {/* Mode Selector */}
        <h2
          className="text-sm font-semibold mt-4 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Layout Mode
        </h2>

        <div className="flex gap-2">
          {SPLIT_MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className="flex-1 py-2 px-2 rounded-lg text-xs text-center transition-all"
              style={{
                background: selectedMode === mode.id
                  ? `${theme.colors.accent}30`
                  : `${theme.colors.secondary}99`,
                border: `1px solid ${selectedMode === mode.id ? theme.colors.accent : theme.colors.accent + '20'}`,
                color: selectedMode === mode.id ? theme.colors.accent : theme.colors.text,
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Split Preview */}
        <h2
          className="text-sm font-semibold mt-4 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Preview
        </h2>

        <div className="landscape-preview">
          {/* Left Panel */}
          <div className="split-left" style={{ flex: splitRatio }}>
            <div className="text-xs font-semibold mb-1" style={{ color: '#6B3513' }}>
              {currentMode.leftLabel}
            </div>
            <div className="text-xs leading-relaxed" style={{ color: '#3a2a1a' }}>
              <sup style={{ color: '#8B5A2B', fontSize: '9px' }}>1</sup>
              In the beginning God created the heaven and the earth.{' '}
              <sup style={{ color: '#8B5A2B', fontSize: '9px' }}>2</sup>
              And the earth was without form, and void...
            </div>
          </div>

          {/* Right Panel */}
          <div
            className="split-right flex items-center justify-center"
            style={{ flex: 100 - splitRatio }}
          >
            <div className="text-center p-2">
              <div className="text-xs opacity-60" style={{ color: theme.colors.text }}>
                {currentMode.rightLabel}
              </div>
              <div className="text-xs opacity-40 mt-1" style={{ color: theme.colors.text }}>
                Content appears here
              </div>
            </div>
          </div>
        </div>

        {/* Split Ratio Slider */}
        <h2
          className="text-sm font-semibold mt-4 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Panel Ratio: {splitRatio}% / {100 - splitRatio}%
        </h2>

        <div
          className="p-3 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          <input
            type="range"
            min="30"
            max="70"
            value={splitRatio}
            onChange={(e) => setSplitRatio(parseInt(e.target.value))}
            className="range-slider w-full"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs opacity-60" style={{ color: theme.colors.text }}>30%</span>
            <span className="text-xs opacity-60" style={{ color: theme.colors.text }}>50%</span>
            <span className="text-xs opacity-60" style={{ color: theme.colors.text }}>70%</span>
          </div>
        </div>

        {/* Tips */}
        <div
          className="mt-4 p-3 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}20`,
          }}
        >
          <h3 className="text-xs font-semibold mb-1" style={{ color: theme.colors.accent }}>
            Tips
          </h3>
          <ul className="text-xs space-y-1 list-disc pl-4" style={{ color: theme.colors.text, opacity: 0.7 }}>
            <li>Rotate your device to landscape for the best experience</li>
            <li>Drag the divider to adjust panel sizes</li>
            <li>Tap the reader&apos;s split icon to activate while reading</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
