"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import { UpgradePrompt } from "@/components/upgrade/UpgradePrompt";
import { LibraryScreen } from "@/components/library/LibraryScreen";

interface LocalBook {
  id: string;
  title: string;
  content: string;
  addedAt: Date;
  currentPage: number;
  totalPages: number;
  author?: string;
  coverUrl?: string;
}

export default function LibraryPage() {
  const { status } = useSession();
  const router = useRouter();
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  // Check if user can access library upload feature
  const libraryAccess = useFeatureAccess("library_upload");

  const [books, setBooks] = useState<LocalBook[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load books from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("myspokenpages_books");
      if (saved) {
        setBooks(JSON.parse(saved));
      }
      setMounted(true);
    }
  }, []);

  // Save books to localStorage
  const saveBooks = (updatedBooks: LocalBook[]) => {
    localStorage.setItem("myspokenpages_books", JSON.stringify(updatedBooks));
    setBooks(updatedBooks);
  };

  // Add a book
  const handleAddBook = (book: LocalBook) => {
    saveBooks([...books, book]);
  };

  // Delete a book
  const handleDeleteBook = (id: string) => {
    saveBooks(books.filter((b) => b.id !== id));
  };

  // Open book in reader
  const handleOpenBook = (book: LocalBook) => {
    sessionStorage.setItem("currentBook", JSON.stringify(book));
    router.push(`/reader/${book.id}`);
  };

  // Don't render until mounted (to avoid hydration mismatch)
  if (!mounted) {
    return null;
  }

  return (
    <>
      <LibraryScreen
        books={books}
        onAddBook={handleAddBook}
        onDeleteBook={handleDeleteBook}
        onOpenBook={handleOpenBook}
        isLoading={status === "loading"}
        canUpload={libraryAccess.allowed || libraryAccess.isLoading}
        onUpgradeClick={() => setShowUpgradePrompt(true)}
      />

      {/* Upgrade Prompt Modal */}
      {showUpgradePrompt && (
        <UpgradePrompt
          feature="Library Upload"
          variant="modal"
          title="Upgrade to Upload Books"
          description="Library upload is a premium feature. Upgrade to BiblesVoice Pro to upload and listen to any book, PDF, or document."
          onClose={() => setShowUpgradePrompt(false)}
        />
      )}
    </>
  );
}
