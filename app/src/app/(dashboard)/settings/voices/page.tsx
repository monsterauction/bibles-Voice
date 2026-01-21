"use client";

/**
 * Voice Settings Page
 * Allows users to manage TTS voice preferences and downloads
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LicenseStatus } from "@/components/licensing/LicenseStatus";
import { useLicense } from "@/lib/licensing/LicenseContext";

// Dynamic import with no SSR for the TTS component (uses WASM)
const VoiceSelector = dynamic(
  () => import("@/components/tts/VoiceSelector").then(mod => mod.VoiceSelector),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-center text-[#8b7355]">
        <div className="animate-pulse">Loading voice selector...</div>
      </div>
    ),
  }
);

export default function VoiceSettingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const { isPro } = useLicense();

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?redirect=/settings/voices");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
        <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#2a1810] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif text-[#c9a227]">Voice Settings</h1>
            <p className="text-[#8b7355] mt-1">
              Manage your text-to-speech voice preferences
            </p>
          </div>
          <div className="flex items-center gap-4">
            <LicenseStatus />
            <Link
              href="/bible"
              className="px-4 py-2 rounded font-serif text-[#c9a227] border border-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
            >
              Open Reader
            </Link>
          </div>
        </div>

        {/* Tier Info */}
        <div className="mb-8 p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-[#d4c4a8]">Your Voice Access</h2>
              <p className="text-sm text-[#8b7355] mt-1">
                {isPro
                  ? "You have access to all 50+ premium voices"
                  : "Free tier includes 2 voices. Upgrade for 50+ voices."}
              </p>
            </div>
            {!isPro && (
              <Link
                href="/pricing"
                className="px-4 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
              >
                Upgrade to PRO
              </Link>
            )}
          </div>
        </div>

        {/* Feature Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
            <div className="text-2xl mb-2">🔊</div>
            <h3 className="font-serif text-[#c9a227]">Offline TTS</h3>
            <p className="text-sm text-[#8b7355]">
              All voices work completely offline once downloaded
            </p>
          </div>
          <div className="p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
            <div className="text-2xl mb-2">🌍</div>
            <h3 className="font-serif text-[#c9a227]">Multiple Languages</h3>
            <p className="text-sm text-[#8b7355]">
              English, German, Spanish, French, and more
            </p>
          </div>
          <div className="p-4 rounded-lg border border-[#8b7355] bg-[#1a120b]">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-serif text-[#c9a227]">High Quality</h3>
            <p className="text-sm text-[#8b7355]">
              Neural network voices with natural prosody
            </p>
          </div>
        </div>

        {/* Voice Selector */}
        <div className="bg-[#1a120b] border border-[#8b7355] rounded-lg p-6">
          <h2 className="text-xl font-serif text-[#c9a227] mb-4">Available Voices</h2>
          <VoiceSelector showDownloadStatus={true} />
        </div>

        {/* Help Section */}
        <div className="mt-8 text-center text-sm text-[#8b7355]">
          <p>
            Voice models are powered by{" "}
            <a
              href="https://github.com/rhasspy/piper"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c9a227] hover:underline"
            >
              Piper TTS
            </a>{" "}
            (MIT License)
          </p>
          <p className="mt-1">
            Each voice is approximately 25-50MB and stored locally for offline use
          </p>
        </div>
      </div>
    </div>
  );
}
