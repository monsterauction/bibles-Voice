"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { JournalScreen } from "@/components/journal/JournalScreen";
import {
  TextHighlight,
  Bookmark,
  Note,
  HighlightColor,
} from "@/lib/immersion/journaling";

export default function JournalPage() {
  const router = useRouter();
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedColor, setSelectedColor] = useState<HighlightColor>("yellow");

  // Load journal data from localStorage
  useEffect(() => {
    // Load all journal data from localStorage
    const loadJournalData = () => {
      const allHighlights: TextHighlight[] = [];
      const allBookmarks: Bookmark[] = [];
      const allNotes: Note[] = [];

      // Scan localStorage for journal entries
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith("journal_") && key !== "journal_entries") {
          try {
            const data = JSON.parse(localStorage.getItem(key) || "{}");
            if (data.highlights) allHighlights.push(...data.highlights);
            if (data.bookmarks) allBookmarks.push(...data.bookmarks);
            if (data.notes) allNotes.push(...data.notes);
          } catch (e) {
            console.error("Error loading journal data:", e);
          }
        }
      }

      setHighlights(allHighlights);
      setBookmarks(allBookmarks);
      setNotes(allNotes);
    };

    loadJournalData();

    // Load selected color preference
    const savedColor = localStorage.getItem("biblesvoice_highlight_color");
    if (savedColor) {
      setSelectedColor(savedColor as HighlightColor);
    }
  }, []);

  const handleColorSelect = (color: HighlightColor) => {
    setSelectedColor(color);
    localStorage.setItem("biblesvoice_highlight_color", color);
  };

  const handleDeleteEntry = (id: string, type: "highlight" | "note" | "bookmark") => {
    // Remove from state
    if (type === "highlight") {
      setHighlights(prev => prev.filter(h => h.id !== id));
    } else if (type === "note") {
      setNotes(prev => prev.filter(n => n.id !== id));
    } else if (type === "bookmark") {
      setBookmarks(prev => prev.filter(b => b.id !== id));
    }

    // Update localStorage (would need to find the book journal and update it)
    // This is simplified - in production you'd update the specific book journal
  };

  const handleEntryClick = (entry: { bookId?: string; type: string; id: string }) => {
    if (entry.bookId) {
      router.push(`/reader/${entry.bookId}`);
    }
  };

  return (
    <JournalScreen
      highlights={highlights}
      bookmarks={bookmarks}
      notes={notes}
      selectedColor={selectedColor}
      onColorSelect={handleColorSelect}
      onDeleteEntry={handleDeleteEntry}
      onEntryClick={handleEntryClick}
      onBack={() => router.back()}
    />
  );
}
