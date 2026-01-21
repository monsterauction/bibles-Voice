/**
 * PDF Parser using pdfjs-dist
 * Extracts text content from PDF files for reading
 */

import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem, TextMarkedContent } from 'pdfjs-dist/types/src/display/api';

// Configure the worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

export interface PDFMetadata {
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
  pageCount: number;
}

export interface PDFPage {
  pageNumber: number;
  text: string;
}

export interface PDFBook {
  metadata: PDFMetadata;
  pages: PDFPage[];
  totalWords: number;
  totalPages: number;
}

export interface PDFProgress {
  status: string;
  progress: number;
  currentPage?: number;
  totalPages?: number;
}

export interface PDFOptions {
  onProgress?: (progress: PDFProgress) => void;
  wordsPerPage?: number;
}

/**
 * Parse a PDF file and extract its content
 */
export async function parsePDF(
  file: File | ArrayBuffer,
  options: PDFOptions = {}
): Promise<PDFBook> {
  const { onProgress, wordsPerPage = 300 } = options;

  onProgress?.({ status: 'Loading PDF file...', progress: 0 });

  // Get the array buffer
  const data = file instanceof File ? await file.arrayBuffer() : file;

  onProgress?.({ status: 'Parsing PDF...', progress: 10 });

  // Load the PDF document
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf: PDFDocumentProxy = await loadingTask.promise;

  onProgress?.({ status: 'Reading metadata...', progress: 20 });

  // Get metadata
  const metadata = await getMetadata(pdf);

  onProgress?.({ status: 'Extracting text...', progress: 30 });

  // Extract text from each page
  const pages: PDFPage[] = [];
  let totalWords = 0;
  const numPages = pdf.numPages;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const progressPercent = 30 + ((pageNum / numPages) * 65);

    onProgress?.({
      status: `Extracting page ${pageNum} of ${numPages}...`,
      progress: Math.round(progressPercent),
      currentPage: pageNum,
      totalPages: numPages,
    });

    try {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      // Extract text from items
      const text = textContent.items
        .map((item) => {
          if ('str' in item) {
            return (item as TextItem).str;
          }
          return '';
        })
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (text) {
        const wordCount = text.split(/\s+/).length;
        totalWords += wordCount;

        pages.push({
          pageNumber: pageNum,
          text,
        });
      }
    } catch (error) {
      console.warn(`Failed to extract page ${pageNum}:`, error);
    }
  }

  onProgress?.({ status: 'Finalizing...', progress: 95 });

  // Calculate reader pages based on words per page
  const readerPages = Math.ceil(totalWords / wordsPerPage) || 1;

  onProgress?.({ status: 'Complete', progress: 100 });

  return {
    metadata,
    pages,
    totalWords,
    totalPages: readerPages,
  };
}

/**
 * Extract metadata from PDF document
 */
async function getMetadata(pdf: PDFDocumentProxy): Promise<PDFMetadata> {
  try {
    const info = await pdf.getMetadata();
    const data = info.info as Record<string, unknown>;

    return {
      title: (data.Title as string) || 'Untitled',
      author: (data.Author as string) || 'Unknown Author',
      subject: (data.Subject as string) || '',
      creator: (data.Creator as string) || '',
      producer: (data.Producer as string) || '',
      creationDate: (data.CreationDate as string) || '',
      modificationDate: (data.ModDate as string) || '',
      pageCount: pdf.numPages,
    };
  } catch {
    return {
      title: 'Untitled',
      author: 'Unknown Author',
      subject: '',
      creator: '',
      producer: '',
      creationDate: '',
      modificationDate: '',
      pageCount: pdf.numPages,
    };
  }
}

/**
 * Convert PDF to book format for library storage
 */
export function pdfToLibraryBook(pdf: PDFBook, id?: string): {
  id: string;
  title: string;
  content: string;
  addedAt: Date;
  currentPage: number;
  totalPages: number;
  author?: string;
} {
  // Combine all page content
  const content = pdf.pages
    .map((page) => {
      return `\n\n--- Page ${page.pageNumber} ---\n\n${page.text}`;
    })
    .join('');

  return {
    id: id || crypto.randomUUID(),
    title: pdf.metadata.title,
    content: content.trim(),
    addedAt: new Date(),
    currentPage: 1,
    totalPages: pdf.totalPages,
    author: pdf.metadata.author !== 'Unknown Author' ? pdf.metadata.author : undefined,
  };
}

/**
 * Get page at specific position
 */
export function getPageAtPosition(pdf: PDFBook, page: number, wordsPerPage: number = 300): PDFPage | null {
  let wordsSoFar = 0;
  const targetWordIndex = (page - 1) * wordsPerPage;

  for (const pdfPage of pdf.pages) {
    const pageWords = pdfPage.text.split(/\s+/).length;
    if (wordsSoFar + pageWords > targetWordIndex) {
      return pdfPage;
    }
    wordsSoFar += pageWords;
  }

  return pdf.pages[pdf.pages.length - 1] || null;
}
