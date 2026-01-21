"use client";

/**
 * Voice Marketplace Page
 * Browse, preview, and purchase premium voices from actors
 *
 * Created: browneyes08 session - Jan 2026
 */

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { useLicense } from "@/lib/licensing/LicenseContext";
import { UpgradePrompt } from "@/components/upgrade/UpgradePrompt";

interface MarketplaceVoice {
  id: string;
  name: string;
  description: string | null;
  previewUrl: string;
  pricePerBook: number;
  language: string;
  gender: string;
  style: string | null;
  tags: string[];
  avgRating: number | null;
  totalPurchases: number;
  isFeatured: boolean;
  actor: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface VoiceReview {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

function MarketplaceContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isPro } = useLicense();

  const [voices, setVoices] = useState<MarketplaceVoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [gender, setGender] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Selected voice for detail view
  const [selectedVoice, setSelectedVoice] = useState<MarketplaceVoice | null>(null);
  const [voiceReviews, setVoiceReviews] = useState<VoiceReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Playing preview
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  // Purchase status from URL
  const purchaseStatus = searchParams.get("purchase");

  // Fetch voices
  const fetchVoices = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (language) params.set("language", language);
      if (gender) params.set("gender", gender);
      params.set("page", page.toString());
      params.set("limit", "12");

