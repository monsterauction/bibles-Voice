"use client";

/**
 * Voice Actor Registration Page
 * Allows users to register their voice for the marketplace
 *
 * Created: browneyes08 session - Jan 2026
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLicense } from "@/lib/licensing/LicenseContext";

interface RegisteredVoice {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isApproved: boolean;
  avgRating: number | null;
  totalPurchases: number;
  pricePerBook: number;
  totalEarnings: number;
  _count: {
    purchases: number;
    reviews: number;
  };
}

export default function VoiceActorRegisterPage() {
  const { status } = useSession();
  const router = useRouter();
  const { isPro } = useLicense();

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("en");
  const [gender, setGender] = useState("NEUTRAL");
  const [style, setStyle] = useState("");
  const [tags, setTags] = useState("");
  const [pricePerBook, setPricePerBook] = useState("1.00");
  const [voiceModelFile, setVoiceModelFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Existing voices
  const [existingVoices, setExistingVoices] = useState<RegisteredVoice[]>([]);
  const [loadingVoices, setLoadingVoices] = useState(true);

  // File inputs refs
  const voiceModelInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);

  // Fetch existing voices
  useEffect(() => {
    async function fetchVoices() {
      try {
        const res = await fetch("/api/marketplace/register");
        if (res.ok) {
          const data = await res.json();
          setExistingVoices(data.voices || []);
        }
      } catch (err) {
        console.error("Failed to fetch voices:", err);
      } finally {
        setLoadingVoices(false);
      }
    }
    if (status === "authenticated") {
      fetchVoices();
    }
  }, [status]);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?redirect=/marketplace/register");
    }
  }, [status, router]);

  // Handle form submission
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setIsSubmitting(true);

      try {
        if (!voiceModelFile) {
          throw new Error("Voice model file is required");
        }
        if (!previewFile) {
          throw new Error("Preview audio file is required");
        }
        if (!name.trim()) {
          throw new Error("Voice name is required");
        }

        const formData = new FormData();
        formData.append("voiceModel", voiceModelFile);
        formData.append("preview", previewFile);
        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("language", language);
        formData.append("gender", gender);
        formData.append("style", style.trim());
        formData.append("tags", tags.trim());
        formData.append("pricePerBook", pricePerBook);

        const res = await fetch("/api/marketplace/register", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Registration failed");
        }

        setSuccess(true);
        // Reset form
        setName("");
        setDescription("");
        setStyle("");
        setTags("");
        setPricePerBook("1.00");
        setVoiceModelFile(null);
        setPreviewFile(null);
        if (voiceModelInputRef.current) voiceModelInputRef.current.value = "";
        if (previewInputRef.current) previewInputRef.current.value = "";

        // Refresh voices list
        const refreshRes = await fetch("/api/marketplace/register");
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          setExistingVoices(refreshData.voices || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsSubmitting(false);
      }
    },
    [voiceModelFile, previewFile, name, description, language, gender, style, tags, pricePerBook]
  );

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
            <h1 className="text-3xl font-serif text-[#c9a227]">Become a Voice Actor</h1>
            <p className="text-[#8b7355] mt-1">
              Register your voice and earn money when users purchase it
            </p>
          </div>
          <Link
            href="/marketplace"
            className="px-4 py-2 rounded font-serif text-[#c9a227] border border-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
          >
            Back to Marketplace
          </Link>
        </div>

        {/* Pro Requirement */}
        {!isPro && (
          <div className="mb-8 p-4 bg-[#1a120b] border border-[#c9a227] rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#c9a227] font-serif">Pro Subscription Required</p>
                <p className="text-sm text-[#8b7355] mt-1">
                  Upgrade to Pro to register your voice in the marketplace
                </p>
              </div>
              <Link
                href="/pricing"
                className="px-4 py-2 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] transition-colors"
              >
                Upgrade Now
              </Link>
            </div>
          </div>
        )}

        {/* Earnings Info */}
        <div className="mb-8 p-4 bg-gradient-to-br from-[#c9a227]/20 to-[#1a120b] border border-[#c9a227] rounded-lg">
          <h2 className="text-xl font-serif text-[#c9a227] mb-4">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3">
              <div className="text-3xl mb-2">🎙️</div>
              <p className="text-[#d4c4a8] font-serif">Upload Your Voice</p>
              <p className="text-xs text-[#8b7355]">
                Provide a voice model and preview sample
              </p>
            </div>
            <div className="text-center p-3">
              <div className="text-3xl mb-2">✅</div>
              <p className="text-[#d4c4a8] font-serif">Get Approved</p>
              <p className="text-xs text-[#8b7355]">
                We review your submission for quality
              </p>
            </div>
            <div className="text-center p-3">
              <div className="text-3xl mb-2">💰</div>
              <p className="text-[#d4c4a8] font-serif">Earn 70%</p>
              <p className="text-xs text-[#8b7355]">
                Receive 70% of every purchase
              </p>
            </div>
          </div>
        </div>

        {/* Existing Voices */}
        {existingVoices.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-serif text-[#c9a227] mb-4">Your Registered Voices</h2>
            <div className="space-y-3">
              {existingVoices.map((voice) => (
                <div
                  key={voice.id}
                  className="p-4 bg-[#1a120b] border border-[#8b7355] rounded-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-[#d4c4a8]">{voice.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`px-2 py-0.5 text-xs rounded ${
                            voice.isApproved
                              ? "bg-green-900/30 text-green-400"
                              : "bg-yellow-900/30 text-yellow-400"
                          }`}
                        >
                          {voice.isApproved ? "Approved" : "Pending Review"}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-xs rounded ${
                            voice.isActive
                              ? "bg-blue-900/30 text-blue-400"
                              : "bg-gray-900/30 text-gray-400"
                          }`}
                        >
                          {voice.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#c9a227] font-bold">
                        ${voice.totalEarnings?.toFixed(2) || "0.00"}
                      </p>
                      <p className="text-xs text-[#8b7355]">
                        {voice._count?.purchases || 0} purchases
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-[#8b7355]">
                    <span>Price: ${voice.pricePerBook.toFixed(2)}/book</span>
                    <span>Rating: {voice.avgRating?.toFixed(1) || "N/A"}</span>
                    <span>{voice._count?.reviews || 0} reviews</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-lg text-green-400">
            Voice submitted successfully! It will appear in the marketplace once approved.
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <div className="bg-[#1a120b] border border-[#8b7355] rounded-lg p-6">
          <h2 className="text-xl font-serif text-[#c9a227] mb-6">Register a New Voice</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Voice Name */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">
                Voice Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Warm Storyteller"
                required
                className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] placeholder-[#8b7355] focus:border-[#c9a227] focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your voice style and what it's best suited for..."
                rows={3}
                className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] placeholder-[#8b7355] focus:border-[#c9a227] focus:outline-none resize-none"
              />
            </div>

            {/* Language & Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Language *
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="it">Italian</option>
                  <option value="pt">Portuguese</option>
                  <option value="ja">Japanese</option>
                  <option value="ko">Korean</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Voice Type *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="NEUTRAL">Neutral</option>
                </select>
              </div>
            </div>

            {/* Style & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Style
                </label>
                <input
                  type="text"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  placeholder="e.g., Warm, Dramatic, Calm"
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] placeholder-[#8b7355] focus:border-[#c9a227] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-[#8b7355] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g., audiobook, bible, fiction"
                  className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] placeholder-[#8b7355] focus:border-[#c9a227] focus:outline-none"
                />
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">
                Price Per Book ($) *
              </label>
              <input
                type="number"
                value={pricePerBook}
                onChange={(e) => setPricePerBook(e.target.value)}
                min="0.50"
                step="0.01"
                required
                className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
              />
              <p className="text-xs text-[#8b7355] mt-1">
                Minimum $0.50. You earn 70% (${(parseFloat(pricePerBook || "0") * 0.7).toFixed(2)}) per purchase.
              </p>
            </div>

            {/* Voice Model File */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">
                Voice Model File *
              </label>
              <input
                type="file"
                ref={voiceModelInputRef}
                onChange={(e) => setVoiceModelFile(e.target.files?.[0] || null)}
                accept=".onnx,.bin,.pt,.pth"
                required
                className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#c9a227] file:text-[#1a120b] file:font-serif file:cursor-pointer"
              />
              <p className="text-xs text-[#8b7355] mt-1">
                Supported formats: ONNX, BIN, PT, PTH
              </p>
            </div>

            {/* Preview File */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">
                Preview Audio *
              </label>
              <input
                type="file"
                ref={previewInputRef}
                onChange={(e) => setPreviewFile(e.target.files?.[0] || null)}
                accept="audio/*"
                required
                className="w-full px-4 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#c9a227] file:text-[#1a120b] file:font-serif file:cursor-pointer"
              />
              <p className="text-xs text-[#8b7355] mt-1">
                A 10-30 second sample of your voice. MP3, WAV, or similar.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-4">
              <Link
                href="/marketplace"
                className="px-6 py-3 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting || !isPro}
                className="px-6 py-3 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? "Submitting..." : "Submit Voice"}
              </button>
            </div>
          </form>
        </div>

        {/* Terms */}
        <div className="mt-6 text-center text-xs text-[#8b7355]">
          <p>
            By submitting a voice, you agree to our{" "}
            <a href="#" className="text-[#c9a227] hover:underline">
              Voice Actor Terms
            </a>{" "}
            and confirm you have the rights to the voice recording.
          </p>
        </div>
      </div>
    </div>
  );
}
