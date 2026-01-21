"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ReaderScreen } from "@/components/reader/ReaderScreen";

interface LocalBook {
  id: string;
  title: string;
  content: string;
  addedAt: Date;
  currentPage: number;
  totalPages: number;
}

export default function ReaderContent() {
  const params = useParams();
  const router = useRouter();
  const [book, setBook] = useState<LocalBook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to get book from sessionStorage first (just navigated)
    const sessionBook = sessionStorage.getItem("currentBook");
    if (sessionBook) {
      const parsed = JSON.parse(sessionBook);
      if (parsed.id === params.id) {
        setBook(parsed);
        setLoading(false);
        return;
      }
    }

    // Otherwise, look in localStorage
    const savedBooks = localStorage.getItem("myspokenpages_books");
    if (savedBooks) {
      const books: LocalBook[] = JSON.parse(savedBooks);
      const foundBook = books.find((b) => b.id === params.id);
      if (foundBook) {
        setBook(foundBook);
      }
    }
    setLoading(false);
  }, [params.id]);

  // Save progress to localStorage
  const handlePageChange = (page: number) => {
    if (!book) return;

    const savedBooks = localStorage.getItem("myspokenpages_books");
    if (savedBooks) {
      const books: LocalBook[] = JSON.parse(savedBooks);
      const updatedBooks = books.map((b) =>
        b.id === book.id ? { ...b, currentPage: page } : b
      );
      localStorage.setItem("myspokenpages_books", JSON.stringify(updatedBooks));
      setBook({ ...book, currentPage: page });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
        <div className="text-[#c9a227] text-xl font-serif">Opening book...</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#2a1810] flex flex-col items-center justify-center p-4">
        <div className="text-6xl mb-4">📖</div>
        <h1 className="text-2xl font-serif text-[#c9a227] mb-2">Book Not Found</h1>
        <p className="text-[#d4c4a8] font-serif mb-6">
          This book may have been removed from your library.
        </p>
        <Link
          href="/library"
          className="px-6 py-3 rounded font-serif"
          style={{
            background: "linear-gradient(135deg, #8b7355, #5d4e37)",
            color: "#f5f0e6",
            border: "1px solid #c9a227",
          }}
        >
          Return to Library
        </Link>
      </div>
    );
  }

  return (
    <ReaderScreen
      content={book.content}
      title={book.title}
      currentPage={book.currentPage}
      onPageChange={handlePageChange}
      onBack={() => router.push('/library')}
    />
  );
}
