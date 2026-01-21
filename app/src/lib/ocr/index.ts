/**
 * OCR Engine using Tesseract.js v7
 * Extracts text from images - works 100% offline
 */

import Tesseract, { createWorker, Worker, RecognizeResult } from 'tesseract.js';

export interface OCRProgress {
  status: string;
  progress: number;
}

export interface OCRResult {
  text: string;
  confidence: number;
  words: Array<{
    text: string;
    confidence: number;
    bbox: {
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };
  }>;
  paragraphs: string[];
}

export interface OCROptions {
  language?: string;
  onProgress?: (progress: OCRProgress) => void;
}

// Supported languages
export const SUPPORTED_LANGUAGES = [
  { code: 'eng', name: 'English' },
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
  { code: 'deu', name: 'German' },
  { code: 'ita', name: 'Italian' },
  { code: 'por', name: 'Portuguese' },
  { code: 'rus', name: 'Russian' },
  { code: 'chi_sim', name: 'Chinese (Simplified)' },
  { code: 'chi_tra', name: 'Chinese (Traditional)' },
  { code: 'jpn', name: 'Japanese' },
  { code: 'kor', name: 'Korean' },
  { code: 'ara', name: 'Arabic' },
  { code: 'hin', name: 'Hindi' },
  { code: 'heb', name: 'Hebrew' },
  { code: 'grc', name: 'Ancient Greek' },
  { code: 'lat', name: 'Latin' },
] as const;

let worker: Worker | null = null;
let currentLanguage: string | null = null;

/**
 * Initialize or get the Tesseract worker
 */
async function getWorker(language: string, onProgress?: (progress: OCRProgress) => void): Promise<Worker> {
  // If worker exists with same language, reuse it
  if (worker && currentLanguage === language) {
    return worker;
  }

  // Terminate existing worker if different language
  if (worker) {
    await worker.terminate();
    worker = null;
  }

  // Create new worker
  onProgress?.({ status: 'Initializing OCR engine...', progress: 0 });

  worker = await createWorker(language, 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        onProgress?.({
          status: 'Recognizing text...',
          progress: Math.round(m.progress * 100),
        });
      } else if (m.status === 'loading language traineddata') {
        onProgress?.({
          status: `Loading ${language} language data...`,
          progress: Math.round(m.progress * 50),
        });
      } else if (m.status === 'initializing api') {
        onProgress?.({
          status: 'Initializing...',
          progress: 5,
        });
      }
    },
  });

  currentLanguage = language;
  onProgress?.({ status: 'OCR engine ready', progress: 100 });

  return worker;
}

/**
 * Extract words from Tesseract v7 Page structure
 * Page -> blocks -> paragraphs -> lines -> words
 */
function extractWordsFromPage(data: Tesseract.Page): Array<{
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}> {
  const words: Array<{
    text: string;
    confidence: number;
    bbox: { x0: number; y0: number; x1: number; y1: number };
  }> = [];

  if (!data.blocks) return words;

  for (const block of data.blocks) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        for (const word of line.words) {
          words.push({
            text: word.text,
            confidence: word.confidence,
            bbox: word.bbox,
          });
        }
      }
    }
  }

  return words;
}

/**
 * Extract paragraphs from Tesseract v7 Page structure
 */
function extractParagraphsFromPage(data: Tesseract.Page): string[] {
  const paragraphs: string[] = [];

  if (!data.blocks) {
    // Fallback to just the full text split by double newlines
    return data.text.split(/\n\s*\n/).filter(p => p.trim());
  }

  for (const block of data.blocks) {
    for (const paragraph of block.paragraphs) {
      if (paragraph.text.trim()) {
        paragraphs.push(paragraph.text.trim());
      }
    }
  }

  return paragraphs.length > 0 ? paragraphs : [data.text];
}

/**
 * Extract text from an image using OCR
 */
export async function extractTextFromImage(
  image: File | Blob | HTMLImageElement | string,
  options: OCROptions = {}
): Promise<OCRResult> {
  const { language = 'eng', onProgress } = options;

  try {
    const tesseractWorker = await getWorker(language, onProgress);

    onProgress?.({ status: 'Processing image...', progress: 0 });

    // Request blocks output for structured data
    const result: RecognizeResult = await tesseractWorker.recognize(image, undefined, { blocks: true });

    const words = extractWordsFromPage(result.data);
    const paragraphs = extractParagraphsFromPage(result.data);

    onProgress?.({ status: 'Complete', progress: 100 });

    return {
      text: result.data.text,
      confidence: result.data.confidence,
      words,
      paragraphs,
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error(`Failed to extract text: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract text from multiple images (like scanning multiple pages)
 */
export async function extractTextFromImages(
  images: Array<File | Blob | HTMLImageElement | string>,
  options: OCROptions = {}
): Promise<OCRResult[]> {
  const results: OCRResult[] = [];
  const totalImages = images.length;

  for (let i = 0; i < images.length; i++) {
    const pageProgress = (progress: OCRProgress) => {
      const overallProgress = ((i / totalImages) + (progress.progress / 100 / totalImages)) * 100;
      options.onProgress?.({
        status: `Page ${i + 1}/${totalImages}: ${progress.status}`,
        progress: Math.round(overallProgress),
      });
    };

    const result = await extractTextFromImage(images[i], {
      ...options,
      onProgress: pageProgress,
    });

    results.push(result);
  }

  return results;
}

/**
 * Combine multiple OCR results into a single book-ready text
 */
export function combineOCRResults(results: OCRResult[]): string {
  return results
    .map((result, index) => {
      const pageMarker = `\n\n--- Page ${index + 1} ---\n\n`;
      return pageMarker + result.paragraphs.join('\n\n');
    })
    .join('');
}

/**
 * Clean up OCR worker resources
 */
export async function terminateOCR(): Promise<void> {
  if (worker) {
    await worker.terminate();
    worker = null;
    currentLanguage = null;
  }
}

/**
 * Preload a language for faster first recognition
 */
export async function preloadLanguage(
  language: string,
  onProgress?: (progress: OCRProgress) => void
): Promise<void> {
  await getWorker(language, onProgress);
}
