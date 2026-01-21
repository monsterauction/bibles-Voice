/**
 * React hook for OCR functionality
 */

import { useState, useCallback, useRef } from 'react';
import {
  extractTextFromImage,
  extractTextFromImages,
  combineOCRResults,
  terminateOCR,
  OCRProgress,
  OCRResult,
  OCROptions,
} from './index';

export interface UseOCRState {
  isProcessing: boolean;
  progress: OCRProgress | null;
  result: OCRResult | null;
  results: OCRResult[];
  combinedText: string;
  error: string | null;
}

export interface UseOCRActions {
  processImage: (image: File | Blob | HTMLImageElement | string, options?: OCROptions) => Promise<OCRResult | null>;
  processImages: (images: Array<File | Blob | HTMLImageElement | string>, options?: OCROptions) => Promise<OCRResult[]>;
  reset: () => void;
  cleanup: () => Promise<void>;
}

export function useOCR(): [UseOCRState, UseOCRActions] {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<OCRProgress | null>(null);
  const [result, setResult] = useState<OCRResult | null>(null);
  const [results, setResults] = useState<OCRResult[]>([]);
  const [combinedText, setCombinedText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef(false);

  const processImage = useCallback(async (
    image: File | Blob | HTMLImageElement | string,
    options: OCROptions = {}
  ): Promise<OCRResult | null> => {
    setIsProcessing(true);
    setError(null);
    setProgress({ status: 'Starting...', progress: 0 });
    abortRef.current = false;

    try {
      const ocrResult = await extractTextFromImage(image, {
        ...options,
        onProgress: (p) => {
          if (!abortRef.current) {
            setProgress(p);
            options.onProgress?.(p);
          }
        },
      });

      if (!abortRef.current) {
        setResult(ocrResult);
        setResults([ocrResult]);
        setCombinedText(ocrResult.paragraphs.join('\n\n'));
      }

      return ocrResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process image';
      if (!abortRef.current) {
        setError(errorMessage);
      }
      return null;
    } finally {
      if (!abortRef.current) {
        setIsProcessing(false);
      }
    }
  }, []);

  const processImages = useCallback(async (
    images: Array<File | Blob | HTMLImageElement | string>,
    options: OCROptions = {}
  ): Promise<OCRResult[]> => {
    setIsProcessing(true);
    setError(null);
    setProgress({ status: 'Starting...', progress: 0 });
    abortRef.current = false;

    try {
      const ocrResults = await extractTextFromImages(images, {
        ...options,
        onProgress: (p) => {
          if (!abortRef.current) {
            setProgress(p);
            options.onProgress?.(p);
          }
        },
      });

      if (!abortRef.current) {
        setResult(ocrResults[ocrResults.length - 1] || null);
        setResults(ocrResults);
        setCombinedText(combineOCRResults(ocrResults));
      }

      return ocrResults;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process images';
      if (!abortRef.current) {
        setError(errorMessage);
      }
      return [];
    } finally {
      if (!abortRef.current) {
        setIsProcessing(false);
      }
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current = true;
    setIsProcessing(false);
    setProgress(null);
    setResult(null);
    setResults([]);
    setCombinedText('');
    setError(null);
  }, []);

  const cleanup = useCallback(async () => {
    abortRef.current = true;
    await terminateOCR();
    reset();
  }, [reset]);

  return [
    { isProcessing, progress, result, results, combinedText, error },
    { processImage, processImages, reset, cleanup },
  ];
}

export default useOCR;