      const res = await fetch(`/api/marketplace/voices?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch voices");
      }

      setVoices(data.voices);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [search, language, gender, page]);

  useEffect(() => {
    fetchVoices();
  }, [fetchVoices]);

  // Fetch reviews for selected voice
  const fetchReviews = useCallback(async (voiceId: string) => {
    setLoadingReviews(true);
    try {
      const res = await fetch(`/api/marketplace/reviews?voiceId=${voiceId}`);
      const data = await res.json();
      if (res.ok) {
        setVoiceReviews(data.reviews);
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  // Play preview
  const playPreview = (voice: MarketplaceVoice) => {
    if (audio) {
      audio.pause();
    }

    if (playingId === voice.id) {
      setPlayingId(null);
      return;
    }

    const newAudio = new Audio(voice.previewUrl);
    newAudio.onended = () => setPlayingId(null);
    newAudio.play();
    setAudio(newAudio);
    setPlayingId(voice.id);
  };

  // Open detail modal
  const openDetail = (voice: MarketplaceVoice) => {
    setSelectedVoice(voice);
    fetchReviews(voice.id);
  };

  // Purchase voice
  const purchaseVoice = async (voiceId: string, bookId?: string) => {
    try {
      const res = await fetch("/api/marketplace/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voiceId, bookId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Purchase failed");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purchase failed");
    }
  };

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?redirect=/marketplace");
    }
  }, [status, router]);

  // Show loading state
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
        <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
      </div>
    );
  }

  // Render star rating
  const renderStars = (rating: number | null) => {
    const stars = [];
    const r = rating || 0;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= r ? "text-[#c9a227]" : "text-[#8b7355]"}>
          {i <= r ? "★" : "☆"}
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-[#2a1810] p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif text-[#c9a227]">Voice Marketplace</h1>
            <p className="text-[#8b7355] mt-1">
              Discover premium voices from professional voice actors
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/settings/voice-training"
              className="px-4 py-2 rounded font-serif text-[#c9a227] border border-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
            >
              Train Your Voice
            </Link>
            <Link
              href="/settings/voices"
              className="px-4 py-2 rounded font-serif text-[#8b7355] border border-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
            >
              My Voices
            </Link>
          </div>
        </div>

        {/* Purchase Status Messages */}
        {purchaseStatus === "success" && (
          <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-lg text-green-400">
            Purchase successful! The voice has been added to your library.
          </div>
        )}
        {purchaseStatus === "cancelled" && (
          <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-800 rounded-lg text-yellow-400">
            Purchase was cancelled.
          </div>
        )}

        {/* Pro Requirement Notice */}
        {!isPro && (
          <div className="mb-6">
            <UpgradePrompt
              feature="Voice Marketplace"
              variant="banner"
              title="Voice Marketplace is a Pro Feature"
              description="Upgrade to Pro to purchase premium voices from professional actors."
              ctaText="Upgrade Now"
            />
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 p-4 bg-[#1a120b] border border-[#8b7355] rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">Search</label>
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search voices..."
                className="w-full px-3 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] placeholder-[#8b7355] focus:border-[#c9a227] focus:outline-none"
              />
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
              >
                <option value="">All Languages</option>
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

            {/* Gender */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">Voice Type</label>
              <select
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
              >
                <option value="">All Types</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="NEUTRAL">Neutral</option>
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm text-[#8b7355] mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 rounded bg-[#0d0907] border border-[#8b7355] text-[#d4c4a8] focus:border-[#c9a227] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="rating">Highest Rated</option>
                <option value="popular">Most Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-[#c9a227] border-t-transparent rounded-full" />
          </div>
        )}

        {/* Voice Grid */}
        {!loading && voices.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[#8b7355] text-lg">No voices found</p>
            <p className="text-sm text-[#8b7355] mt-2">
              Try adjusting your filters or check back later
            </p>
          </div>
        )}

        {!loading && voices.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {voices.map((voice) => (
              <div
                key={voice.id}
                className={`bg-[#1a120b] border rounded-lg overflow-hidden hover:border-[#c9a227] transition-colors ${
                  voice.isFeatured ? "border-[#c9a227]" : "border-[#8b7355]"
                }`}
              >
                {/* Featured Badge */}
                {voice.isFeatured && (
                  <div className="bg-[#c9a227] text-[#1a120b] text-xs font-bold px-2 py-1 text-center">
                    FEATURED
                  </div>
                )}

                <div className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {voice.actor.image ? (
                        <img
                          src={voice.actor.image}
                          alt={voice.actor.name || "Actor"}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#8b7355] flex items-center justify-center text-[#1a120b] font-bold">
                          {(voice.actor.name || "A")[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h3 className="font-serif text-[#d4c4a8]">{voice.name}</h3>
                        <p className="text-xs text-[#8b7355]">
                          by {voice.actor.name || "Anonymous"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#c9a227]">
                        ${voice.pricePerBook.toFixed(2)}
                      </p>
                      <p className="text-xs text-[#8b7355]">per book</p>
                    </div>
                  </div>

                  {/* Description */}
                  {voice.description && (
                    <p className="text-sm text-[#8b7355] mb-3 line-clamp-2">
                      {voice.description}
                    </p>
                  )}

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    <span className="px-2 py-0.5 text-xs rounded bg-[#0d0907] text-[#8b7355]">
                      {voice.language.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 text-xs rounded bg-[#0d0907] text-[#8b7355]">
                      {voice.gender}
                    </span>
                    {voice.style && (
                      <span className="px-2 py-0.5 text-xs rounded bg-[#0d0907] text-[#8b7355]">
                        {voice.style}
                      </span>
                    )}
                  </div>

                  {/* Rating & Purchases */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {renderStars(voice.avgRating)}
                      {voice.avgRating && (
                        <span className="text-xs text-[#8b7355] ml-1">
                          ({voice.avgRating.toFixed(1)})
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#8b7355]">
                      {voice.totalPurchases} purchases
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => playPreview(voice)}
                      className="flex-1 px-3 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] transition-colors text-sm"
                    >
                      {playingId === voice.id ? "⏹ Stop" : "▶ Preview"}
                    </button>
                    <button
                      onClick={() => openDetail(voice)}
                      className="flex-1 px-3 py-2 rounded bg-[#c9a227] text-[#1a120b] hover:bg-[#d4c4a8] transition-colors text-sm font-serif"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-[#8b7355]">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] hover:border-[#c9a227] hover:text-[#c9a227] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Detail Modal */}
        {selectedVoice && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1a120b] border border-[#8b7355] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                {/* Modal Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    {selectedVoice.actor.image ? (
                      <img
                        src={selectedVoice.actor.image}
                        alt={selectedVoice.actor.name || "Actor"}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[#8b7355] flex items-center justify-center text-[#1a120b] font-bold text-2xl">
                        {(selectedVoice.actor.name || "A")[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h2 className="text-2xl font-serif text-[#c9a227]">
                        {selectedVoice.name}
                      </h2>
                      <p className="text-[#8b7355]">
                        by {selectedVoice.actor.name || "Anonymous"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(selectedVoice.avgRating)}
                        <span className="text-sm text-[#8b7355]">
                          ({selectedVoice.totalPurchases} purchases)
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedVoice(null)}
                    className="text-[#8b7355] hover:text-[#c9a227] text-2xl"
                  >
                    ×
                  </button>
                </div>

                {/* Description */}
                {selectedVoice.description && (
                  <p className="text-[#d4c4a8] mb-6">{selectedVoice.description}</p>
                )}

                {/* Voice Details */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-3 bg-[#0d0907] rounded">
                    <p className="text-xs text-[#8b7355]">Language</p>
                    <p className="text-[#d4c4a8]">{selectedVoice.language.toUpperCase()}</p>
                  </div>
                  <div className="p-3 bg-[#0d0907] rounded">
                    <p className="text-xs text-[#8b7355]">Voice Type</p>
                    <p className="text-[#d4c4a8]">{selectedVoice.gender}</p>
                  </div>
                  <div className="p-3 bg-[#0d0907] rounded">
                    <p className="text-xs text-[#8b7355]">Style</p>
                    <p className="text-[#d4c4a8]">{selectedVoice.style || "Neutral"}</p>
                  </div>
                </div>

                {/* Tags */}
                {selectedVoice.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {selectedVoice.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full bg-[#0d0907] text-[#8b7355] text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Preview Button */}
                <button
                  onClick={() => playPreview(selectedVoice)}
                  className="w-full mb-6 px-4 py-3 rounded border border-[#c9a227] text-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
                >
                  {playingId === selectedVoice.id ? "⏹ Stop Preview" : "▶ Play Preview"}
                </button>

                {/* Purchase Section */}
                <div className="p-4 bg-[#0d0907] rounded-lg mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-3xl font-bold text-[#c9a227]">
                        ${selectedVoice.pricePerBook.toFixed(2)}
                      </p>
                      <p className="text-sm text-[#8b7355]">per book</p>
                    </div>
                    <button
                      onClick={() => purchaseVoice(selectedVoice.id)}
                      disabled={!isPro}
                      className="px-6 py-3 rounded bg-[#c9a227] text-[#1a120b] font-serif hover:bg-[#d4c4a8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isPro ? "Purchase Voice" : "Pro Required"}
                    </button>
                  </div>
                  <p className="text-xs text-[#8b7355]">
                    This voice will be available for one book after purchase. Voice actor
                    receives 70% of the purchase price.
                  </p>
                </div>

                {/* Reviews Section */}
                <div>
                  <h3 className="font-serif text-[#c9a227] mb-4">Reviews</h3>
                  {loadingReviews && (
                    <div className="text-center py-4">
                      <div className="animate-spin w-6 h-6 border-2 border-[#c9a227] border-t-transparent rounded-full mx-auto" />
                    </div>
                  )}
                  {!loadingReviews && voiceReviews.length === 0 && (
                    <p className="text-[#8b7355] text-center py-4">No reviews yet</p>
                  )}
                  {!loadingReviews && voiceReviews.length > 0 && (
                    <div className="space-y-4">
                      {voiceReviews.map((review) => (
                        <div
                          key={review.id}
                          className="p-4 bg-[#0d0907] rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {review.user.image ? (
                                <img
                                  src={review.user.image}
                                  alt={review.user.name || "User"}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-[#8b7355] flex items-center justify-center text-[#1a120b] text-sm font-bold">
                                  {(review.user.name || "U")[0].toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="text-[#d4c4a8] text-sm">
                                  {review.user.name || "Anonymous"}
                                </p>
                                {review.isVerifiedPurchase && (
                                  <span className="text-xs text-green-400">
                                    Verified Purchase
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              {renderStars(review.rating)}
                            </div>
                          </div>
                          {review.title && (
                            <p className="font-serif text-[#d4c4a8] mb-1">
                              {review.title}
                            </p>
                          )}
                          {review.content && (
                            <p className="text-sm text-[#8b7355]">{review.content}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-12 text-center text-sm text-[#8b7355]">
          <p>
            Want to sell your voice?{" "}
            <Link
              href="/marketplace/register"
              className="text-[#c9a227] hover:underline"
            >
              Become a voice actor
            </Link>
          </p>
          <p className="mt-1">Voice actors earn 70% of every purchase</p>
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
          <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
