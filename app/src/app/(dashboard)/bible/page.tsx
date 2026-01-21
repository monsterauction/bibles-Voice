"use client";

/**
 * Bible Reader Page
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Updated: browneyes13 session - Theme integration
 */

import { useState, useEffect, Suspense, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  getDownloadedTranslations,
  getBooks,
  getBookChapters,
  getChapter,
  type StoredTranslation,
  type BibleVerse,
  BIBLE_BOOKS,
} from "@/lib/bible/indexeddb";
import { TranslatePanel } from "@/components/translator/TranslatePanel";
import { useLicense } from "@/lib/licensing/LicenseContext";
import { LicenseStatus, UpgradePrompt } from "@/components/licensing/LicenseStatus";
import { FREE_FEATURES } from "@/lib/licensing";
import { useTheme } from "@/lib/theme";
import { usePaper } from "@/lib/paper";
import { useTypography } from "@/lib/typography";
import { useTTS } from "@/lib/tts/useTTS";

function BibleReaderContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isPro, isBibleAvailable, loading: licenseLoading } = useLicense();
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont, fontSize, lineHeight } = useTypography();

  // Downloaded translations
  const [translations, setTranslations] = useState<StoredTranslation[]>([]);
  const [allTranslations, setAllTranslations] = useState<StoredTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLockedBibles, setShowLockedBibles] = useState(false);

  // Current selection
  const [selectedTranslation, setSelectedTranslation] = useState<string>("");
  const [selectedBook, setSelectedBook] = useState<number>(1); // Genesis
  const [selectedChapter, setSelectedChapter] = useState<number>(1);

  // Book/chapter data
  const [books, setBooks] = useState<{ name: string; number: number }[]>([]);
  const [chapters, setChapters] = useState<number[]>([]);
  const [verses, setVerses] = useState<BibleVerse[]>([]);

  // TTS hook - uses Piper TTS with browser fallback
  const {
    speak,
    stop,
    isSpeaking,
    isInitialized: ttsInitialized,
    isLoading: ttsLoading,
    isDownloading: ttsDownloading,
    downloadProgress,
    selectedVoice,
    isVoiceDownloaded,
    downloadVoice,
    error: ttsError
  } = useTTS();

  // Track if we're preparing TTS (downloading voice)
  const [preparingTTS, setPreparingTTS] = useState(false);

  // Handle play/stop TTS
  const handlePlayStop = useCallback(async () => {
    if (isSpeaking) {
      stop();
      // Also stop browser TTS if it was used
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    const textToSpeak = verses.map((v) => `${v.verse}. ${v.text}`).join(" ");
    if (!textToSpeak.trim()) return;

    // Check if voice needs to be downloaded first
    if (!isVoiceDownloaded(selectedVoice)) {
      setPreparingTTS(true);
      console.log(`Downloading voice ${selectedVoice}...`);
      const success = await downloadVoice(selectedVoice);
      setPreparingTTS(false);

      if (!success) {
        console.error("Failed to download voice, using browser TTS");
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          window.speechSynthesis.speak(utterance);
        }
        return;
      }
    }

    // Use Piper TTS
    try {
      await speak(textToSpeak);
    } catch (error) {
      console.error("Piper TTS failed:", error);
      // Only fallback to browser TTS if Piper completely fails
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [isSpeaking, verses, speak, stop, selectedVoice, isVoiceDownloaded, downloadVoice]);

  // Translate panel state
  const [showTranslatePanel, setShowTranslatePanel] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Load downloaded translations (filtered by tier)
  useEffect(() => {
    async function loadTranslations() {
      const downloaded = await getDownloadedTranslations();
      setAllTranslations(downloaded);

      const available = isPro
        ? downloaded
        : downloaded.filter((t) => FREE_FEATURES.bibleCodes.includes(t.code.toUpperCase()));
      setTranslations(available);

      const urlTranslation = searchParams.get("translation");
      if (urlTranslation && available.some((t) => t.code === urlTranslation)) {
        setSelectedTranslation(urlTranslation);
      } else if (available.length > 0) {
        setSelectedTranslation(available[0].code);
      }

      setLoading(false);
    }
    loadTranslations();
  }, [searchParams, isPro]);

  // Load books when translation changes
  useEffect(() => {
    async function loadBooks() {
      if (!selectedTranslation) return;
      const bookList = await getBooks(selectedTranslation);
      setBooks(bookList);
    }
    loadBooks();
  }, [selectedTranslation]);

  // Load chapters when book changes
  useEffect(() => {
    async function loadChapters() {
      if (!selectedTranslation || !selectedBook) return;
      const chapterList = await getBookChapters(selectedTranslation, selectedBook);
      setChapters(chapterList);
      if (chapterList.length > 0 && !chapterList.includes(selectedChapter)) {
        setSelectedChapter(chapterList[0]);
      }
    }
    loadChapters();
  }, [selectedTranslation, selectedBook, selectedChapter]);

  // Load verses when chapter changes
  useEffect(() => {
    async function loadVerses() {
      if (!selectedTranslation || !selectedBook || !selectedChapter) return;
      const verseList = await getChapter(selectedTranslation, selectedBook, selectedChapter);
      setVerses(verseList);
    }
    loadVerses();
  }, [selectedTranslation, selectedBook, selectedChapter]);

  const currentBookName = BIBLE_BOOKS.find((b) => b.number === selectedBook)?.name || books.find((b) => b.number === selectedBook)?.name || "";

  if (status === "loading" || loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: `url('/images/backgrounds/${theme.background}') center/cover`,
          fontFamily: bodyFont.family,
        }}
      >
        <div style={{ color: theme.colors.accent, fontFamily: headingFont.family }} className="text-xl">
          Loading...
        </div>
      </div>
    );
  }

  if (translations.length === 0) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6"
        style={{
          background: `url('/images/backgrounds/${theme.background}') center/cover`,
          fontFamily: bodyFont.family,
        }}
      >
        <div className="text-center">
          <h1 className="text-3xl mb-4" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            No Bibles Downloaded
          </h1>
          <p className="mb-8 opacity-70" style={{ color: theme.colors.text }}>
            Download a Bible translation to start reading
          </p>
          <Link
            href="/bible/downloads"
            className="px-6 py-3 rounded-lg"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
              color: theme.colors.primary,
            }}
          >
            Browse Translations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header / Navigation */}
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <div className="flex flex-wrap gap-3 items-center">
          {/* Translation selector */}
          <select
            value={selectedTranslation}
            onChange={(e) => setSelectedTranslation(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm"
            style={{
              background: `${theme.colors.primary}80`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          >
            {translations.map((t) => (
              <option key={t.code} value={t.code}>
                {t.code}
              </option>
            ))}
          </select>

          {/* Book selector */}
          <select
            value={selectedBook}
            onChange={(e) => setSelectedBook(Number(e.target.value))}
            className="px-3 py-2 rounded-lg text-sm"
            style={{
              background: `${theme.colors.primary}80`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          >
            {BIBLE_BOOKS.map((book) => (
              <option key={book.number} value={book.number}>
                {book.name}
              </option>
            ))}
          </select>

          {/* Chapter selector */}
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(Number(e.target.value))}
            className="px-3 py-2 rounded-lg text-sm"
            style={{
              background: `${theme.colors.primary}80`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          >
            {chapters.map((ch) => (
              <option key={ch} value={ch}>
                Ch {ch}
              </option>
            ))}
          </select>

          {/* Download more link */}
          <Link
            href="/bible/downloads"
            className="text-sm opacity-70 hover:opacity-100"
            style={{ color: theme.colors.accent }}
          >
            + More
          </Link>

          <div className="ml-auto">
            <LicenseStatus />
          </div>
        </div>
      </header>

      {/* TTS Controls */}
      <div
        className="sticky top-[60px] z-10 px-4 py-2"
        style={{
          background: `${theme.colors.primary}cc`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <div className="flex flex-wrap gap-3 items-center">
          <button
            onClick={handlePlayStop}
            disabled={verses.length === 0 || preparingTTS || ttsDownloading}
            className="px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            style={{
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.accent,
            }}
          >
            <Image
              src={isSpeaking ? "/images/icons/pause.png" : "/images/icons/play.png"}
              alt=""
              width={18}
              height={18}
            />
            {preparingTTS || ttsDownloading
              ? `Downloading${downloadProgress ? ` ${downloadProgress.percentage}%` : '...'}`
              : isSpeaking
                ? "Stop"
                : "Play"}
          </button>

          <button
            onClick={() => setShowTranslatePanel(true)}
            disabled={verses.length === 0}
            className="ml-auto px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            style={{
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.accent,
            }}
          >
            <Image src="/images/icons/pages.png" alt="" width={18} height={18} />
            Translate
          </button>
        </div>
      </div>

      {/* Upgrade prompt for free users */}
      {!isPro && allTranslations.length > translations.length && (
        <div className="px-4 pt-4">
          <UpgradePrompt feature={`${allTranslations.length - translations.length} more Bible translations`} />
        </div>
      )}

      {/* Content */}
      <main className="flex-1 overflow-auto p-4">
        {/* Chapter title */}
        <h1
          className="text-2xl mb-4 text-center"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          {currentBookName} {selectedChapter}
        </h1>

        {/* Verses - Paper styled */}
        <div
          className="rounded-xl p-6 shadow-lg"
          style={getPaperStyle()}
        >
          <div
            className="space-y-4"
            style={{
              fontFamily: bodyFont.family,
              fontSize: `${fontSize}px`,
              lineHeight: lineHeight,
              color: paper.css?.color || '#2a1810',
            }}
          >
            {verses.map((verse) => (
              <p key={verse.id}>
                <sup
                  className="font-bold mr-1"
                  style={{ color: theme.colors.accent }}
                >
                  {verse.verse}
                </sup>
                {verse.text}
              </p>
            ))}
          </div>
        </div>

        {/* Chapter navigation */}
        <div className="flex justify-between mt-6">
          <button
            onClick={() => {
              if (selectedChapter > 1) {
                setSelectedChapter(selectedChapter - 1);
              } else if (selectedBook > 1) {
                setSelectedBook(selectedBook - 1);
              }
            }}
            disabled={selectedBook === 1 && selectedChapter === 1}
            className="px-4 py-2 rounded-lg disabled:opacity-30"
            style={{
              border: `1px solid ${theme.colors.accent}`,
              color: theme.colors.accent,
            }}
          >
            ← Previous
          </button>
          <button
            onClick={() => {
              if (selectedChapter < chapters[chapters.length - 1]) {
                setSelectedChapter(selectedChapter + 1);
              } else if (selectedBook < 66) {
                setSelectedBook(selectedBook + 1);
                setSelectedChapter(1);
              }
            }}
            disabled={selectedBook === 66 && selectedChapter === chapters[chapters.length - 1]}
            className="px-4 py-2 rounded-lg disabled:opacity-30"
            style={{
              border: `1px solid ${theme.colors.accent}`,
              color: theme.colors.accent,
            }}
          >
            Next →
          </button>
        </div>
      </main>

      {/* Translate Panel Modal */}
      {showTranslatePanel && verses.length > 0 && (
        <TranslatePanel
          verses={verses.map((v) => ({ verse: v.verse, text: v.text }))}
          onClose={() => setShowTranslatePanel(false)}
          bookName={currentBookName}
          chapter={selectedChapter}
        />
      )}
    </div>
  );
}

// Wrap in Suspense for useSearchParams
export default function BibleReaderPage() {
  const { theme } = useTheme();
  const { headingFont } = useTypography();

  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{
            background: `url('/images/backgrounds/${theme.background}') center/cover`,
          }}
        >
          <div className="text-xl" style={{ color: theme.colors.accent, fontFamily: headingFont.family }}>
            Loading...
          </div>
        </div>
      }
    >
      <BibleReaderContent />
    </Suspense>
  );
}
