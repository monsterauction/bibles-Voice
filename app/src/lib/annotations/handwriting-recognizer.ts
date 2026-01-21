/**
 * Handwriting Recognizer
 * Uses Tesseract.js for handwriting-to-text conversion
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

import { extractTextFromImage, OCRProgress, OCRResult } from '@/lib/ocr';
import {
  HandwritingRecognitionResult,
  AnnotationElement,
  Stroke,
  BoundingBox,
  Point,
} from './types';
import { getAnnotationManager } from './annotation-manager';

export interface RecognitionOptions {
  language?: string;
  onProgress?: (progress: OCRProgress) => void;
}

/**
 * Recognize handwriting from a canvas area
 */
export async function recognizeHandwriting(
  canvas: HTMLCanvasElement,
  options: RecognitionOptions = {}
): Promise<HandwritingRecognitionResult> {
  const { language = 'eng', onProgress } = options;

  try {
    // Convert canvas to blob
    const blob = await canvasToBlob(canvas);

    onProgress?.({ status: 'Processing handwriting...', progress: 10 });

    // Use OCR engine
    const result = await extractTextFromImage(blob, {
      language,
      onProgress: (p) => {
        onProgress?.({
          status: p.status,
          progress: 10 + (p.progress * 0.8), // Scale progress from 10-90
        });
      },
    });

    onProgress?.({ status: 'Complete', progress: 100 });

    // Create recognition result
    const recognition: HandwritingRecognitionResult = {
      id: generateId('recog'),
      strokeIds: [], // Will be filled in if strokes are provided
      originalImage: canvas.toDataURL('image/png'),
      recognizedText: result.text.trim(),
      confidence: result.confidence / 100, // Convert to 0-1 scale
      alternatives: extractAlternatives(result),
      language,
      createdAt: Date.now(),
    };

    return recognition;
  } catch (error) {
    throw new Error(
      `Handwriting recognition failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Recognize handwriting from specific strokes
 */
export async function recognizeStrokes(
  strokes: Stroke[],
  canvasWidth: number,
  canvasHeight: number,
  options: RecognitionOptions = {}
): Promise<HandwritingRecognitionResult> {
  if (strokes.length === 0) {
    throw new Error('No strokes to recognize');
  }

  // Calculate bounding box for all strokes
  const boundingBox = calculateStrokesBoundingBox(strokes);

  // Add padding around the strokes
  const padding = 20;
  const cropBox = {
    x: Math.max(0, boundingBox.x - padding),
    y: Math.max(0, boundingBox.y - padding),
    width: Math.min(canvasWidth, boundingBox.width + padding * 2),
    height: Math.min(canvasHeight, boundingBox.height + padding * 2),
  };

  // Create a temporary canvas with just the strokes
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = cropBox.width;
  tempCanvas.height = cropBox.height;

  const ctx = tempCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to create canvas context');
  }

  // White background for better OCR
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, cropBox.width, cropBox.height);

  // Draw strokes (translated to the crop area)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;

    ctx.strokeStyle = 'black'; // Use black for better OCR
    ctx.lineWidth = stroke.style.thickness;
    ctx.globalAlpha = 1; // Full opacity for OCR

    ctx.beginPath();
    ctx.moveTo(
      stroke.points[0].x - cropBox.x,
      stroke.points[0].y - cropBox.y
    );

    for (let i = 1; i < stroke.points.length - 1; i++) {
      const xc =
        (stroke.points[i].x + stroke.points[i + 1].x) / 2 - cropBox.x;
      const yc =
        (stroke.points[i].y + stroke.points[i + 1].y) / 2 - cropBox.y;
      ctx.quadraticCurveTo(
        stroke.points[i].x - cropBox.x,
        stroke.points[i].y - cropBox.y,
        xc,
        yc
      );
    }

    const lastPoint = stroke.points[stroke.points.length - 1];
    ctx.lineTo(lastPoint.x - cropBox.x, lastPoint.y - cropBox.y);
    ctx.stroke();
  }

  // Recognize
  const recognition = await recognizeHandwriting(tempCanvas, options);

  // Add stroke IDs
  recognition.strokeIds = strokes.map((s) => s.id);

  return recognition;
}

/**
 * Batch recognize all strokes on a page
 */
export async function recognizePage(
  bookId: string,
  pageId: string,
  canvasWidth: number,
  canvasHeight: number,
  options: RecognitionOptions = {}
): Promise<HandwritingRecognitionResult[]> {
  const manager = getAnnotationManager();
  const book = manager.getBookAnnotations(bookId);

  if (!book) {
    throw new Error('Book not found');
  }

  const page = book.pages.find((p) => p.pageId === pageId);
  if (!page) {
    throw new Error('Page not found');
  }

  const strokes = page.elements.filter(
    (e): e is Stroke => e.type === 'stroke'
  );

  if (strokes.length === 0) {
    return [];
  }

  // Group strokes by proximity (strokes that are close together are likely the same word/sentence)
  const strokeGroups = groupStrokesByProximity(strokes, 50); // 50px threshold

  const results: HandwritingRecognitionResult[] = [];
  const totalGroups = strokeGroups.length;

  for (let i = 0; i < strokeGroups.length; i++) {
    const group = strokeGroups[i];

    options.onProgress?.({
      status: `Recognizing group ${i + 1}/${totalGroups}...`,
      progress: Math.round((i / totalGroups) * 100),
    });

    try {
      const recognition = await recognizeStrokes(
        group,
        canvasWidth,
        canvasHeight,
        { ...options, onProgress: undefined } // Don't forward progress for individual groups
      );

      if (recognition.recognizedText.trim()) {
        results.push(recognition);
        // Save to annotation manager
        manager.addRecognitionResult(recognition);
      }
    } catch (error) {
      console.warn(`Failed to recognize stroke group ${i + 1}:`, error);
    }
  }

  options.onProgress?.({ status: 'Complete', progress: 100 });

  return results;
}

/**
 * Convert canvas to blob
 */
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert canvas to blob'));
        }
      },
      'image/png'
    );
  });
}

/**
 * Generate unique ID
 */
function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Calculate bounding box for multiple strokes
 */
function calculateStrokesBoundingBox(strokes: Stroke[]): BoundingBox {
  if (strokes.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const stroke of strokes) {
    for (const point of stroke.points) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Group strokes by proximity
 * Strokes that are close to each other are grouped together
 */
function groupStrokesByProximity(
  strokes: Stroke[],
  threshold: number
): Stroke[][] {
  if (strokes.length === 0) return [];
  if (strokes.length === 1) return [strokes];

  // Sort strokes by their bounding box position (top to bottom, left to right)
  const sorted = [...strokes].sort((a, b) => {
    const aCenterY = a.boundingBox.y + a.boundingBox.height / 2;
    const bCenterY = b.boundingBox.y + b.boundingBox.height / 2;

    // If they're roughly on the same line (within threshold), sort by X
    if (Math.abs(aCenterY - bCenterY) < threshold) {
      return a.boundingBox.x - b.boundingBox.x;
    }
    return aCenterY - bCenterY;
  });

  const groups: Stroke[][] = [];
  let currentGroup: Stroke[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const lastInGroup = currentGroup[currentGroup.length - 1];

    // Check if current stroke is close to the last stroke in the group
    const distance = getStrokesDistance(lastInGroup, current);

    if (distance <= threshold) {
      currentGroup.push(current);
    } else {
      // Start a new group
      groups.push(currentGroup);
      currentGroup = [current];
    }
  }

  // Add the last group
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

/**
 * Calculate minimum distance between two strokes
 */
function getStrokesDistance(strokeA: Stroke, strokeB: Stroke): number {
  // Simple approach: distance between bounding box centers
  const centerA = {
    x: strokeA.boundingBox.x + strokeA.boundingBox.width / 2,
    y: strokeA.boundingBox.y + strokeA.boundingBox.height / 2,
  };

  const centerB = {
    x: strokeB.boundingBox.x + strokeB.boundingBox.width / 2,
    y: strokeB.boundingBox.y + strokeB.boundingBox.height / 2,
  };

  // Also check if bounding boxes overlap or are adjacent
  const overlapX =
    strokeA.boundingBox.x < strokeB.boundingBox.x + strokeB.boundingBox.width &&
    strokeA.boundingBox.x + strokeA.boundingBox.width > strokeB.boundingBox.x;

  const overlapY =
    strokeA.boundingBox.y < strokeB.boundingBox.y + strokeB.boundingBox.height &&
    strokeA.boundingBox.y + strokeA.boundingBox.height > strokeB.boundingBox.y;

  // If boxes overlap or are very close, distance is 0
  if (overlapX && overlapY) {
    return 0;
  }

  // Otherwise, return Euclidean distance
  return Math.sqrt(
    Math.pow(centerA.x - centerB.x, 2) + Math.pow(centerA.y - centerB.y, 2)
  );
}

/**
 * Extract alternative interpretations from OCR result
 */
function extractAlternatives(result: OCRResult): string[] {
  // Tesseract doesn't directly provide alternatives, but we can
  // extract low-confidence words and suggest corrections
  const alternatives: string[] = [];

  // For now, just return empty array
  // Future: Could integrate with a spell checker or language model
  return alternatives;
}

/**
 * Recognize selection of strokes (user-selected area)
 */
export async function recognizeSelection(
  strokes: Stroke[],
  selectionBox: BoundingBox,
  canvasWidth: number,
  canvasHeight: number,
  options: RecognitionOptions = {}
): Promise<HandwritingRecognitionResult | null> {
  // Filter strokes that intersect with the selection box
  const selectedStrokes = strokes.filter((stroke) =>
    boxesIntersect(stroke.boundingBox, selectionBox)
  );

  if (selectedStrokes.length === 0) {
    return null;
  }

  return recognizeStrokes(selectedStrokes, canvasWidth, canvasHeight, options);
}

/**
 * Check if two bounding boxes intersect
 */
function boxesIntersect(a: BoundingBox, b: BoundingBox): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
