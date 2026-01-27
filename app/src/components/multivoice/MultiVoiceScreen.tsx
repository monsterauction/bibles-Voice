'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

interface Character {
  id: string;
  name: string;
  role: string;
  voiceId: string | null;
}

interface Voice {
  id: string;
  name: string;
  type: 'male' | 'female' | 'neutral';
}

interface MultiVoiceScreenProps {
  isPremiumUser?: boolean;
  onBack?: () => void;
}

const DEFAULT_CHARACTERS: Character[] = [
  { id: 'narrator', name: 'Narrator', role: 'Main narration', voiceId: null },
  { id: 'god', name: 'God', role: 'Divine speech', voiceId: null },
  { id: 'jesus', name: 'Jesus', role: 'Words of Christ', voiceId: null },
  { id: 'moses', name: 'Moses', role: 'Prophet', voiceId: null },
  { id: 'david', name: 'David', role: 'King & Psalmist', voiceId: null },
  { id: 'paul', name: 'Paul', role: 'Apostle', voiceId: null },
  { id: 'mary', name: 'Mary', role: 'Mother of Jesus', voiceId: null },
  { id: 'peter', name: 'Peter', role: 'Apostle', voiceId: null },
];

const AVAILABLE_VOICES: Voice[] = [
  { id: 'default-male-1', name: 'James (Deep)', type: 'male' },
  { id: 'default-male-2', name: 'Samuel (Warm)', type: 'male' },
  { id: 'default-male-3', name: 'Marcus (Authoritative)', type: 'male' },
  { id: 'default-female-1', name: 'Sarah (Gentle)', type: 'female' },
  { id: 'default-female-2', name: 'Ruth (Clear)', type: 'female' },
  { id: 'default-neutral-1', name: 'Angel (Ethereal)', type: 'neutral' },
];

export function MultiVoiceScreen({ isPremiumUser = false, onBack }: MultiVoiceScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [characters, setCharacters] = useState<Character[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('biblesvoice_multivoice_characters');
      if (saved) return JSON.parse(saved);
    }
    return DEFAULT_CHARACTERS;
  });

  const handleVoiceChange = (characterId: string, voiceId: string | null) => {
    const updated = characters.map(c =>
      c.id === characterId ? { ...c, voiceId } : c
    );
    setCharacters(updated);
    localStorage.setItem('biblesvoice_multivoice_characters', JSON.stringify(updated));
  };

  const handlePreview = (character: Character) => {
    if (!character.voiceId) return;
    const voice = AVAILABLE_VOICES.find(v => v.id === character.voiceId);
    if (voice && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `This is ${voice.name} reading as ${character.name}.`
      );
      window.speechSynthesis.speak(utterance);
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
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Multi-Voice
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-6 px-3">
        {/* Premium Gate */}
        {!isPremiumUser && (
          <div className="mt-4 mb-2">
            <button
              onClick={() => router.push('/pricing')}
              className="w-full py-3 rounded-xl flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              <Image src="/images/icons/unlock.png" alt="" width={20} height={20} />
              <span className="font-semibold">Upgrade to Unlock Multi-Voice</span>
            </button>
          </div>
        )}

        {/* Description */}
        <div
          className="mt-4 p-3 rounded-xl"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          <p className="text-sm" style={{ color: theme.colors.text, opacity: 0.8 }}>
            Assign different voices to Bible characters for immersive dramatic reading.
            Each character&apos;s dialogue will be read in their assigned voice.
          </p>
        </div>

        {/* Character Cards */}
        <h2
          className="text-sm font-semibold mt-4 mb-2 px-1"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Characters ({characters.length})
        </h2>

        <div className="space-y-2">
          {characters.map((character) => {
            const assignedVoice = AVAILABLE_VOICES.find(v => v.id === character.voiceId);
            return (
              <div
                key={character.id}
                className="rounded-xl p-3"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`,
                  border: `1px solid ${theme.colors.accent}${character.voiceId ? '60' : '20'}`,
                  opacity: isPremiumUser ? 1 : 0.6,
                  pointerEvents: isPremiumUser ? 'auto' : 'none',
                }}
              >
                <div className="flex items-center gap-3">
                  {/* Character Icon */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: `${theme.colors.accent}30` }}
                  >
                    <span className="text-lg" style={{ color: theme.colors.accent }}>
                      {character.name[0]}
                    </span>
                  </div>

                  {/* Character Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm" style={{ color: theme.colors.text }}>
                      {character.name}
                    </div>
                    <div className="text-xs opacity-60" style={{ color: theme.colors.text }}>
                      {character.role}
                    </div>
                  </div>

                  {/* Preview Button */}
                  {character.voiceId && (
                    <button
                      onClick={() => handlePreview(character)}
                      className="p-2 rounded-full flex-shrink-0"
                      style={{ background: `${theme.colors.accent}30` }}
                    >
                      <Image src="/images/icons/play.png" alt="Preview" width={16} height={16} />
                    </button>
                  )}
                </div>

                {/* Voice Selector */}
                <div className="mt-2">
                  <select
                    value={character.voiceId || ''}
                    onChange={(e) => handleVoiceChange(character.id, e.target.value || null)}
                    className="w-full px-3 py-2 rounded-lg text-sm appearance-none cursor-pointer"
                    style={{
                      background: `${theme.colors.primary}`,
                      border: `1px solid ${theme.colors.accent}40`,
                      color: theme.colors.text,
                    }}
                  >
                    <option value="">-- Select Voice --</option>
                    {AVAILABLE_VOICES.map(voice => (
                      <option key={voice.id} value={voice.id}>
                        {voice.name} ({voice.type})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Assigned Voice Info */}
                {assignedVoice && (
                  <div className="mt-1 text-xs" style={{ color: theme.colors.accent, opacity: 0.8 }}>
                    Voice: {assignedVoice.name}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
