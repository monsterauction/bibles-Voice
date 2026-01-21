"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface BookReaderProps {
  content: string;
  title: string;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onProgressUpdate?: (percentage: number) => void;
}

export function BookReader({
  content,
  title,
  currentPage = 1,
  onPageChange,
  onProgressUpdate,
}: BookReaderProps) {
  const [pages, setPages] = useState<string[]>([]);
  const [page, setPage] = useState(currentPage);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Words per page estimate for pagination
  const WORDS_PER_PAGE = 300;

  // Split content into pages
  useEffect(() => {
    const words = content.split(/\s+/);
    const pageArray: string[] = [];
    for (let i = 0; i < words.length; i += WORDS_PER_PAGE) {
      pageArray.push(words.slice(i, i + WORDS_PER_PAGE).join(" "));
    }
    setPages(pageArray.length > 0 ? pageArray : [content]);
  }, [content]);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      // Default to a natural-sounding English voice
      const defaultVoice =
        availableVoices.find((v) => v.name.includes("Natural") && v.lang.startsWith("en")) ||
        availableVoices.find((v) => v.lang.startsWith("en")) ||
        availableVoices[0];
      if (defaultVoice && !selectedVoice) {
        setSelectedVoice(defaultVoice);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, [selectedVoice]);

  // Calculate and report progress
  useEffect(() => {
    if (pages.length > 0 && onProgressUpdate) {
      const percentage = (page / pages.length) * 100;
      onProgressUpdate(percentage);
    }
  }, [page, pages.length, onProgressUpdate]);

  // Notify parent of page change
  useEffect(() => {
    if (onPageChange) {
      onPageChange(page);
    }
  }, [page, onPageChange]);

  const speak = useCallback(
    (text: string) => {
      if (!("speechSynthesis" in window)) {
        alert("Text-to-speech is not supported in this browser.");
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = rate;
      utterance.pitch = pitch;

      utterance.onend = () => {
        setIsPlaying(false);
        // Auto-advance to next page
        if (page < pages.length) {
          setPage((p) => p + 1);
        }
      };

      utterance.onerror = () => {
        setIsPlaying(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    },
    [selectedVoice, rate, pitch, page, pages.length]
  );

  const togglePlayPause = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      speak(pages[page - 1] || "");
    }
  };

  const goToPage = (newPage: number) => {
    if (newPage >= 1 && newPage <= pages.length) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setPage(newPage);
    }
  };

  return (
    <div className="min-h-screen bg-[#2a1810] p-4 md:p-8">
      {/* Book Container - Leather bound effect */}
      <div className="max-w-4xl mx-auto">
        {/* Book Cover/Spine Effect */}
        <div
          className="relative rounded-lg shadow-2xl"
          style={{
            background: "linear-gradient(135deg, #4a3728 0%, #2d1f15 50%, #1a120b 100%)",
            boxShadow: `
              inset 0 0 60px rgba(0,0,0,0.4),
              0 0 20px rgba(0,0,0,0.6),
              0 10px 40px rgba(0,0,0,0.8)
            `,
          }}
        >
          {/* Gold border trim */}
          <div
            className="absolute inset-2 rounded-md pointer-events-none"
            style={{
              border: "2px solid #c9a227",
              boxShadow: "inset 0 0 10px rgba(201, 162, 39, 0.3)",
            }}
          />

          {/* Inner gold decorative frame */}
          <div
            className="absolute inset-6 rounded pointer-events-none"
            style={{
              border: "1px solid rgba(201, 162, 39, 0.4)",
            }}
          />

          {/* Corner decorations */}
          <div className="absolute top-4 left-4 text-[#c9a227] text-2xl opacity-60">❦</div>
          <div className="absolute top-4 right-4 text-[#c9a227] text-2xl opacity-60">❦</div>
          <div className="absolute bottom-4 left-4 text-[#c9a227] text-2xl opacity-60 rotate-180">❦</div>
          <div className="absolute bottom-4 right-4 text-[#c9a227] text-2xl opacity-60 rotate-180">❦</div>

          {/* Book Title Header */}
          <div className="pt-8 pb-4 text-center">
            <h1
              className="text-2xl md:text-3xl font-serif tracking-wide"
              style={{
                color: "#c9a227",
                textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
              }}
            >
              {title}
            </h1>
            <div
              className="mt-2 mx-auto w-32 h-0.5"
              style={{
                background: "linear-gradient(90deg, transparent, #c9a227, transparent)",
              }}
            />
          </div>

          {/* Page Content - Parchment effect */}
          <div className="px-4 md:px-12 pb-8">
            <div
              ref={contentRef}
              className="relative rounded-sm p-6 md:p-10 min-h-[400px] md:min-h-[500px]"
              style={{
                background: "linear-gradient(to bottom, #f5f0e6, #eee8d5, #f0ebe1)",
                boxShadow: `
                  inset 0 0 30px rgba(139, 119, 101, 0.2),
                  0 2px 8px rgba(0,0,0,0.3)
                `,
              }}
            >
              {/* Page texture overlay */}
              <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.5'/%3E%3C/svg%3E")`,
                }}
              />

              {/* Actual text content */}
              <div
                className="relative text-lg md:text-xl leading-relaxed font-serif"
                style={{
                  color: "#2d2013",
                  textAlign: "justify",
                  lineHeight: "1.8",
                }}
              >
                {pages[page - 1] || "No content to display."}
              </div>

              {/* Page number */}
              <div
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-sm font-serif italic"
                style={{ color: "#6b5d4d" }}
              >
                — {page} of {pages.length} —
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div
            className="mx-4 md:mx-12 mb-8 p-4 rounded"
            style={{
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(201, 162, 39, 0.3)",
            }}
          >
            {/* Navigation Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="px-4 py-2 rounded font-serif disabled:opacity-40 transition-all"
                style={{
                  background: "linear-gradient(135deg, #8b7355, #5d4e37)",
                  color: "#f5f0e6",
                  border: "1px solid #c9a227",
                }}
              >
                ◀ Previous
              </button>

              <button
                onClick={togglePlayPause}
                className="px-6 py-3 rounded-full font-serif transition-all"
                style={{
                  background: isPlaying
                    ? "linear-gradient(135deg, #c9a227, #a08020)"
                    : "linear-gradient(135deg, #8b7355, #5d4e37)",
                  color: isPlaying ? "#1a120b" : "#f5f0e6",
                  border: "2px solid #c9a227",
                  boxShadow: isPlaying ? "0 0 15px rgba(201, 162, 39, 0.5)" : "none",
                }}
              >
                {isPlaying ? "⏸ Pause" : "▶ Listen"}
              </button>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= pages.length}
                className="px-4 py-2 rounded font-serif disabled:opacity-40 transition-all"
                style={{
                  background: "linear-gradient(135deg, #8b7355, #5d4e37)",
                  color: "#f5f0e6",
                  border: "1px solid #c9a227",
                }}
              >
                Next ▶
              </button>
            </div>

            {/* Voice Settings */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              {/* Voice Selection */}
              <div className="flex items-center gap-2">
                <label className="text-[#c9a227] font-serif">Voice:</label>
                <select
                  value={selectedVoice?.name || ""}
                  onChange={(e) => {
                    const voice = voices.find((v) => v.name === e.target.value);
                    if (voice) setSelectedVoice(voice);
                  }}
                  className="px-2 py-1 rounded text-sm"
                  style={{
                    background: "#3d2c1f",
                    color: "#f5f0e6",
                    border: "1px solid #6b5d4d",
                  }}
                >
                  {voices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>

              {/* Speed Control */}
              <div className="flex items-center gap-2">
                <label className="text-[#c9a227] font-serif">Speed:</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-20"
                />
                <span className="text-[#d4c4a8] w-8">{rate.toFixed(1)}x</span>
              </div>

              {/* Pitch Control */}
              <div className="flex items-center gap-2">
                <label className="text-[#c9a227] font-serif">Pitch:</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={pitch}
                  onChange={(e) => setPitch(parseFloat(e.target.value))}
                  className="w-20"
                />
                <span className="text-[#d4c4a8] w-8">{pitch.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Book shadow/base effect */}
        <div
          className="h-4 mx-8 rounded-b-full"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,0,0,0.5) 0%, transparent 70%)",
          }}
        />
      </div>
    </div>
  );
}
