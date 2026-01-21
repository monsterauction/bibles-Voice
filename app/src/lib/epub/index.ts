/**
 * EPUB Parser using epub.js
 * Extracts text content from EPUB files for reading
 */

import ePub, { Book, NavItem } from 'epubjs';
import Section from 'epubjs/types/section';

export interface EPUBMetadata {
  title: string;
  creator: string;
  description: string;
  publisher: string;
  language: string;
  identifier: string;
  pubdate: string;
  rights: string;
}

export interface EPUBChapter {
  id: string;
  href: string;
  label: string;
  content: string;
  index: number;
}

export interface EPUBBook {
  metadata: EPUBMetadata;
  chapters: EPUBChapter[];
  coverUrl: string | null;
  totalWords: number;
  totalPages: number;
}

export interface EPUBProgress {
  status: string;
  progress: number;
  currentChapter?: string;
}

export interface EPUBOptions {
  onProgress?: (progress: EPUBProgress) => void;
  wordsPerPage?: number;
}

/**
 * Parse an EPUB file and extract its content
 */
export async function parseEPUB(
  file: File | ArrayBuffer,
  options: EPUBOptions = {}
): Promise<EPUBBook> {
  const { onProgress, wordsPerPage = 300 } = options;

  onProgress?.({ status: 'Loading EPUB file...', progress: 0 });

  // Load the EPUB
  const book = ePub(file instanceof File ? await file.arrayBuffer() : file);

  onProgress?.({ status: 'Opening book...', progress: 10 });

  // Wait for the book to be ready
  await book.ready;

  onProgress?.({ status: 'Reading metadata...', progress: 20 });

  // Get metadata
  const metadata = await getMetadata(book);

  onProgress?.({ status: 'Getting cover...', progress: 30 });

  // Get cover URL
  let coverUrl: string | null = null;
  try {
    coverUrl = await book.coverUrl() || null;
  } catch {
    // Cover not available
  }

  onProgress?.({ status: 'Loading table of contents...', progress: 40 });

  // Get navigation/TOC
  const navigation = await book.loaded.navigation;
  const toc = navigation.toc;

  onProgress?.({ status: 'Extracting chapters...', progress: 50 });

  // Extract chapters
  const chapters: EPUBChapter[] = [];
  let totalWords = 0;

  // Collect all spine sections first
  const sections: Section[] = [];
  book.spine.each((section: Section) => {
    sections.push(section);
  });

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const progressPercent = 50 + (i / sections.length) * 45;

    // Find matching TOC entry for label
    const tocEntry = findTocEntry(toc, section.href);
    const label = tocEntry?.label || `Chapter ${i + 1}`;

    onProgress?.({
      status: `Extracting: ${label}`,
      progress: Math.round(progressPercent),
      currentChapter: label,
    });

    try {
      // Load the section content
      const doc = await section.load(book.load.bind(book));

      // Extract text content
      const text = extractTextFromDocument(doc);

      if (text.trim()) {
        const wordCount = text.split(/\s+/).length;
        totalWords += wordCount;

        chapters.push({
          id: section.idref || `chapter-${i}`,
          href: section.href,
          label,
          content: text,
          index: i,
        });
      }
    } catch (error) {
      console.warn(`Failed to extract chapter ${i}:`, error);
    }
  }

  onProgress?.({ status: 'Finalizing...', progress: 95 });

  // Calculate total pages
  const totalPages = Math.ceil(totalWords / wordsPerPage) || 1;

  // Cleanup
  book.destroy();

  onProgress?.({ status: 'Complete', progress: 100 });

  return {
    metadata,
    chapters,
    coverUrl,
    totalWords,
    totalPages,
  };
}

/**
 * Extract metadata from EPUB book
 */
async function getMetadata(book: Book): Promise<EPUBMetadata> {
  const pkg = await book.loaded.metadata;

  return {
    title: pkg.title || 'Untitled',
    creator: pkg.creator || 'Unknown Author',
    description: pkg.description || '',
    publisher: pkg.publisher || '',
    language: pkg.language || 'en',
    identifier: pkg.identifier || '',
    pubdate: pkg.pubdate || '',
    rights: pkg.rights || '',
  };
}

/**
 * Find TOC entry by href
 */
function findTocEntry(toc: NavItem[], href: string): NavItem | null {
  // Normalize href for comparison
  const normalizedHref = href.split('#')[0];

  for (const item of toc) {
    const itemHref = item.href?.split('#')[0];
    if (itemHref === normalizedHref) {
      return item;
    }

    // Check subitems
    if (item.subitems) {
      const found = findTocEntry(item.subitems, href);
      if (found) return found;
    }
  }

  return null;
}

/**
 * Extract text content from HTML document
 */
function extractTextFromDocument(doc: Document): string {
  // Remove script and style elements
  const scripts = doc.querySelectorAll('script, style, noscript');
  scripts.forEach((el) => el.remove());

  // Get body content
  const body = doc.body || doc.documentElement;

  // Extract text, preserving some structure
  return extractTextFromNode(body);
}

/**
 * Recursively extract text from DOM node
 */
function extractTextFromNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent?.trim() || '';
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const element = node as Element;
  const tagName = element.tagName.toLowerCase();

  // Skip certain elements
  if (['script', 'style', 'nav', 'header', 'footer'].includes(tagName)) {
    return '';
  }

  // Collect child text
  const childTexts: string[] = [];
  node.childNodes.forEach((child) => {
    const text = extractTextFromNode(child);
    if (text) {
      childTexts.push(text);
    }
  });

  const joinedText = childTexts.join(' ');

  // Add line breaks for block elements
  if (['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'br'].includes(tagName)) {
    return joinedText + '\n\n';
  }

  return joinedText;
}

/**
 * Convert EPUB to book format for library storage
 */
export function epubToLibraryBook(epub: EPUBBook, id?: string): {
  id: string;
  title: string;
  content: string;
  addedAt: Date;
  currentPage: number;
  totalPages: number;
  author?: string;
  coverUrl?: string;
} {
  // Combine all chapter content
  const content = epub.chapters
    .map((chapter) => {
      return `\n\n--- ${chapter.label} ---\n\n${chapter.content}`;
    })
    .join('');

  return {
    id: id || crypto.randomUUID(),
    title: epub.metadata.title,
    content: content.trim(),
    addedAt: new Date(),
    currentPage: 1,
    totalPages: epub.totalPages,
    author: epub.metadata.creator,
    coverUrl: epub.coverUrl || undefined,
  };
}

/**
 * Get chapter at specific position
 */
export function getChapterAtPage(epub: EPUBBook, page: number, wordsPerPage: number = 300): EPUBChapter | null {
  let wordsSoFar = 0;
  const targetWordIndex = (page - 1) * wordsPerPage;

  for (const chapter of epub.chapters) {
    const chapterWords = chapter.content.split(/\s+/).length;
    if (wordsSoFar + chapterWords > targetWordIndex) {
      return chapter;
    }
    wordsSoFar += chapterWords;
  }

  return epub.chapters[epub.chapters.length - 1] || null;
}
