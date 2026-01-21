"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { VoicesScreen } from "@/components/voices/VoicesScreen";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import { useTTS } from "@/lib/tts/useTTS";

// Preview text for voice demo
const PREVIEW_TEXT = "Hello! This is a preview of how this voice sounds when reading your favorite books and scriptures.";

export default function VoicesPage() {
  const router = useRouter();
  const premiumAccess = useFeatureAccess("library_upload");
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("david-natural");
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);

  // Use TTS hook for voice preview
  const {
    speak,
    stop,
    isSpeaking,
    isInitialized,
    isVoiceDownloaded,
    downloadVoice,
    isDownloading,
    downloadProgress,
    error: ttsError
  } = useTTS();

  // Load selected voice from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("biblesvoice_selected_voice");
    if (saved) {
      setSelectedVoiceId(saved);
    }
  }, []);

  // Clear previewing state when speech ends
  useEffect(() => {
    if (!isSpeaking) {
      setPreviewingVoiceId(null);
    }
  }, [isSpeaking]);

  const handleSelectVoice = useCallback((voice: { id: string }) => {
    setSelectedVoiceId(voice.id);
    localStorage.setItem("biblesvoice_selected_voice", voice.id);
  }, []);

  const handlePreviewVoice = useCallback(async (voice: { id: string; name: string }) => {
    // If currently previewing, stop
    if (isSpeaking) {
      stop();
      setPreviewingVoiceId(null);
      return;
    }

    // Check if voice is downloaded
    if (!isVoiceDownloaded(voice.id)) {
      // Attempt to download the voice first
      console.log(`Downloading voice ${voice.name}...`);
      const success = await downloadVoice(voice.id);
      if (!success) {
        console.error(`Failed to download voice ${voice.name}`);
        // Fallback to browser TTS for preview
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(PREVIEW_TEXT);
          window.speechSynthesis.speak(utterance);
        }
        return;
      }
    }

    // Play preview with the selected voice
    setPreviewingVoiceId(voice.id);
    try {
      await speak(PREVIEW_TEXT);
    } catch (error) {
      console.error("Failed to preview voice:", error);
      setPreviewingVoiceId(null);
      // Fallback to browser TTS
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(PREVIEW_TEXT);
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [isSpeaking, stop, isVoiceDownloaded, downloadVoice, speak]);

  const handleTrainVoice = useCallback(() => {
    router.push("/settings/voice-training");
  }, [router]);

  return (
    <VoicesScreen
      selectedVoiceId={selectedVoiceId}
      onSelectVoice={handleSelectVoice}
      onPreviewVoice={handlePreviewVoice}
      onTrainVoice={handleTrainVoice}
      isPremiumUser={premiumAccess.allowed}
    />
  );
}
