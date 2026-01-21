"use client";

/**
 * Voice Training Page
 * Allows users to record and train their own voice ($49)
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useLicense } from "@/lib/licensing/LicenseContext";

// Dynamic import for voice recorder (uses browser APIs)
const VoiceRecorder = dynamic(
  () => import("@/components/voice-training/VoiceRecorder").then((mod) => mod.VoiceRecorder),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-center text-[#8b7355]">
        <div className="animate-pulse">Loading recorder...</div>
      </div>
    ),
  }
);

type Step = "info" | "record" | "name" | "processing" | "success" | "error";

interface ClonedVoice {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  modelUrl?: string;
  previewUrl?: string;
}

interface TrainingProgress {
  voiceId: string;
  name: string;
  status: string;
  progress: number;
  message: string;
  logs?: string[];
  modelUrl?: string;
  previewUrl?: string;
}

function VoiceTrainingContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isPro } = useLicense();

  const [step, setStep] = useState<Step>("info");
  const [voiceName, setVoiceName] = useState("");
  const [voiceDescription, setVoiceDescription] = useState("");
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingVoices, setExistingVoices] = useState<ClonedVoice[]>([]);
  const [trainingProgress, setTrainingProgress] = useState<TrainingProgress | null>(null);
  const [activeTrainingId, setActiveTrainingId] = useState<string | null>(null);

  // Check for success/cancel from payment redirect
  useEffect(() => {
    const trainingParam = searchParams.get("training");
    const voiceId = searchParams.get("voiceId");
    if (trainingParam === "success") {
      setStep("processing");
      if (voiceId) {
        setActiveTrainingId(voiceId);
      }
    } else if (trainingParam === "cancelled") {
      setError("Payment was cancelled. Your recording has been saved.");
    }
  }, [searchParams]);

  // Poll for training progress when in processing state
  useEffect(() => {
    if (step !== "processing" || !activeTrainingId) return;

    const pollProgress = async () => {
      try {
        const res = await fetch(`/api/voice/train/status?voiceId=${activeTrainingId}`);
        if (res.ok) {
          const data: TrainingProgress = await res.json();
          setTrainingProgress(data);

          // Check if training is complete
          if (data.status === "READY" || data.status === "COMPLETED") {
            setStep("success");
            // Refresh voices list
            const voicesRes = await fetch("/api/voice/train");
            if (voicesRes.ok) {
              const voicesData = await voicesRes.json();
              setExistingVoices(voicesData.voices || []);
            }
          } else if (data.status === "FAILED") {
            setError(data.message || "Training failed");
            setStep("error");
          }
        }
      } catch (err) {
        console.error("Failed to poll training progress:", err);
      }
    };

    // Initial poll
    pollProgress();

    // Poll every 10 seconds
    const interval = setInterval(pollProgress, 10000);

    return () => clearInterval(interval);
  }, [step, activeTrainingId]);

  // Fetch existing voices
  useEffect(() => {
    async function fetchVoices() {
      try {
        const res = await fetch("/api/voice/train");
        if (res.ok) {
          const data = await res.json();
          setExistingVoices(data.voices || []);
        }
      } catch (err) {
        console.error("Failed to fetch voices:", err);
      }
    }
    if (status === "authenticated") {
      fetchVoices();
    }
  }, [status]);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?redirect=/settings/voice-training");
    }
  }, [status, router]);

  const handleRecordingComplete = useCallback((blob: Blob, duration: number) => {
    setRecordingBlob(blob);
    setRecordingDuration(duration);
    setStep("name");
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!recordingBlob || !voiceName.trim()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", recordingBlob, "voice-sample.wav");
      formData.append("name", voiceName.trim());
      if (voiceDescription.trim()) {
        formData.append("description", voiceDescription.trim());
      }

      const res = await fetch("/api/voice/train", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit voice training");
      }

      // Redirect to Stripe checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setStep("processing");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    } finally {
      setIsSubmitting(false);
    }
  }, [recordingBlob, voiceName, voiceDescription]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
        <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#2a1810] p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif text-[#c9a227]">Voice Training</h1>
            <p className="text-[#8b7355] mt-1">Create your own AI voice narrator</p>
          </div>
          <Link
            href="/settings/voices"
            className="px-4 py-2 rounded font-serif text-[#c9a227] border border-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
          >
            Back to Voices
          </Link>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Existing Voices */}
        {existingVoices.length > 0 && step === "info" && (
          <div className="mb-8 p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
            <h2 className="font-serif text-[#c9a227] mb-3">Your Cloned Voices</h2>
            <div className="space-y-2">
              {existingVoices.map((voice) => (
                <div
                  key={voice.id}
                  className="flex items-center justify-between p-3 bg-[#0d0907] rounded"
                >
                  <div className="flex-1">
                    <p className="text-[#d4c4a8]">{voice.name}</p>
                    <p className="text-xs text-[#8b7355]">
                      {voice.status === "TRAINING"
                        ? "Training in progress..."
                        : voice.status === "READY" || voice.status === "COMPLETED"
                        ? "Ready to use"
                        : voice.status === "FAILED"
                        ? "Training failed"
                        : voice.status.toLowerCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {(voice.status === "TRAINING" || voice.status === "PROCESSING") && (
                      <button
                        onClick={() => {
                          setActiveTrainingId(voice.id);
                          setStep("processing");
                        }}
                        className="px-2 py-1 text-xs rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
                      >
                        View Progress
                      </button>
                    )}
                    {voice.previewUrl && (
                      <button
                        onClick={() => {
                          const audio = new Audio(voice.previewUrl);
                          audio.play();
                        }}
                        className="px-2 py-1 text-xs rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
                      >
                        ▶ Preview
                      </button>
                    )}
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        voice.status === "READY" || voice.status === "COMPLETED"
                          ? "bg-green-900/30 text-green-400"
                          : voice.status === "TRAINING" || voice.status === "PROCESSING"
                          ? "bg-yellow-900/30 text-yellow-400"
                          : voice.status === "FAILED"
                          ? "bg-red-900/30 text-red-400"
                          : "bg-gray-900/30 text-gray-400"
                      }`}
                    >
                      {voice.status === "READY" ? "READY" : voice.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step: Info */}
        {step === "info" && (
          <div className="space-y-6">
            {/* Pricing Card */}
            <div className="p-6 bg-gradient-to-br from-[#c9a227]/20 to-[#1a120b] border border-[#c9a227] rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-serif text-[#c9a227]">
                  Train Your Voice
                </h2>
                <div className="text-right">
                  <p className="text-3xl font-bold text-[#c9a227]">$49</p>
                  <p className="text-xs text-[#8b7355]">one-time payment</p>
                </div>
              </div>
              <ul className="space-y-2 text-[#d4c4a8]">
                <li className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  Clone your voice with just 10-30 seconds of audio
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  Use your voice to narrate any book
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  Works 100% offline after training
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  Emotion-aware narration support
                </li>
              </ul>
            </div>

            {/* How It Works */}
            <div className="p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
              <h3 className="font-serif text-[#c9a227] mb-3">How It Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-3">
                  <div className="text-2xl mb-2">🎙️</div>
                  <p className="text-sm text-[#d4c4a8]">1. Record Sample</p>
                  <p className="text-xs text-[#8b7355]">Read a short passage (10-30s)</p>
                </div>
                <div className="p-3">
                  <div className="text-2xl mb-2">🧠</div>
                  <p className="text-sm text-[#d4c4a8]">2. AI Training</p>
                  <p className="text-xs text-[#8b7355]">GPT-SoVITS trains your voice (~15-30 min)</p>
                </div>
                <div className="p-3">
                  <div className="text-2xl mb-2">📖</div>
                  <p className="text-sm text-[#d4c4a8]">3. Start Reading</p>
                  <p className="text-xs text-[#8b7355]">Use your voice anywhere</p>
                </div>
              </div>
            </div>

            {/* Start Button */}
            <div className="text-center">
              <button
                onClick={() => setStep("record")}
                className="px-8 py-3 rounded-lg bg-[#c9a227] text-[#1a120b] font-serif text-lg hover:bg-[#d4c4a8] transition-colors"
              >
                Start Recording
              </button>
              <p className="text-xs text-[#8b7355] mt-2">
                You won&apos;t be charged until you submit your recording
              </p>
            </div>
          </div>
        )}

        {/* Step: Record */}
        {step === "record" && (
          <VoiceRecorder
            onRecordingComplete={handleRecordingComplete}
            onCancel={() => setStep("info")}
          />
        )}

        {/* Step: Name */}
        {step === "name" && (
          <div className="p-6 bg-[#1a120b] border border-[#8b7355] rounded-lg space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-serif text-[#c9a227]">Name Your Voice</h3>
              <p className="text-sm text-[#8b7355] mt-1">
                Recording: {Math.round(recordingDuration)}s captured
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Voice Name *
                </label>
                <input
                  type="text"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  placeholder="My Reading Voice"
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={voiceDescription}
                  onChange={(e) => setVoiceDescription(e.target.value)}
                  placeholder="My voice for narrating books..."
                  rows={3}
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Payment Notice */}
            <div className="p-4 bg-[#c9a227]/10 border border-[#c9a227]/30 rounded">
              <p className="text-sm text-[#c9a227]">
                You will be redirected to secure payment ($49) after clicking submit.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setStep("record")}
                className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                Re-record
              </button>
              <button
                onClick={handleSubmit}
                disabled={!voiceName.trim() || isSubmitting}
                className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? "Processing..." : "Submit & Pay $49"}
              </button>
            </div>
          </div>
        )}

        {/* Step: Processing */}
        {step === "processing" && (
          <div className="p-6 bg-[#1a120b] border border-[#8b7355] rounded-lg space-y-6">
            <div className="text-center">
              <div className="text-4xl animate-pulse mb-4">🧠</div>
              <h3 className="text-xl font-serif text-[#c9a227]">Training Your Voice</h3>
              <p className="text-sm text-[#8b7355] mt-2">
                {trainingProgress?.message || "Starting training process..."}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#8b7355]">
                <span>Progress</span>
                <span>{trainingProgress?.progress || 0}%</span>
              </div>
              <div className="w-full bg-[#0d0907] rounded-full h-3">
                <div
                  className="h-3 rounded-full bg-gradient-to-r from-[#c9a227] to-[#d4c4a8] transition-all duration-500"
                  style={{ width: `${trainingProgress?.progress || 5}%` }}
                />
              </div>
            </div>

            {/* Status Info */}
            <div className="bg-[#0d0907] rounded p-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-[#c9a227] border-t-transparent rounded-full" />
                <span className="text-[#d4c4a8]">
                  Status: {trainingProgress?.status || "PENDING"}
                </span>
              </div>
              {trainingProgress?.name && (
                <p className="text-sm text-[#8b7355]">
                  Voice: {trainingProgress.name}
                </p>
              )}
            </div>

            {/* Training Logs (if available) */}
            {trainingProgress?.logs && trainingProgress.logs.length > 0 && (
              <div className="bg-[#0d0907] rounded p-3 max-h-32 overflow-y-auto">
                <p className="text-xs text-[#8b7355] mb-2">Training Logs:</p>
                <div className="text-xs font-mono text-[#6b5d4d] space-y-0.5">
                  {trainingProgress.logs.slice(-5).map((log, i) => (
                    <p key={i}>{log}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Time Estimate */}
            <div className="text-center text-sm text-[#8b7355] border-t border-[#8b7355]/30 pt-4">
              <p>
                Training typically takes <span className="text-[#c9a227]">15-30 minutes</span>.
              </p>
              <p className="mt-1">
                You can close this page - we&apos;ll notify you when it&apos;s ready.
              </p>
            </div>
          </div>
        )}

        {/* Step: Success */}
        {step === "success" && (
          <div className="p-6 bg-[#1a120b] border border-green-800 rounded-lg space-y-6">
            <div className="text-center">
              <div className="text-4xl mb-2">✅</div>
              <h3 className="text-xl font-serif text-green-400">Voice Training Complete!</h3>
              <p className="text-[#8b7355] mt-2">
                Your custom voice is ready to use.
              </p>
            </div>

            {/* Preview Audio if available */}
            {trainingProgress?.previewUrl && (
              <div className="bg-[#0d0907] p-4 rounded">
                <p className="text-sm text-[#8b7355] mb-2">Preview your voice:</p>
                <audio
                  src={trainingProgress.previewUrl}
                  controls
                  className="w-full"
                  style={{ colorScheme: "dark" }}
                />
              </div>
            )}

            {/* Voice Details */}
            {trainingProgress && (
              <div className="bg-[#0d0907] rounded p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#d4c4a8] font-serif">{trainingProgress.name}</p>
                    <p className="text-xs text-green-400">Ready to use</p>
                  </div>
                  {trainingProgress.modelUrl && (
                    <a
                      href={trainingProgress.modelUrl}
                      download
                      className="px-3 py-1 text-sm rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
                    >
                      Download Model
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  setStep("info");
                  setTrainingProgress(null);
                  setActiveTrainingId(null);
                }}
                className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                Train Another Voice
              </button>
              <Link
                href="/settings/voices"
                className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
              >
                View My Voices
              </Link>
            </div>
          </div>
        )}

        {/* Step: Error */}
        {step === "error" && (
          <div className="p-6 bg-[#1a120b] border border-red-800 rounded-lg text-center space-y-4">
            <div className="text-4xl">❌</div>
            <h3 className="text-xl font-serif text-red-400">Something Went Wrong</h3>
            <p className="text-[#8b7355]">{error || "Please try again."}</p>
            <button
              onClick={() => {
                setError(null);
                setStep("info");
              }}
              className="px-6 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VoiceTrainingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
          <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
        </div>
      }
    >
      <VoiceTrainingContent />
    </Suspense>
  );
}
