"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { SoundscapesScreen } from "@/components/soundscapes/SoundscapesScreen";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import { Soundscape, getSoundscapePlayer, SoundscapePlayer } from "@/lib/immersion/soundscapes";

export default function SoundscapesPage() {
  const router = useRouter();
  const premiumAccess = useFeatureAccess("library_upload");
  const [currentSoundscapeId, setCurrentSoundscapeId] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.4);
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<SoundscapePlayer | null>(null);

  // Initialize player and load state from localStorage
  useEffect(() => {
    // Get singleton player instance
    playerRef.current = getSoundscapePlayer();

    // Subscribe to player state changes
    const unsubscribe = playerRef.current.subscribe((state) => {
      setIsPlaying(state.isPlaying);
      if (state.currentSoundscape) {
        setCurrentSoundscapeId(state.currentSoundscape.id);
      } else {
        setCurrentSoundscapeId(null);
      }
    });

    // Load saved preferences
    const savedId = localStorage.getItem("biblesvoice_soundscape_id");
    const savedVolume = localStorage.getItem("biblesvoice_soundscape_volume");
    if (savedVolume) {
      const vol = parseFloat(savedVolume);
      setVolume(vol);
      playerRef.current.setVolume(vol);
    }

    // Resume playing if there was an active soundscape
    if (savedId && playerRef.current) {
      const soundscapes = playerRef.current.getSoundscapes(premiumAccess.allowed);
      const savedSoundscape = soundscapes.find(s => s.id === savedId);
      if (savedSoundscape) {
        setCurrentSoundscapeId(savedId);
        // Auto-resume playback
        playerRef.current.play(savedSoundscape);
      }
    }

    return () => {
      unsubscribe();
    };
  }, [premiumAccess.allowed]);

  const handleSelectSoundscape = useCallback(async (soundscape: Soundscape) => {
    if (!playerRef.current) return;

    setCurrentSoundscapeId(soundscape.id);
    localStorage.setItem("biblesvoice_soundscape_id", soundscape.id);

    // Actually play the audio
    try {
      await playerRef.current.play(soundscape);
    } catch (error) {
      console.error("Failed to play soundscape:", error);
    }
  }, []);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    localStorage.setItem("biblesvoice_soundscape_volume", newVolume.toString());

    // Update player volume
    if (playerRef.current) {
      playerRef.current.setVolume(newVolume);
    }
  }, []);

  const handleStop = useCallback(async () => {
    if (!playerRef.current) return;

    await playerRef.current.stop();
    setCurrentSoundscapeId(null);
    localStorage.removeItem("biblesvoice_soundscape_id");
  }, []);

  return (
    <SoundscapesScreen
      currentSoundscapeId={currentSoundscapeId}
      volume={volume}
      onSelectSoundscape={handleSelectSoundscape}
      onVolumeChange={handleVolumeChange}
      onStop={handleStop}
      isPremiumUser={premiumAccess.allowed}
      onBack={() => router.back()}
    />
  );
}
