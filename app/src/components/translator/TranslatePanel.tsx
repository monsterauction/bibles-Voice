"use client";

import { useState, useEffect } from "react";
import { LANGUAGES } from "@/lib/translator";

interface TranslatePanelProps {
  verses: Array<{ verse: number; text: string }>;
  onClose: () => void;
  bookName: string;
  chapter: number;
}

export function TranslatePanel({ verses, onClose, bookName, chapter }: TranslatePanelProps) {
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedVerses, setTranslatedVerses] = useState<Map<number, string>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  async function translateAllVerses() {
    if (isTranslating) return;

    setIsTranslating(true);
    setError(null);
    setProgress(0);
    setTranslatedVerses(new Map());

    const newTranslations = new Map<number, string>();

    try {
      // Translate in batches of 10
      const batchSize = 10;
      for (let i = 0; i < verses.length; i += batchSize) {
        const batch = verses.slice(i, i + batchSize);
        const texts = batch.map((v) => v.text);

        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            texts,
            targetLanguage,
            sourceLanguage: "en",
            engine: "libre",
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Translation failed");
        }

        const { results } = await response.json();

        batch.forEach((verse, idx) => {
          if (results[idx]) {
            newTranslations.set(verse.verse, results[idx].translated);
          }
        });

        setTranslatedVerses(new Map(newTranslations));
        setProgress(Math.min(100, Math.round(((i + batchSize) / verses.length) * 100)));

        // Small delay to avoid rate limiting
        if (i + batchSize < verses.length) {
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setIsTranslating(false);
      setProgress(100);
    }
  }

  const languageInfo = LANGUAGES.find((l) => l.code === targetLanguage);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-[#1a120b] border border-[#c9a227] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[#8b7355] flex justify-between items-center">
          <div>
            <h2 className="text-xl font-serif text-[#c9a227]">
              Translate {bookName} {chapter}
            </h2>
            <p className="text-[#8b7355] text-sm">
              {verses.length} verses • {languageInfo?.nativeName || targetLanguage}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#8b7355] hover:text-[#c9a227] text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Controls */}
        <div className="p-4 border-b border-[#8b7355] flex gap-4 items-center flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[#8b7355] text-sm block mb-1">Target Language</label>
            <select
              value={targetLanguage}
              onChange={(e) => {
                setTargetLanguage(e.target.value);
                setTranslatedVerses(new Map());
              }}
              disabled={isTranslating}
              className="w-full px-3 py-2 rounded bg-[#2a1810] border border-[#8b7355] text-[#d4c4a8]"
            >
              {LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={translateAllVerses}
            disabled={isTranslating}
            className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isTranslating ? `Translating... ${progress}%` : "Translate Chapter"}
          </button>
        </div>

        {/* Progress bar */}
        {isTranslating && (
          <div className="h-1 bg-[#2a1810]">
            <div
              className="h-full bg-[#c9a227] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-900/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Verses */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original */}
            <div>
              <h3 className="text-[#c9a227] font-serif mb-3 sticky top-0 bg-[#1a120b] py-2">
                Original (English)
              </h3>
              <div className="space-y-3">
                {verses.map((verse) => (
                  <p key={verse.verse} className="text-[#d4c4a8] text-sm">
                    <sup className="text-[#c9a227] font-bold mr-1">{verse.verse}</sup>
                    {verse.text}
                  </p>
                ))}
              </div>
            </div>

            {/* Translated */}
            <div>
              <h3 className="text-[#c9a227] font-serif mb-3 sticky top-0 bg-[#1a120b] py-2">
                {languageInfo?.nativeName || targetLanguage}
              </h3>
              <div className="space-y-3">
                {verses.map((verse) => (
                  <p key={verse.verse} className="text-[#d4c4a8] text-sm">
                    <sup className="text-[#c9a227] font-bold mr-1">{verse.verse}</sup>
                    {translatedVerses.get(verse.verse) || (
                      <span className="text-[#8b7355] italic">Click "Translate Chapter" to translate</span>
                    )}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#8b7355] text-center">
          <p className="text-[#8b7355] text-xs">
            Powered by LibreTranslate • Translations are for reference only
          </p>
        </div>
      </div>
    </div>
  );
}
