/**
 * VoicesScreen - Voice selection and marketplace
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes14 session - Jan 2026
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { usePaper } from '@/lib/paper';
import { useTypography } from '@/lib/typography';
import { TabBar } from '@/components/ui/TabBar';
import { HamburgerMenu } from '@/components/ui/HamburgerMenu';

interface Voice {
  id: string;
  name: string;
  description: string;
  gender: 'male' | 'female' | 'neutral';
  accent?: string;
  rating: number;
  reviewCount: number;
  price?: number;
  isPremium: boolean;
  isPurchased?: boolean;
  previewUrl?: string;
}

interface VoicesScreenProps {
  freeVoices?: Voice[];
  premiumVoices?: Voice[];
  purchasedVoices?: Voice[];
  selectedVoiceId?: string;
  onSelectVoice?: (voice: Voice) => void;
  onPreviewVoice?: (voice: Voice) => void;
  onPurchaseVoice?: (voice: Voice) => void;
  onTrainVoice?: () => void;
  isPremiumUser?: boolean;
  maxFreeVoices?: number;
}

// Default free voices (Piper TTS)
const DEFAULT_FREE_VOICES: Voice[] = [
  { id: 'david-natural', name: 'David - Natural', description: 'Male, Warm, American', gender: 'male', accent: 'American', rating: 4.8, reviewCount: 234, isPremium: false },
  { id: 'sarah-gentle', name: 'Sarah - Gentle', description: 'Female, Soft, British', gender: 'female', accent: 'British', rating: 4.9, reviewCount: 189, isPremium: false },
  { id: 'michael-clear', name: 'Michael - Clear', description: 'Male, Articulate, American', gender: 'male', accent: 'American', rating: 4.7, reviewCount: 156, isPremium: false },
  { id: 'emma-warm', name: 'Emma - Warm', description: 'Female, Friendly, American', gender: 'female', accent: 'American', rating: 4.8, reviewCount: 203, isPremium: false },
  { id: 'james-deep', name: 'James - Deep', description: 'Male, Resonant, British', gender: 'male', accent: 'British', rating: 4.6, reviewCount: 142, isPremium: false },
  { id: 'olivia-soothing', name: 'Olivia - Soothing', description: 'Female, Calm, Australian', gender: 'female', accent: 'Australian', rating: 4.7, reviewCount: 128, isPremium: false },
];

// Default premium voices (Marketplace)
const DEFAULT_PREMIUM_VOICES: Voice[] = [
  { id: 'morgan-style', name: 'Morgan Freeman Style', description: 'Deep, Authoritative', gender: 'male', rating: 5.0, reviewCount: 892, price: 1.99, isPremium: true },
  { id: 'james-earl-style', name: 'James Earl Jones Style', description: 'Majestic, Powerful', gender: 'male', rating: 4.9, reviewCount: 756, price: 2.99, isPremium: true },
  { id: 'benedict-style', name: 'Benedict Style', description: 'Eloquent, Sophisticated', gender: 'male', rating: 4.8, reviewCount: 543, price: 1.99, isPremium: true },
  { id: 'helen-style', name: 'Helen Mirren Style', description: 'Elegant, Refined', gender: 'female', rating: 4.9, reviewCount: 421, price: 2.49, isPremium: true },
];

export function VoicesScreen({
  freeVoices = DEFAULT_FREE_VOICES,
  premiumVoices = DEFAULT_PREMIUM_VOICES,
  purchasedVoices = [],
  selectedVoiceId,
  onSelectVoice,
  onPreviewVoice,
  onPurchaseVoice,
  onTrainVoice,
  isPremiumUser = false,
  maxFreeVoices = 50,
}: VoicesScreenProps) {
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'male' | 'female'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  // Filter voices
  const filterVoices = (voices: Voice[]) => {
    return voices.filter((voice) => {
      const matchesGender = filter === 'all' || voice.gender === filter;
      const matchesSearch = !searchQuery ||
        voice.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        voice.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesGender && matchesSearch;
    });
  };

  const filteredFreeVoices = filterVoices(freeVoices);
  const filteredPremiumVoices = filterVoices(premiumVoices);
  const filteredPurchasedVoices = filterVoices(purchasedVoices);

  // Render star rating
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    return (
      <span style={{ color: '#D4AF37' }}>
        {'★'.repeat(fullStars)}
        {hasHalf && '½'}
        {'☆'.repeat(5 - fullStars - (hasHalf ? 1 : 0))}
        <span style={{ color: theme.colors.text, opacity: 0.7, marginLeft: '4px' }}>
          ({rating.toFixed(1)})
        </span>
      </span>
    );
  };

  // Handle voice preview
  const handlePreview = (voice: Voice) => {
    if (playingVoiceId === voice.id) {
      setPlayingVoiceId(null);
    } else {
      setPlayingVoiceId(voice.id);
      onPreviewVoice?.(voice);
    }
  };

  // Voice card component
  const VoiceCard = ({ voice, isSelected }: { voice: Voice; isSelected: boolean }) => (
    <div
      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
      style={{
        background: isSelected
          ? `linear-gradient(145deg, ${theme.colors.secondary}dd, ${theme.colors.primary}ee)`
          : `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
        border: isSelected
          ? `2px solid ${theme.colors.accent}`
          : `1px solid ${theme.colors.accent}30`,
      }}
      onClick={() => onSelectVoice?.(voice)}
    >
      {/* Voice Icon */}
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          background: voice.isPremium
            ? `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}80)`
            : `linear-gradient(135deg, ${theme.colors.secondary}, ${theme.colors.primary})`,
        }}
      >
        <Image
          src="/images/icons/microphone.png"
          alt={voice.name}
          width={28}
          height={28}
        />
      </div>

      {/* Voice Info */}
      <div className="flex-1 min-w-0">
        <div
          className="font-semibold truncate"
          style={{ color: theme.colors.text }}
        >
          {voice.name}
        </div>
        <div
          className="text-sm opacity-70 truncate"
          style={{ color: theme.colors.text }}
        >
          {voice.description}
        </div>
        {voice.price ? (
          <div
            className="text-sm font-semibold"
            style={{ color: theme.colors.accent }}
          >
            ${voice.price.toFixed(2)} per book
          </div>
        ) : (
          <div className="text-xs">{renderStars(voice.rating)}</div>
        )}
      </div>

      {/* Preview Button */}
      <button
        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
        style={{
          background: playingVoiceId === voice.id
            ? theme.colors.accent
            : `${theme.colors.accent}30`,
        }}
        onClick={(e) => {
          e.stopPropagation();
          handlePreview(voice);
        }}
      >
        <Image
          src={playingVoiceId === voice.id ? '/images/icons/pause.png' : '/images/icons/play.png'}
          alt="Preview"
          width={18}
          height={18}
        />
      </button>
    </div>
  );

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
          Voices
        </h1>

        <button
          onClick={() => setShowSearch(!showSearch)}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/search.png" alt="Search" width={24} height={24} />
        </button>
      </header>

      {/* Search Bar (collapsible) */}
      {showSearch && (
        <div className="px-4 py-2" style={{ background: `${theme.colors.primary}cc` }}>
          <input
            type="text"
            placeholder="Search voices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg text-sm"
            style={{
              background: `${theme.colors.text}10`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-24">
        {/* Filter Buttons */}
        <div
          className="flex gap-2 mx-3 my-3"
          style={{ background: 'transparent' }}
        >
          {(['all', 'male', 'female'] as const).map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: filter === filterOption
                  ? `${theme.colors.accent}30`
                  : `${theme.colors.text}10`,
                border: filter === filterOption
                  ? `1px solid ${theme.colors.accent}`
                  : `1px solid ${theme.colors.accent}20`,
                color: filter === filterOption
                  ? theme.colors.accent
                  : theme.colors.text,
              }}
            >
              {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
            </button>
          ))}
        </div>

        {/* Free Voices Section */}
        <div className="px-3">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Free Voices ({isPremiumUser ? maxFreeVoices : 2} for {isPremiumUser ? 'Paid' : 'Free'})
          </h2>
          <div className="space-y-2">
            {filteredFreeVoices.slice(0, isPremiumUser ? maxFreeVoices : 2).map((voice) => (
              <VoiceCard
                key={voice.id}
                voice={voice}
                isSelected={selectedVoiceId === voice.id}
              />
            ))}
          </div>

          {!isPremiumUser && filteredFreeVoices.length > 2 && (
            <button
              onClick={() => router.push('/pricing')}
              className="w-full mt-2 py-2 rounded-lg text-sm"
              style={{
                background: `${theme.colors.accent}20`,
                border: `1px dashed ${theme.colors.accent}50`,
                color: theme.colors.accent,
              }}
            >
              Upgrade for {maxFreeVoices} more voices
            </button>
          )}
        </div>

        {/* Premium Voices Section */}
        <div className="px-3 mt-4">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Premium Voices (Marketplace)
          </h2>
          <div className="space-y-2">
            {filteredPremiumVoices.map((voice) => (
              <VoiceCard
                key={voice.id}
                voice={voice}
                isSelected={selectedVoiceId === voice.id}
              />
            ))}
          </div>
        </div>

        {/* Purchased Voices Section */}
        {filteredPurchasedVoices.length > 0 && (
          <div className="px-3 mt-4">
            <h2
              className="text-sm font-semibold px-1 mb-2"
              style={{
                fontFamily: headingFont.family,
                color: theme.colors.accent,
              }}
            >
              My Purchased Voices
            </h2>
            <div className="space-y-2">
              {filteredPurchasedVoices.map((voice) => (
                <VoiceCard
                  key={voice.id}
                  voice={voice}
                  isSelected={selectedVoiceId === voice.id}
                />
              ))}
            </div>
          </div>
        )}

        {/* Train Your Voice Section */}
        <div className="px-3 mt-4 mb-4">
          <h2
            className="text-sm font-semibold px-1 mb-2"
            style={{
              fontFamily: headingFont.family,
              color: theme.colors.accent,
            }}
          >
            Train Your Voice
          </h2>
          <div
            className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
            onClick={onTrainVoice || (() => router.push('/settings/voice-training'))}
          >
            {/* Icon */}
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, #D4AF37, ${theme.colors.accent})`,
              }}
            >
              <Image
                src="/images/icons/microphone.png"
                alt="Train Voice"
                width={28}
                height={28}
              />
            </div>

            {/* Info */}
            <div className="flex-1">
              <div
                className="font-semibold"
                style={{ color: theme.colors.text }}
              >
                Create Your Voice
              </div>
              <div
                className="text-sm opacity-70"
                style={{ color: theme.colors.text }}
              >
                Record samples to train AI
              </div>
              <div
                className="text-sm font-semibold"
                style={{ color: theme.colors.accent }}
              >
                $49 one-time
              </div>
            </div>

            {/* Arrow */}
            <span
              className="text-2xl"
              style={{ color: theme.colors.accent }}
            >
              ›
            </span>
          </div>
        </div>
      </main>

      {/* Tab Bar */}
      <TabBar activeTab="voices" />

      {/* Hamburger Menu */}
      <HamburgerMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </div>
  );
}
