"use client";

/**
 * Bible Downloads Page
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Updated: browneyes13 session - Theme integration
 */

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  downloadTranslation,
  isTranslationDownloaded,
  deleteTranslation,
  getDownloadedTranslations,
  type StoredTranslation,
} from "@/lib/bible/indexeddb";
import { useLicense } from "@/lib/licensing/LicenseContext";
import { LicenseStatus, UpgradePrompt } from "@/components/licensing/LicenseStatus";
import { FREE_FEATURES } from "@/lib/licensing";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

interface Translation {
  id: string;
  code: string;
  name: string;
  language: string;
  languageCode: string;
  description: string | null;
  copyright: string | null;
  isPublicDomain: boolean;
  fileSize: number;
  verseCount: number | null;
  bookCount: number;
  hasRedLetter: boolean;
  sampleVerses: Record<string, string> | null;
}

interface CatalogResponse {
  translations: Translation[];
  languages: string[];
  total: number;
}

export default function BibleDownloadsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isPro, isBibleAvailable } = useLicense();
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAvailableForTier = (code: string): boolean => {
    if (isPro) return true;
    return FREE_FEATURES.bibleCodes.includes(code.toUpperCase());
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [downloadedCodes, setDownloadedCodes] = useState<Set<string>>(new Set());
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [previewTranslation, setPreviewTranslation] = useState<Translation | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchCatalog() {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set("search", searchQuery);
        if (selectedLanguage) params.set("language", selectedLanguage);

        const res = await fetch(`/api/bible/catalog?${params}`);
        if (!res.ok) throw new Error("Failed to fetch catalog");

        const data = await res.json();
        setCatalog(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load catalog");
      } finally {
        setLoading(false);
      }
    }

    fetchCatalog();
  }, [searchQuery, selectedLanguage]);

  useEffect(() => {
    async function checkDownloaded() {
      const downloaded = await getDownloadedTranslations();
      setDownloadedCodes(new Set(downloaded.map((d) => d.code)));
    }
    checkDownloaded();
  }, []);

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  async function handleDownload(translation: Translation) {
    if (downloadingCode) return;

    setDownloadingCode(translation.code);
    setDownloadProgress(0);

    try {
      const res = await fetch(`/api/bible/download/${translation.code}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get download URL");
      }

      const { downloadUrl } = await res.json();

      await downloadTranslation(downloadUrl, (progress) => {
        setDownloadProgress(progress);
      });

      setDownloadedCodes((prev) => new Set([...prev, translation.code]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloadingCode(null);
      setDownloadProgress(0);
    }
  }

  async function handleDelete(code: string) {
    if (!confirm(`Delete ${code} from your device? You can re-download it later.`)) {
      return;
    }

    try {
      await deleteTranslation(code);
      setDownloadedCodes((prev) => {
        const next = new Set(prev);
        next.delete(code);
        return next;
      });

      await fetch("/api/bible/user-downloads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  }

  if (status === "loading" || loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: `url('/images/backgrounds/${theme.background}') center/cover`,
          fontFamily: bodyFont.family,
        }}
      >
        <div style={{ color: theme.colors.accent, fontFamily: headingFont.family }} className="text-xl">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/prev.png" alt="Back" width={24} height={24} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Bible Translations
        </h1>

        <Link
          href="/bible"
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20`, color: theme.colors.accent }}
        >
          <Image src="/images/icons/bible.png" alt="Reader" width={24} height={24} />
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 pb-6">
        {/* Subtitle */}
        <p className="text-center mb-4 opacity-70" style={{ color: theme.colors.text }}>
          Download translations to read offline
          {!isPro && ` (${FREE_FEATURES.bibleCodes.length} free, upgrade for 4000+)`}
        </p>

        {/* Error message */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg mb-4">
            {error}
            <button onClick={() => setError(null)} className="ml-4 underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg"
            style={{
              background: `${theme.colors.primary}80`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          />
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-4 py-2 rounded-lg"
            style={{
              background: `${theme.colors.primary}80`,
              border: `1px solid ${theme.colors.accent}30`,
              color: theme.colors.text,
            }}
          >
            <option value="">All Languages</option>
            {catalog?.languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        {/* Downloaded section */}
        {downloadedCodes.size > 0 && (
          <div className="mb-6">
            <h2 className="text-lg mb-3" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
              Downloaded ({downloadedCodes.size})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {catalog?.translations
                .filter((t) => downloadedCodes.has(t.code))
                .map((translation) => (
                  <div
                    key={translation.id}
                    className="p-4 rounded-xl"
                    style={{
                      background: `linear-gradient(145deg, ${theme.colors.accent}20, ${theme.colors.primary}cc)`,
                      border: `2px solid ${theme.colors.accent}`,
                    }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
                          {translation.name}
                        </h3>
                        <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                          {translation.code}
                        </p>
                      </div>
                      <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded">
                        Downloaded
                      </span>
                    </div>
                    <p className="text-sm opacity-70 mb-3" style={{ color: theme.colors.text }}>
                      {translation.language}
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href={`/bible?translation=${translation.code}`}
                        className="flex-1 text-center px-3 py-2 rounded-lg"
                        style={{
                          background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                          color: theme.colors.primary,
                        }}
                      >
                        Read
                      </Link>
                      <button
                        onClick={() => handleDelete(translation.code)}
                        className="px-3 py-2 rounded-lg border border-red-500 text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Available translations */}
        <h2 className="text-lg mb-3" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Available ({catalog?.total || 0})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {catalog?.translations
            .filter((t) => !downloadedCodes.has(t.code))
            .map((translation) => (
              <div
                key={translation.id}
                className="p-4 rounded-xl"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 style={{ color: theme.colors.text }}>{translation.name}</h3>
                    <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                      {translation.code}
                    </p>
                  </div>
                  {isAvailableForTier(translation.code) ? (
                    <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded">
                      FREE
                    </span>
                  ) : (
                    <span
                      className="text-xs px-2 py-1 rounded"
                      style={{ background: `${theme.colors.accent}20`, color: theme.colors.accent }}
                    >
                      PRO
                    </span>
                  )}
                </div>
                <p className="text-sm opacity-70 mb-1" style={{ color: theme.colors.text }}>
                  {translation.language}
                </p>
                <p className="text-xs opacity-50 mb-3" style={{ color: theme.colors.text }}>
                  {formatSize(translation.fileSize)} • {translation.bookCount} books
                </p>

                {/* Download progress */}
                {downloadingCode === translation.code && (
                  <div className="mb-3">
                    <div className="w-full rounded-full h-2" style={{ background: `${theme.colors.primary}80` }}>
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${downloadProgress}%`,
                          background: `linear-gradient(90deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                        }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: theme.colors.accent }}>
                      {downloadProgress}%
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewTranslation(translation)}
                    className="flex-1 px-3 py-2 rounded-lg"
                    style={{
                      border: `1px solid ${theme.colors.accent}30`,
                      color: theme.colors.text,
                    }}
                  >
                    Preview
                  </button>
                  {isAvailableForTier(translation.code) ? (
                    <button
                      onClick={() => handleDownload(translation)}
                      disabled={downloadingCode !== null}
                      className="flex-1 px-3 py-2 rounded-lg disabled:opacity-50"
                      style={{
                        background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                        color: theme.colors.primary,
                      }}
                    >
                      {downloadingCode === translation.code ? "Downloading..." : "Download"}
                    </button>
                  ) : (
                    <Link
                      href="/pricing"
                      className="flex-1 px-3 py-2 rounded-lg text-center"
                      style={{
                        background: `${theme.colors.accent}20`,
                        color: theme.colors.accent,
                      }}
                    >
                      Upgrade
                    </Link>
                  )}
                </div>
              </div>
            ))}
        </div>

        {catalog?.translations.length === 0 && (
          <div className="text-center py-12">
            <p className="opacity-70" style={{ color: theme.colors.text }}>
              No translations found
            </p>
          </div>
        )}
      </main>

      {/* Preview Modal */}
      {previewTranslation && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div
            className="max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-xl p-6"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}, ${theme.colors.primary})`,
              border: `2px solid ${theme.colors.accent}`,
            }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
                  {previewTranslation.name}
                </h2>
                <p className="opacity-70" style={{ color: theme.colors.text }}>
                  {previewTranslation.code} • {previewTranslation.language}
                </p>
              </div>
              <button
                onClick={() => setPreviewTranslation(null)}
                className="text-2xl opacity-70 hover:opacity-100"
                style={{ color: theme.colors.text }}
              >
                ×
              </button>
            </div>

            {previewTranslation.description && (
              <p className="mb-4" style={{ color: theme.colors.text }}>
                {previewTranslation.description}
              </p>
            )}

            <div className="mb-4">
              <h3 className="text-lg mb-2" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
                Sample Verses
              </h3>
              {previewTranslation.sampleVerses ? (
                <div className="space-y-3">
                  {Object.entries(previewTranslation.sampleVerses).map(([ref, text]) => (
                    <div
                      key={ref}
                      className="pl-3"
                      style={{ borderLeft: `2px solid ${theme.colors.accent}` }}
                    >
                      <p className="italic" style={{ color: theme.colors.text }}>
                        "{text}"
                      </p>
                      <p className="text-sm mt-1 opacity-70" style={{ color: theme.colors.text }}>
                        — {ref}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="opacity-70" style={{ color: theme.colors.text }}>
                  No preview available
                </p>
              )}
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => {
                  handleDownload(previewTranslation);
                  setPreviewTranslation(null);
                }}
                className="flex-1 px-4 py-3 rounded-lg"
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                  color: theme.colors.primary,
                }}
              >
                Download ({formatSize(previewTranslation.fileSize)})
              </button>
              <button
                onClick={() => setPreviewTranslation(null)}
                className="px-4 py-3 rounded-lg"
                style={{
                  border: `1px solid ${theme.colors.accent}30`,
                  color: theme.colors.text,
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
