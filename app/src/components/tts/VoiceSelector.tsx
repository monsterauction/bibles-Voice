"use client";

/**
 * Voice Selector Component
 * Allows users to browse, preview, and select TTS voices
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useState, useEffect } from "react";
import { useTTS, type VoiceInfo } from "@/lib/tts";
import { useLicense } from "@/lib/licensing/LicenseContext";

interface VoiceSelectorProps {
  onVoiceSelect?: (voiceId: string) => void;
  showDownloadStatus?: boolean;
  compact?: boolean;
}

export function VoiceSelector({
  onVoiceSelect,
  showDownloadStatus = true,
  compact = false,
}: VoiceSelectorProps) {
  const { isPro } = useLicense();
  const {
    isInitialized,
    isLoading,
    isSpeaking,
    isDownloading,
    downloadProgress,
    error,
    selectedVoice,
    availableVoices,
    downloadedVoices,
    setVoice,
    downloadVoice,
    deleteVoice,
    speak,
    stop,
    isVoiceDownloaded,
  } = useTTS();

  const [expandedLanguage, setExpandedLanguage] = useState<string | null>(null);
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);

  // Group voices by language
  const voicesByLanguage = availableVoices.reduce((acc, voice) => {
    const lang = voice.language;
    if (!acc[lang]) acc[lang] = [];
    acc[lang].push(voice);
    return acc;
  }, {} as Record<string, VoiceInfo[]>);

  // Handle voice selection
  const handleSelect = (voiceId: string) => {
    if (setVoice(voiceId)) {
      onVoiceSelect?.(voiceId);
    }
  };

  // Handle voice preview
  const handlePreview = async (voiceId: string) => {
    if (isSpeaking && previewingVoice === voiceId) {
      stop();
      setPreviewingVoice(null);
      return;
    }

    setPreviewingVoice(voiceId);
    try {
      await speak("The quick brown fox jumps over the lazy dog.");
    } finally {
      setPreviewingVoice(null);
    }
  };

  // Handle voice download
  const handleDownload = async (voiceId: string) => {
    await downloadVoice(voiceId);
  };

  if (!isInitialized || isLoading) {
    return (
      <div className="p-4 text-center text-[#8b7355]">
        <div className="animate-pulse">Loading voices...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-400">
        <p>Failed to load voices: {error}</p>
        <p className="text-sm mt-2 text-[#8b7355]">
          TTS requires a modern browser with WebAssembly support.
        </p>
      </div>
    );
  }

  if (compact) {
    // Compact dropdown view
    return (
      <div className="relative">
        <select
          value={selectedVoice}
          onChange={(e) => handleSelect(e.target.value)}
          className="w-full px-4 py-2 rounded bg-[#1a120b] border border-[#8b7355] text-[#d4c4a8] font-serif focus:border-[#c9a227] focus:outline-none"
        >
          {availableVoices.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.name} ({voice.language}) {voice.isPro && !isPro ? "- PRO" : ""}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Current Selection */}
      <div className="p-4 rounded-lg border border-[#c9a227] bg-[#1a120b]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#8b7355]">Selected Voice</p>
            <p className="text-lg font-serif text-[#c9a227]">
              {availableVoices.find((v) => v.id === selectedVoice)?.name || selectedVoice}
            </p>
          </div>
          <button
            onClick={() => handlePreview(selectedVoice)}
            disabled={isSpeaking && previewingVoice !== selectedVoice}
            className="px-4 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] disabled:opacity-50 transition-colors"
          >
            {isSpeaking && previewingVoice === selectedVoice ? "Stop" : "Preview"}
          </button>
        </div>
      </div>

      {/* Download Progress */}
      {isDownloading && downloadProgress && (
        <div className="p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
          <p className="text-sm text-[#8b7355] mb-2">
            Downloading {downloadProgress.voiceId}...
          </p>
          <div className="w-full bg-[#2a1810] rounded-full h-2">
            <div
              className="bg-[#c9a227] h-2 rounded-full transition-all"
              style={{ width: `${downloadProgress.percentage}%` }}
            />
          </div>
          <p className="text-xs text-[#c9a227] mt-1">{downloadProgress.percentage}%</p>
        </div>
      )}

      {/* Voice List by Language */}
      <div className="space-y-2">
        {Object.entries(voicesByLanguage).map(([language, voices]) => (
          <div key={language} className="border border-[#8b7355] rounded-lg overflow-hidden">
            {/* Language Header */}
            <button
              onClick={() =>
                setExpandedLanguage(expandedLanguage === language ? null : language)
              }
              className="w-full px-4 py-3 flex items-center justify-between bg-[#1a120b] hover:bg-[#2a1810] transition-colors"
            >
              <span className="font-serif text-[#d4c4a8]">{language}</span>
              <span className="text-[#8b7355]">
                {voices.length} voice{voices.length !== 1 ? "s" : ""}{" "}
                {expandedLanguage === language ? "▲" : "▼"}
              </span>
            </button>

            {/* Voice List */}
            {expandedLanguage === language && (
              <div className="bg-[#0d0907] divide-y divide-[#8b7355]/30">
                {voices.map((voice) => (
                  <div
                    key={voice.id}
                    className={`p-4 flex items-center justify-between ${
                      selectedVoice === voice.id ? "bg-[#c9a227]/10" : ""
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-[#d4c4a8]">{voice.name}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            voice.gender === "female"
                              ? "bg-pink-900/30 text-pink-400"
                              : "bg-blue-900/30 text-blue-400"
                          }`}
                        >
                          {voice.gender}
                        </span>
                        <span className="text-xs text-[#8b7355]">{voice.quality}</span>
                        {voice.isPro && !isPro && (
                          <span className="text-xs px-2 py-0.5 rounded bg-[#c9a227]/20 text-[#c9a227]">
                            PRO
                          </span>
                        )}
                      </div>
                      {showDownloadStatus && (
                        <div className="mt-1 text-xs text-[#8b7355]">
                          {isVoiceDownloaded(voice.id) ? (
                            <span className="text-green-400">● Downloaded</span>
                          ) : (
                            <span>○ Not downloaded</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Preview Button */}
                      <button
                        onClick={() => handlePreview(voice.id)}
                        disabled={
                          (isSpeaking && previewingVoice !== voice.id) ||
                          (voice.isPro && !isPro)
                        }
                        className="px-3 py-1 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] disabled:opacity-50 transition-colors text-sm"
                      >
                        {isSpeaking && previewingVoice === voice.id ? "⏹" : "▶"}
                      </button>

                      {/* Select/Download Button */}
                      {isVoiceDownloaded(voice.id) ? (
                        <button
                          onClick={() => handleSelect(voice.id)}
                          disabled={voice.isPro && !isPro}
                          className={`px-3 py-1 rounded text-sm transition-colors ${
                            selectedVoice === voice.id
                              ? "bg-[#c9a227] text-[#1a120b]"
                              : "border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b]"
                          } disabled:opacity-50`}
                        >
                          {selectedVoice === voice.id ? "Selected" : "Select"}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDownload(voice.id)}
                          disabled={isDownloading || (voice.isPro && !isPro)}
                          className="px-3 py-1 rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] disabled:opacity-50 transition-colors text-sm"
                        >
                          Download
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Storage Info */}
      {showDownloadStatus && (
        <div className="text-center text-sm text-[#8b7355]">
          <p>
            {downloadedVoices.length} voice{downloadedVoices.length !== 1 ? "s" : ""} downloaded
          </p>
          {!isPro && (
            <p className="mt-1">
              <a href="/pricing" className="text-[#c9a227] hover:underline">
                Upgrade to PRO
              </a>{" "}
              for all {availableVoices.length}+ voices
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default VoiceSelector;
