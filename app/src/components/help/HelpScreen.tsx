/**
 * HelpScreen - FAQ and support
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

interface FAQItem {
  question: string;
  answer: string;
}

interface HelpScreenProps {
  onBack?: () => void;
  onContactSupport?: () => void;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'How do I change the voice?',
    answer: 'Go to the Voices tab at the bottom of the screen. You can browse free voices, premium voices, or train your own voice for $49.',
  },
  {
    question: 'Can I use this app offline?',
    answer: 'Yes! Once you download a Bible translation or upload a book, it\'s stored locally. Voice models are also cached for offline use.',
  },
  {
    question: 'How do I highlight text?',
    answer: 'While reading, tap and hold on any text to select it. A menu will appear with options to highlight, add notes, or bookmark.',
  },
  {
    question: 'What is Emotion AI?',
    answer: 'Emotion AI analyzes the text and adjusts the voice tone to match the mood - excited for action scenes, calm for peaceful passages.',
  },
  {
    question: 'How do soundscapes work?',
    answer: 'Soundscapes play ambient audio in the background while you read or listen. Choose from nature sounds, weather, music, and more.',
  },
  {
    question: 'How do I cancel my subscription?',
    answer: 'Go to Profile → Subscription → Manage Subscription. You can cancel anytime and keep access until the end of your billing period.',
  },
  {
    question: 'Is my reading data private?',
    answer: 'Yes! Your reading data, highlights, and notes are stored locally on your device. Cloud sync (if enabled) is encrypted end-to-end.',
  },
];

export function HelpScreen({ onBack, onContactSupport }: HelpScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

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
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Help & Support
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6">
        {/* Quick Actions */}
        <div className="px-3 pt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => router.push('/tutorial')}
            className="p-4 rounded-xl flex flex-col items-center gap-2"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <Image src="/images/icons/book.png" alt="" width={32} height={32} />
            <span className="text-sm" style={{ color: theme.colors.text }}>Tutorial</span>
          </button>
          <button
            onClick={onContactSupport || (() => window.open('mailto:support@biblesvoice.com'))}
            className="p-4 rounded-xl flex flex-col items-center gap-2"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <Image src="/images/icons/mail.png" alt="" width={32} height={32} />
            <span className="text-sm" style={{ color: theme.colors.text }}>Contact Us</span>
          </button>
        </div>

        {/* FAQ Section */}
        <div className="px-3 pt-4">
          <h2 className="text-sm font-semibold px-1 mb-2" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Frequently Asked Questions
          </h2>

          <div className="space-y-2">
            {FAQ_ITEMS.map((item, index) => (
              <div key={index}>
                <button
                  onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 rounded-xl"
                  style={{
                    background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  <span className="text-left font-semibold" style={{ color: theme.colors.text }}>
                    {item.question}
                  </span>
                  <span
                    className="text-lg transition-transform"
                    style={{
                      color: theme.colors.accent,
                      transform: expandedIndex === index ? 'rotate(90deg)' : '',
                    }}
                  >
                    ›
                  </span>
                </button>

                {expandedIndex === index && (
                  <div
                    className="px-4 py-3 mx-2 rounded-b-xl -mt-1"
                    style={{
                      background: `${theme.colors.primary}80`,
                      color: theme.colors.text,
                    }}
                  >
                    <p className="text-sm opacity-80">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* App Info */}
        <div className="px-3 pt-6 text-center">
          <p className="text-sm opacity-50" style={{ color: theme.colors.text }}>
            BiblesVoice v1.0.0
          </p>
          <p className="text-xs opacity-30 mt-1" style={{ color: theme.colors.text }}>
            © 2026 BiblesVoice. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
