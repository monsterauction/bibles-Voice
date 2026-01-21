/**
 * ConversionDialog Component
 * Dialog for converting handwriting to text
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

'use client';

import React, { useState, useCallback } from 'react';
import { OCRProgress, SUPPORTED_LANGUAGES } from '@/lib/ocr';
import {
  recognizeHandwriting,
  recognizeStrokes,
  recognizePage,
} from '@/lib/annotations/handwriting-recognizer';
import {
  HandwritingRecognitionResult,
  Stroke,
  ConversionVisibility,
} from '@/lib/annotations/types';
import { useAnnotations } from '@/lib/annotations';

interface ConversionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: string;
  pageId: string;
  pageNumber: number;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
  canvasWidth: number;
  canvasHeight: number;
  mode?: 'single' | 'page' | 'selection';
  selectedStrokeIds?: string[];
  onConversionComplete?: (results: HandwritingRecognitionResult[]) => void;
}

export function ConversionDialog({
  isOpen,
  onClose,
  bookId,
  pageId,
  pageNumber,
  canvasRef,
  canvasWidth,
  canvasHeight,
  mode = 'page',
  selectedStrokeIds = [],
  onConversionComplete,
}: ConversionDialogProps) {
  const [language, setLanguage] = useState('eng');
  const [visibility, setVisibility] = useState<ConversionVisibility>('keepBoth');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<OCRProgress | null>(null);
  const [results, setResults] = useState<HandwritingRecognitionResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { currentPage, addRecognitionResult } = useAnnotations({
    bookId,
    pageId,
    pageNumber,
  });

  const handleConvert = useCallback(async () => {
    setIsProcessing(true);
    setProgress({ status: 'Starting...', progress: 0 });
    setError(null);
    setResults([]);

    try {
      let recognitionResults: HandwritingRecognitionResult[] = [];

      const options = {
        language,
        onProgress: setProgress,
      };

      if (mode === 'single' && canvasRef?.current) {
        // Convert entire canvas
        const result = await recognizeHandwriting(canvasRef.current, options);
        recognitionResults = [result];
      } else if (mode === 'selection' && selectedStrokeIds.length > 0) {
        // Convert selected strokes
        const strokes = (currentPage?.elements || []).filter(
          (e): e is Stroke => e.type === 'stroke' && selectedStrokeIds.includes(e.id)
        );

        if (strokes.length > 0) {
          const result = await recognizeStrokes(
            strokes,
            canvasWidth,
            canvasHeight,
            options
          );
          recognitionResults = [result];
        }
      } else {
        // Convert entire page (all strokes)
        recognitionResults = await recognizePage(
          bookId,
          pageId,
          canvasWidth,
          canvasHeight,
          options
        );
      }

      setResults(recognitionResults);

      // Add results to annotation manager
      for (const result of recognitionResults) {
        addRecognitionResult(result);
      }

      if (onConversionComplete) {
        onConversionComplete(recognitionResults);
      }

      setProgress({ status: 'Complete!', progress: 100 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
      setProgress(null);
    } finally {
      setIsProcessing(false);
    }
  }, [
    bookId,
    pageId,
    canvasRef,
    canvasWidth,
    canvasHeight,
    mode,
    selectedStrokeIds,
    currentPage,
    language,
    addRecognitionResult,
    onConversionComplete,
  ]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative bg-[#2a1810] border-2 border-[#c4a574] rounded-lg shadow-2xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#c4a574]/30">
          <h2 className="text-lg font-semibold text-[#c4a574]">
            Convert Handwriting to Text
          </h2>
          <button
            onClick={onClose}
            className="text-[#c4a574] hover:text-white transition-colors"
            disabled={isProcessing}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Mode indicator */}
          <div className="bg-[#1a0f0a] rounded-lg p-3">
            <p className="text-[#c4a574] text-sm">
              {mode === 'single' && 'Converting entire canvas'}
              {mode === 'selection' &&
                `Converting ${selectedStrokeIds.length} selected strokes`}
              {mode === 'page' && 'Converting all handwriting on this page'}
            </p>
          </div>

          {/* Language selection */}
          <div>
            <label className="block text-[#c4a574] text-sm font-medium mb-1">
              Recognition Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isProcessing}
              className="w-full bg-[#1a0f0a] border border-[#c4a574] text-[#c4a574] rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#c4a574]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Visibility options */}
          <div>
            <label className="block text-[#c4a574] text-sm font-medium mb-1">
              After Conversion
            </label>
            <div className="space-y-2">
              {[
                {
                  value: 'keepBoth' as const,
                  label: 'Keep Both',
                  desc: 'Handwriting stays visible, typed copy saved separately',
                },
                {
                  value: 'replace' as const,
                  label: 'Replace',
                  desc: 'Handwriting replaced with typed text',
                },
                {
                  value: 'sideBySide' as const,
                  label: 'Side by Side',
                  desc: 'View handwriting and typed together',
                },
                {
                  value: 'hiddenOriginal' as const,
                  label: 'Hidden Original',
                  desc: 'Typed shows, handwriting hidden but recoverable',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex items-start p-2 rounded-lg cursor-pointer transition-colors ${
                    visibility === option.value
                      ? 'bg-[#c4a574]/20'
                      : 'hover:bg-[#c4a574]/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={option.value}
                    checked={visibility === option.value}
                    onChange={(e) =>
                      setVisibility(e.target.value as ConversionVisibility)
                    }
                    disabled={isProcessing}
                    className="mt-1 mr-3 accent-[#c4a574]"
                  />
                  <div>
                    <p className="text-[#c4a574] text-sm font-medium">
                      {option.label}
                    </p>
                    <p className="text-[#c4a574]/70 text-xs">{option.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Progress */}
          {progress && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-[#c4a574]">
                <span>{progress.status}</span>
                <span>{Math.round(progress.progress)}%</span>
              </div>
              <div className="h-2 bg-[#1a0f0a] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#c4a574] transition-all duration-300"
                  style={{ width: `${progress.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Results */}
          {results.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[#c4a574] font-medium text-sm">Results</h3>
              <div className="bg-[#1a0f0a] rounded-lg p-3 max-h-40 overflow-y-auto">
                {results.map((result, index) => (
                  <div key={result.id} className="mb-2 last:mb-0">
                    <p className="text-[#c4a574]/70 text-xs mb-1">
                      {results.length > 1 ? `Group ${index + 1}: ` : ''}
                      Confidence: {Math.round(result.confidence * 100)}%
                    </p>
                    <p className="text-[#c4a574] text-sm whitespace-pre-wrap">
                      {result.recognizedText || '(No text recognized)'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-[#c4a574]/30">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg text-[#c4a574] hover:bg-[#c4a574]/10 transition-colors disabled:opacity-50"
          >
            {results.length > 0 ? 'Done' : 'Cancel'}
          </button>
          <button
            onClick={handleConvert}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg bg-[#c4a574] text-[#1a0f0a] font-medium hover:bg-[#d4b584] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : (
              'Convert'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
