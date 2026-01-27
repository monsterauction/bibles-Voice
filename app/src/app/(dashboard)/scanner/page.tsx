"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLicense } from "@/lib/licensing/LicenseContext";
import { useOCR } from "@/lib/ocr/useOCR";
import { SUPPORTED_LANGUAGES } from "@/lib/ocr";
import { useCamera } from "@/lib/camera/useCamera";
import { UpgradePrompt } from "@/components/upgrade/UpgradePrompt";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

interface ScannedPage {
  id: string;
  imageUrl: string;
  text: string;
  confidence: number;
}

export default function ScannerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isPro, loading: licenseLoading } = useLicense();
  const [ocrState, ocrActions] = useOCR();
  const [cameraState, cameraActions] = useCamera();
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [scannedPages, setScannedPages] = useState<ScannedPage[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState("eng");
  const [bookTitle, setBookTitle] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      ocrActions.cleanup();
    };
  }, [ocrActions]);

  // Handle file selection (from gallery)
  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        alert(`${file.name} is not an image file`);
        continue;
      }

      // Create preview URL
      const imageUrl = URL.createObjectURL(file);
      setPreviewImage(imageUrl);

      // Process with OCR
      const result = await ocrActions.processImage(file, { language: selectedLanguage });

      if (result) {
        const newPage: ScannedPage = {
          id: crypto.randomUUID(),
          imageUrl,
          text: result.paragraphs.join("\n\n"),
          confidence: result.confidence,
        };
        setScannedPages((prev) => [...prev, newPage]);
      }

      setPreviewImage(null);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [ocrActions, selectedLanguage]);

  // Handle camera capture (file input fallback)
  const handleCameraCapture = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setPreviewImage(imageUrl);

    const result = await ocrActions.processImage(file, { language: selectedLanguage });

    if (result) {
      const newPage: ScannedPage = {
        id: crypto.randomUUID(),
        imageUrl,
        text: result.paragraphs.join("\n\n"),
        confidence: result.confidence,
      };
      setScannedPages((prev) => [...prev, newPage]);
    }

    setPreviewImage(null);

    // Reset input
    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
  }, [ocrActions, selectedLanguage]);

  // Handle native camera capture (Capacitor)
  const handleNativeCameraCapture = useCallback(async (source: 'camera' | 'gallery') => {
    const image = await cameraActions.capture({ source, quality: 90 });
    if (!image || !image.webPath) return;

    setPreviewImage(image.webPath);

    // Convert to file for OCR
    const file = cameraActions.toFile(image, `scan_${Date.now()}.${image.format}`);
    if (!file) {
      setPreviewImage(null);
      return;
    }

    const result = await ocrActions.processImage(file, { language: selectedLanguage });

    if (result) {
      const newPage: ScannedPage = {
        id: crypto.randomUUID(),
        imageUrl: image.webPath,
        text: result.paragraphs.join("\n\n"),
        confidence: result.confidence,
      };
      setScannedPages((prev) => [...prev, newPage]);
    }

    setPreviewImage(null);
  }, [cameraActions, ocrActions, selectedLanguage]);

  // Delete a scanned page
  const deletePage = useCallback((id: string) => {
    setScannedPages((prev) => {
      const page = prev.find((p) => p.id === id);
      if (page) {
        URL.revokeObjectURL(page.imageUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  }, []);

  // Reorder pages
  const movePage = useCallback((id: string, direction: "up" | "down") => {
    setScannedPages((prev) => {
      const index = prev.findIndex((p) => p.id === id);
      if (index === -1) return prev;

      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newPages = [...prev];
      [newPages[index], newPages[newIndex]] = [newPages[newIndex], newPages[index]];
      return newPages;
    });
  }, []);

  // Save as book to library
  const saveToLibrary = useCallback(() => {
    if (!bookTitle.trim()) {
      alert("Please enter a title for your book");
      return;
    }

    if (scannedPages.length === 0) {
      alert("No pages to save");
      return;
    }

    // Combine all text
    const combinedText = scannedPages
      .map((page, index) => `\n\n--- Page ${index + 1} ---\n\n${page.text}`)
      .join("");

    const wordsPerPage = 300;
    const words = combinedText.split(/\s+/).length;
    const totalPages = Math.ceil(words / wordsPerPage) || 1;

    // Create book object
    const newBook = {
      id: crypto.randomUUID(),
      title: bookTitle.trim(),
      content: combinedText.trim(),
      addedAt: new Date(),
      currentPage: 1,
      totalPages,
    };

    // Save to localStorage
    const existingBooks = JSON.parse(localStorage.getItem("myspokenpages_books") || "[]");
    localStorage.setItem("myspokenpages_books", JSON.stringify([...existingBooks, newBook]));

    // Cleanup image URLs
    scannedPages.forEach((page) => URL.revokeObjectURL(page.imageUrl));

    // Reset state
    setScannedPages([]);
    setBookTitle("");
    setShowSaveModal(false);

    // Navigate to library
    router.push("/library");
  }, [bookTitle, scannedPages, router]);

  // Loading state
  if (status === "loading" || licenseLoading) {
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

  // Pro-only feature check
  if (!isPro) {
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{
          background: `url('/images/backgrounds/${theme.background}') center/cover`,
          fontFamily: bodyFont.family,
        }}
      >
        {/* Header with back button */}
        <header
          className="flex items-center justify-between px-4 py-3 flex-shrink-0"
          style={{
            background: 'transparent',
            borderBottom: `1px solid ${theme.colors.accent}20`,
          }}
        >
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg"
            style={{ background: `${theme.colors.accent}20` }}
          >
            <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
          </button>
          <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Book Scanner
          </h1>
          <div style={{ width: 40 }} />
        </header>

        {/* Upgrade Prompt centered in remaining space */}
        <div className="flex-1 flex items-center justify-center p-4">
          <UpgradePrompt
            feature="OCR Scanner"
            variant="modal"
            title="OCR Scanner is a Pro Feature"
            description="Scan physical books and convert them to text with our powerful OCR engine. Upgrade to BiblesVoice Pro for full access."
          />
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
          background: 'transparent',
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Book Scanner
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 pb-6">

        {/* Controls Card */}
        <div
          className="rounded-xl p-4 mb-4"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          {/* Language selector */}
          <div className="mb-4">
            <label className="block text-sm mb-2" style={{ color: theme.colors.text }}>
              Text Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                background: `${theme.colors.primary}80`,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.accent}30`,
              }}
              disabled={ocrState.isProcessing}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {/* Upload button */}
            <label
              className={`cursor-pointer p-3 rounded-xl flex flex-col items-center gap-2 ${
                ocrState.isProcessing ? "opacity-50 cursor-not-allowed" : ""
              }`}
              style={{
                background: `${theme.colors.primary}80`,
                border: `1px solid ${theme.colors.accent}30`,
              }}
            >
              <Image src="/images/icons/upload.png" alt="" width={28} height={28} />
              <span className="text-sm" style={{ color: theme.colors.text }}>
                {ocrState.isProcessing ? "Processing..." : "Upload"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                disabled={ocrState.isProcessing}
              />
            </label>

            {/* Camera button */}
            {cameraState.isNative ? (
              <button
                onClick={() => handleNativeCameraCapture('camera')}
                disabled={ocrState.isProcessing || cameraState.isCapturing}
                className={`p-3 rounded-xl flex flex-col items-center gap-2 ${
                  ocrState.isProcessing || cameraState.isCapturing ? "opacity-50" : ""
                }`}
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <Image src="/images/icons/camera.png" alt="" width={28} height={28} />
                <span className="text-sm" style={{ color: theme.colors.text }}>
                  {cameraState.isCapturing ? "Capturing..." : "Camera"}
                </span>
              </button>
            ) : (
              <label
                className={`cursor-pointer p-3 rounded-xl flex flex-col items-center gap-2 ${
                  ocrState.isProcessing ? "opacity-50 cursor-not-allowed" : ""
                }`}
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <Image src="/images/icons/camera.png" alt="" width={28} height={28} />
                <span className="text-sm" style={{ color: theme.colors.text }}>Camera</span>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraCapture}
                  className="hidden"
                  disabled={ocrState.isProcessing}
                />
              </label>
            )}

            {/* Gallery button - for native platform */}
            {cameraState.isNative && (
              <button
                onClick={() => handleNativeCameraCapture('gallery')}
                disabled={ocrState.isProcessing || cameraState.isCapturing}
                className={`p-3 rounded-xl flex flex-col items-center gap-2 ${
                  ocrState.isProcessing || cameraState.isCapturing ? "opacity-50" : ""
                }`}
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <Image src="/images/icons/gallery.png" alt="" width={28} height={28} />
                <span className="text-sm" style={{ color: theme.colors.text }}>Gallery</span>
              </button>
            )}
          </div>

          {/* Save button */}
          {scannedPages.length > 0 && (
            <button
              onClick={() => setShowSaveModal(true)}
              className="w-full mt-4 p-3 rounded-xl flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              <Image src="/images/icons/save.png" alt="" width={24} height={24} />
              <span className="font-semibold">Save to Library ({scannedPages.length} pages)</span>
            </button>
          )}

          {/* Progress bar */}
          {ocrState.isProcessing && ocrState.progress && (
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1" style={{ color: theme.colors.text }}>
                <span className="opacity-70">{ocrState.progress.status}</span>
                <span style={{ color: theme.colors.accent }}>{ocrState.progress.progress}%</span>
              </div>
              <div className="h-2 rounded-full" style={{ background: `${theme.colors.primary}80` }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${ocrState.progress.progress}%`,
                    background: `linear-gradient(90deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Error message */}
          {ocrState.error && (
            <div className="mt-4 p-3 rounded-lg bg-red-900/30 border border-red-500/50">
              <p className="text-red-300 text-sm">{ocrState.error}</p>
            </div>
          )}
        </div>

        {/* Preview of currently processing image */}
        {previewImage && ocrState.isProcessing && (
          <div
            className="rounded-xl p-4 mb-4"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            <p className="mb-2" style={{ color: theme.colors.accent, fontFamily: headingFont.family }}>
              Processing...
            </p>
            <img
              src={previewImage}
              alt="Processing"
              className="max-w-full max-h-64 rounded-lg object-contain mx-auto opacity-70"
            />
          </div>
        )}

        {/* Scanned Pages */}
        {scannedPages.length === 0 ? (
          <div
            className="text-center py-16 rounded-xl"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}20`,
            }}
          >
            <Image src="/images/icons/document.png" alt="" width={64} height={64} className="mx-auto mb-4 opacity-50" />
            <p className="text-xl" style={{ color: theme.colors.text, fontFamily: headingFont.family }}>
              No pages scanned yet
            </p>
            <p className="mt-2 opacity-70" style={{ color: theme.colors.text }}>
              Upload images or take photos of book pages to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {scannedPages.map((page, index) => (
              <div
                key={page.id}
                className="rounded-xl overflow-hidden"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <div
                  className="flex items-center justify-between p-3"
                  style={{ borderBottom: `1px solid ${theme.colors.accent}20` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold" style={{ color: theme.colors.accent, fontFamily: headingFont.family }}>
                      Page {index + 1}
                    </span>
                    <span className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                      {Math.round(page.confidence)}% confidence
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {/* Move up */}
                    <button
                      onClick={() => movePage(page.id, "up")}
                      disabled={index === 0}
                      className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                      style={{ background: `${theme.colors.primary}80`, color: theme.colors.accent }}
                    >
                      ↑
                    </button>
                    {/* Move down */}
                    <button
                      onClick={() => movePage(page.id, "down")}
                      disabled={index === scannedPages.length - 1}
                      className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                      style={{ background: `${theme.colors.primary}80`, color: theme.colors.accent }}
                    >
                      ↓
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => deletePage(page.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: `${theme.colors.primary}80`, color: "#ef4444" }}
                    >
                      <Image src="/images/icons/trash.png" alt="Delete" width={18} height={18} />
                    </button>
                  </div>
                </div>
                <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Image preview */}
                  <div>
                    <img
                      src={page.imageUrl}
                      alt={`Page ${index + 1}`}
                      className="w-full rounded-lg"
                      style={{ border: `1px solid ${theme.colors.accent}20` }}
                    />
                  </div>
                  {/* Extracted text */}
                  <div
                    className="p-3 rounded-lg text-sm overflow-auto max-h-64"
                    style={{
                      background: `${theme.colors.primary}80`,
                      color: theme.colors.text,
                      border: `1px solid ${theme.colors.accent}20`,
                    }}
                  >
                    <p className="whitespace-pre-wrap">{page.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div
            className="w-full max-w-md rounded-xl p-6"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}, ${theme.colors.primary})`,
              border: `2px solid ${theme.colors.accent}`,
            }}
          >
            <h2 className="text-2xl mb-4" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
              Save to Library
            </h2>

            <div className="mb-4">
              <label className="block mb-2" style={{ color: theme.colors.text }}>Book Title</label>
              <input
                type="text"
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Enter a title for your scanned book"
                className="w-full px-4 py-3 rounded-lg"
                style={{
                  background: `${theme.colors.primary}80`,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              />
            </div>

            <p className="text-sm mb-4 opacity-70" style={{ color: theme.colors.text }}>
              This will save {scannedPages.length} scanned page{scannedPages.length !== 1 ? "s" : ""} as a new book in your library.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setBookTitle("");
                }}
                className="px-6 py-2 rounded-lg"
                style={{
                  background: `${theme.colors.primary}80`,
                  color: theme.colors.text,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                Cancel
              </button>
              <button
                onClick={saveToLibrary}
                className="px-6 py-2 rounded-lg"
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                  color: theme.colors.primary,
                }}
              >
                Save Book
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
