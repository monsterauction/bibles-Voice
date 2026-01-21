"use client";

import Dexie, { type Table } from "dexie";

// Types for Bible data stored in IndexedDB
export interface BibleVerse {
  id: string; // "KJV-GEN-1-1" (translation-book-chapter-verse)
  translation: string; // "KJV"
  book: string; // "Genesis"
  bookNumber: number; // 1
  chapter: number; // 1
  verse: number; // 1
  text: string; // "In the beginning..."
}

export interface StoredTranslation {
  code: string; // "KJV"
  name: string; // "King James Version"
  language: string;
  downloadedAt: Date;
  verseCount: number;
  bookCount: number;
}

export interface BibleBook {
  name: string;
  number: number;
  chapters: {
    number: number;
    verses: { number: number; text: string }[];
  }[];
}

export interface BibleJSON {
  code: string;
  name: string;
  language: string;
  books: BibleBook[];
}

// Dexie database class
class BibleDatabase extends Dexie {
  verses!: Table<BibleVerse>;
  translations!: Table<StoredTranslation>;

  constructor() {
    super("MySpokenPagesBible");
    this.version(1).stores({
      verses: "id, translation, book, bookNumber, chapter, [translation+bookNumber+chapter]",
      translations: "code",
    });
  }
}

// Database instance
export const bibleDb = new BibleDatabase();

/**
 * Check if a translation is downloaded
 */
export async function isTranslationDownloaded(code: string): Promise<boolean> {
  const translation = await bibleDb.translations.get(code);
  return !!translation;
}

/**
 * Get all downloaded translations
 */
export async function getDownloadedTranslations(): Promise<StoredTranslation[]> {
  return bibleDb.translations.toArray();
}

/**
 * Download and store a Bible translation
 * @param url - URL to fetch the Bible JSON from
 * @param onProgress - Callback for progress updates (0-100)
 */
