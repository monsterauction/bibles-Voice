"use client";

/**
 * Voice Recorder Component
 * Records user audio for voice cloning
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useState, useCallback } from "react";
import { useVoiceRecorder } from "@/lib/voice-recording";

interface VoiceRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  onCancel?: () => void;
}

export function VoiceRecorder({ onRecordingComplete, onCancel }: VoiceRecorderProps) {
  const {
    isInitialized,
    isRecording,
    isPaused,
    duration,
    audioLevel,
    error,
    hasPermission,
    minDuration,
    maxDuration,
    initialize,
    start,
    stop,
    pause,
    resume,
    cancel,
  } = useVoiceRecorder();

  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);
  const [recordedDuration, setRecordedDuration] = useState(0);

  const handleStart = useCallback(async () => {
    if (!isInitialized) {
      await initialize();
    }
    start();
  }, [isInitialized, initialize, start]);

  const handleStop = useCallback(async () => {
    try {
      const result = await stop();
      setRecordingBlob(result.blob);
      setRecordedDuration(result.duration);
    } catch (err) {
      console.error("Recording failed:", err);
    }
  }, [stop]);

  const handleSubmit = useCallback(() => {
    if (recordingBlob) {
      onRecordingComplete(recordingBlob, recordedDuration);
    }
  }, [recordingBlob, recordedDuration, onRecordingComplete]);

  const handleRetry = useCallback(() => {
    setRecordingBlob(null);
    setRecordedDuration(0);
  }, []);

  const handleCancel = useCallback(() => {
    cancel();
    setRecordingBlob(null);
    setRecordedDuration(0);
    onCancel?.();
  }, [cancel, onCancel]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = Math.min((duration / minDuration) * 100, 100);
  const isMinimumMet = duration >= minDuration;

  // Show recorded audio playback
  if (recordingBlob) {
    const audioUrl = URL.createObjectURL(recordingBlob);

    return (
      <div className="p-6 bg-[#1a120b] border border-[#8b7355] rounded-lg space-y-4">
        <div className="text-center">
          <h3 className="text-xl font-serif text-[#c9a227]">Recording Complete</h3>
          <p className="text-sm text-[#8b7355] mt-1">
            Duration: {formatTime(recordedDuration)}
          </p>
        </div>

        {/* Audio Preview */}
        <div className="bg-[#0d0907] p-4 rounded">
          <audio
            src={audioUrl}
            controls
            className="w-full"
            style={{ colorScheme: "dark" }}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleRetry}
            className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
          >
            Record Again
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
          >
            Use This Recording
          </button>
        </div>
      </div>
    );
  }

  // Permission request screen
  if (!isInitialized && hasPermission === null) {
    return (
      <div className="p-6 bg-[#1a120b] border border-[#8b7355] rounded-lg text-center space-y-4">
        <div className="text-4xl">🎙️</div>
        <h3 className="text-xl font-serif text-[#c9a227]">Microphone Access Required</h3>
        <p className="text-sm text-[#8b7355]">
          To train your voice, we need access to your microphone to record a sample of your voice.
        </p>
        <button
          onClick={initialize}
          className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
        >
          Allow Microphone Access
        </button>
      </div>
    );
  }

  // Permission denied
  if (hasPermission === false) {
    return (
      <div className="p-6 bg-[#1a120b] border border-red-800 rounded-lg text-center space-y-4">
        <div className="text-4xl">🚫</div>
        <h3 className="text-xl font-serif text-red-400">Microphone Access Denied</h3>
        <p className="text-sm text-[#8b7355]">
          Please enable microphone access in your browser settings to record your voice.
        </p>
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#1a120b] border border-[#8b7355] rounded-lg space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-xl font-serif text-[#c9a227]">Record Your Voice</h3>
        <p className="text-sm text-[#8b7355] mt-1">
          Read the sample text below clearly and naturally
        </p>
      </div>

      {/* Sample Text */}
      <div className="bg-[#0d0907] p-4 rounded border border-[#8b7355]/30">
        <p className="text-sm text-[#8b7355] mb-2">Read this text:</p>
        <p className="text-[#d4c4a8] font-serif leading-relaxed">
          &ldquo;The Lord is my shepherd; I shall not want. He maketh me to lie down in green
          pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth
          me in the paths of righteousness for his name&apos;s sake. Yea, though I walk through
          the valley of the shadow of death, I will fear no evil: for thou art with me; thy
          rod and thy staff they comfort me.&rdquo;
        </p>
      </div>

      {/* Recording Visualizer */}
      <div className="relative h-24 bg-[#0d0907] rounded overflow-hidden">
        {/* Audio Level Bars */}
        <div className="absolute inset-0 flex items-center justify-center gap-1">
          {Array.from({ length: 20 }).map((_, i) => {
            const barHeight = isRecording
              ? Math.random() * audioLevel * 100
              : 10;
            return (
              <div
                key={i}
                className="w-2 bg-[#c9a227] rounded-full transition-all duration-75"
                style={{ height: `${Math.max(10, barHeight)}%` }}
              />
            );
          })}
        </div>

        {/* Timer Overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-mono text-white bg-[#0d0907]/80 px-4 py-2 rounded">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-[#8b7355]">
          <span>Minimum: {minDuration}s</span>
          <span>Maximum: {maxDuration}s</span>
        </div>
        <div className="w-full bg-[#0d0907] rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              isMinimumMet ? "bg-green-500" : "bg-[#c9a227]"
            }`}
            style={{ width: `${Math.min(progressPercent, 100)}%` }}
          />
        </div>
        {!isMinimumMet && isRecording && (
          <p className="text-xs text-[#c9a227] text-center">
            Keep recording... {Math.ceil(minDuration - duration)} seconds to go
          </p>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="text-center text-red-400 text-sm">{error}</div>
      )}

      {/* Controls */}
      <div className="flex justify-center gap-4">
        {!isRecording && !isPaused ? (
          <>
            <button
              onClick={handleCancel}
              className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleStart}
              className="px-8 py-3 rounded-full bg-red-600 text-white font-serif hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <span className="w-3 h-3 bg-white rounded-full" />
              Start Recording
            </button>
          </>
        ) : (
          <>
            {isPaused ? (
              <button
                onClick={resume}
                className="px-4 py-2 rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
              >
                Resume
              </button>
            ) : (
              <button
                onClick={pause}
                className="px-4 py-2 rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
              >
                Pause
              </button>
            )}
            <button
              onClick={handleStop}
              disabled={!isMinimumMet}
              className={`px-8 py-3 rounded-full font-serif flex items-center gap-2 transition-colors ${
                isMinimumMet
                  ? "bg-[#c9a227] text-[#1a120b] hover:bg-[#d4c4a8]"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
              }`}
            >
              <span className="w-3 h-3 bg-current rounded" />
              Stop Recording
            </button>
          </>
        )}
      </div>

      {/* Tips */}
      <div className="text-center text-xs text-[#8b7355] space-y-1">
        <p>Tips for best results:</p>
        <ul className="list-none space-y-0.5">
          <li>• Use a quiet environment with no background noise</li>
          <li>• Speak clearly at a natural pace</li>
          <li>• Keep the microphone at a consistent distance</li>
        </ul>
      </div>
    </div>
  );
}

export default VoiceRecorder;
