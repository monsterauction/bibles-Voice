"use client";

import { useState } from "react";
import { LANGUAGES } from "@/lib/translator";

interface TranslateButtonProps {
  text: string;
  onTranslated?: (translatedText: string, targetLanguage: string) => void;
  className?: string;
}

export function TranslateButton({ text, onTranslated, className = "" }: TranslateButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("es");
  const [translatedText, setTranslatedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleTranslate() {
    if (!text || isTranslating) return;

    setIsTranslating(true);
    setError(null);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          targetLanguage: selectedLanguage,
          sourceLanguage: "auto",
          engine: "libre",
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Translation failed");
      }

      const result = await response.json();
      setTranslatedText(result.translated);
      onTranslated?.(result.translated, selectedLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setIsTranslating(false);
    }
  }

  const languageName = LANGUAGES.find((l) => l.code === selectedLanguage)?.nativeName || selectedLanguage;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-1.5 text-sm rounded border border-[#8b7355] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors ${className}`}
      >
        🌐 Translate
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-[#1a120b] border border-[#8b7355] rounded-lg shadow-xl z-50 p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-[#c9a227] font-serif">Translate Text</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#8b7355] hover:text-[#c9a227]"
            >
              ✕
            </button>
          </div>

          <div className="mb-3">
            <label className="text-[#8b7355] text-sm block mb-1">Target Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => {
                setSelectedLanguage(e.target.value);
                setTranslatedText("");
              }}
              className="w-full px-3 py-2 rounded bg-[#2a1810] border border-[#8b7355] text-[#d4c4a8] text-sm"
            >
              {LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleTranslate}
            disabled={isTranslating || !text}
            className="w-full px-4 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-3"
          >
            {isTranslating ? "Translating..." : `Translate to ${languageName}`}
          </button>

          {error && (
            <div className="text-red-400 text-sm mb-3 p-2 bg-red-900/20 rounded">
              {error}
            </div>
          )}

          {translatedText && (
            <div className="border-t border-[#8b7355] pt-3">
              <label className="text-[#8b7355] text-sm block mb-1">Translation:</label>
              <div className="text-[#d4c4a8] text-sm bg-[#2a1810] p-3 rounded max-h-40 overflow-y-auto">
                {translatedText}
              </div>
            </div>
          )}

          <p className="text-[#8b7355] text-xs mt-3">
            Powered by LibreTranslate (free & open source)
          </p>
        </div>
      )}
    </div>
  );
}