export async function downloadTranslation(
  url: string,
  onProgress?: (progress: number) => void
): Promise<void> {
  // Fetch the Bible JSON
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch Bible: ${response.statusText}`);
  }

  const data: BibleJSON = await response.json();
  const { code, name, language, books } = data;

  // Check if already exists
  const existing = await bibleDb.translations.get(code);
  if (existing) {
    throw new Error(`Translation ${code} is already downloaded`);
  }

  // Convert to verses array
  const verses: BibleVerse[] = [];
  let totalVerses = 0;

  // First pass: count total verses for progress
  for (const book of books) {
    for (const chapter of book.chapters) {
      totalVerses += chapter.verses.length;
    }
  }

  let processedVerses = 0;

  // Second pass: create verse records
  for (const book of books) {
    for (const chapter of book.chapters) {
      for (const verse of chapter.verses) {
        verses.push({
          id: `${code}-${book.number}-${chapter.number}-${verse.number}`,
          translation: code,
          book: book.name,
          bookNumber: book.number,
          chapter: chapter.number,
          verse: verse.number,
          text: verse.text,
        });

        processedVerses++;
        if (onProgress && processedVerses % 500 === 0) {
          onProgress(Math.round((processedVerses / totalVerses) * 100));
        }
      }
    }
  }

  // Store in IndexedDB using transaction
  await bibleDb.transaction("rw", bibleDb.verses, bibleDb.translations, async () => {
    // Add all verses in bulk
    await bibleDb.verses.bulkAdd(verses);

    // Add translation record
    await bibleDb.translations.add({
      code,
      name,
      language,
      downloadedAt: new Date(),
      verseCount: verses.length,
      bookCount: books.length,
    });
  });

  if (onProgress) {
    onProgress(100);
  }
}

/**
 * Delete a translation and all its verses
 */
export async function deleteTranslation(code: string): Promise<void> {
  await bibleDb.transaction("rw", bibleDb.verses, bibleDb.translations, async () => {
    // Delete all verses for this translation
    await bibleDb.verses.where("translation").equals(code).delete();
    // Delete translation record
    await bibleDb.translations.delete(code);
  });
}

/**
 * Get a single verse
 */
export async function getVerse(
  translation: string,
  bookNumber: number,
  chapter: number,
  verse: number
): Promise<BibleVerse | undefined> {
  const id = `${translation}-${bookNumber}-${chapter}-${verse}`;
  return bibleDb.verses.get(id);
}

/**
 * Get all verses in a chapter
 */
export async function getChapter(
  translation: string,
  bookNumber: number,
  chapter: number
): Promise<BibleVerse[]> {
  return bibleDb.verses
    .where("[translation+bookNumber+chapter]")
    .equals([translation, bookNumber, chapter])
    .sortBy("verse");
}

/**
 * Get all chapters in a book
 */
export async function getBookChapters(
  translation: string,
  bookNumber: number
): Promise<number[]> {
  const verses = await bibleDb.verses
    .where("translation")
    .equals(translation)
    .and((v) => v.bookNumber === bookNumber)
    .toArray();

  const chapters = [...new Set(verses.map((v) => v.chapter))];
  return chapters.sort((a, b) => a - b);
}

/**
 * Get all books in a translation
 */
export async function getBooks(
  translation: string
): Promise<{ name: string; number: number }[]> {
  const verses = await bibleDb.verses.where("translation").equals(translation).toArray();

  const booksMap = new Map<number, string>();
  for (const verse of verses) {
    if (!booksMap.has(verse.bookNumber)) {
      booksMap.set(verse.bookNumber, verse.book);
    }
  }

  return Array.from(booksMap.entries())
    .map(([number, name]) => ({ number, name }))
    .sort((a, b) => a.number - b.number);
}

/**
 * Search verses by text
 */
export async function searchVerses(
  translation: string,
  query: string,
  limit: number = 50
): Promise<BibleVerse[]> {
  const lowerQuery = query.toLowerCase();
  return bibleDb.verses
    .where("translation")
    .equals(translation)
    .filter((verse) => verse.text.toLowerCase().includes(lowerQuery))
    .limit(limit)
    .toArray();
}

/**
 * Get storage usage estimate
 */
export async function getStorageUsage(): Promise<{
  used: number;
  available: number;
  percentage: number;
}> {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate();
    const used = estimate.usage || 0;
    const available = estimate.quota || 0;
    return {
      used,
      available,
      percentage: available > 0 ? Math.round((used / available) * 100) : 0,
    };
  }
  return { used: 0, available: 0, percentage: 0 };
}

// Standard Bible book names and numbers
export const BIBLE_BOOKS = [
  // Old Testament
  { number: 1, name: "Genesis", abbrev: "Gen" },
  { number: 2, name: "Exodus", abbrev: "Exod" },
  { number: 3, name: "Leviticus", abbrev: "Lev" },
  { number: 4, name: "Numbers", abbrev: "Num" },
  { number: 5, name: "Deuteronomy", abbrev: "Deut" },
  { number: 6, name: "Joshua", abbrev: "Josh" },
  { number: 7, name: "Judges", abbrev: "Judg" },
  { number: 8, name: "Ruth", abbrev: "Ruth" },
  { number: 9, name: "1 Samuel", abbrev: "1Sam" },
  { number: 10, name: "2 Samuel", abbrev: "2Sam" },
  { number: 11, name: "1 Kings", abbrev: "1Kgs" },
  { number: 12, name: "2 Kings", abbrev: "2Kgs" },
  { number: 13, name: "1 Chronicles", abbrev: "1Chr" },
  { number: 14, name: "2 Chronicles", abbrev: "2Chr" },
  { number: 15, name: "Ezra", abbrev: "Ezra" },
  { number: 16, name: "Nehemiah", abbrev: "Neh" },
  { number: 17, name: "Esther", abbrev: "Esth" },
  { number: 18, name: "Job", abbrev: "Job" },
  { number: 19, name: "Psalms", abbrev: "Ps" },
  { number: 20, name: "Proverbs", abbrev: "Prov" },
  { number: 21, name: "Ecclesiastes", abbrev: "Eccl" },
  { number: 22, name: "Song of Solomon", abbrev: "Song" },
  { number: 23, name: "Isaiah", abbrev: "Isa" },
  { number: 24, name: "Jeremiah", abbrev: "Jer" },
  { number: 25, name: "Lamentations", abbrev: "Lam" },
  { number: 26, name: "Ezekiel", abbrev: "Ezek" },
  { number: 27, name: "Daniel", abbrev: "Dan" },
  { number: 28, name: "Hosea", abbrev: "Hos" },
  { number: 29, name: "Joel", abbrev: "Joel" },
  { number: 30, name: "Amos", abbrev: "Amos" },
  { number: 31, name: "Obadiah", abbrev: "Obad" },
  { number: 32, name: "Jonah", abbrev: "Jonah" },
  { number: 33, name: "Micah", abbrev: "Mic" },
  { number: 34, name: "Nahum", abbrev: "Nah" },
  { number: 35, name: "Habakkuk", abbrev: "Hab" },
  { number: 36, name: "Zephaniah", abbrev: "Zeph" },
  { number: 37, name: "Haggai", abbrev: "Hag" },
  { number: 38, name: "Zechariah", abbrev: "Zech" },
  { number: 39, name: "Malachi", abbrev: "Mal" },
  // New Testament
  { number: 40, name: "Matthew", abbrev: "Matt" },
  { number: 41, name: "Mark", abbrev: "Mark" },
  { number: 42, name: "Luke", abbrev: "Luke" },
  { number: 43, name: "John", abbrev: "John" },
  { number: 44, name: "Acts", abbrev: "Acts" },
  { number: 45, name: "Romans", abbrev: "Rom" },
  { number: 46, name: "1 Corinthians", abbrev: "1Cor" },
  { number: 47, name: "2 Corinthians", abbrev: "2Cor" },
  { number: 48, name: "Galatians", abbrev: "Gal" },
  { number: 49, name: "Ephesians", abbrev: "Eph" },
  { number: 50, name: "Philippians", abbrev: "Phil" },
  { number: 51, name: "Colossians", abbrev: "Col" },
  { number: 52, name: "1 Thessalonians", abbrev: "1Thess" },
  { number: 53, name: "2 Thessalonians", abbrev: "2Thess" },
  { number: 54, name: "1 Timothy", abbrev: "1Tim" },
  { number: 55, name: "2 Timothy", abbrev: "2Tim" },
  { number: 56, name: "Titus", abbrev: "Titus" },
  { number: 57, name: "Philemon", abbrev: "Phlm" },
  { number: 58, name: "Hebrews", abbrev: "Heb" },
  { number: 59, name: "James", abbrev: "Jas" },
  { number: 60, name: "1 Peter", abbrev: "1Pet" },
  { number: 61, name: "2 Peter", abbrev: "2Pet" },
  { number: 62, name: "1 John", abbrev: "1John" },
  { number: 63, name: "2 John", abbrev: "2John" },
  { number: 64, name: "3 John", abbrev: "3John" },
  { number: 65, name: "Jude", abbrev: "Jude" },
  { number: 66, name: "Revelation", abbrev: "Rev" },
];
