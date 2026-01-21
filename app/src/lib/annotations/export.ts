/**
 * Annotation Export
 * Export annotations as PDF, text, or JSON
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 * Updated: browneyes18 session - Jan 2026 - Added jsPDF for proper PDF export
 */

import {
  ExportOptions,
  ExportResult,
  AnnotationBook,
  PageAnnotations,
  HandwritingRecognitionResult,
  Stroke,
} from './types';
import { getAnnotationManager } from './annotation-manager';
import { jsPDF } from 'jspdf';

/**
 * Export annotations based on options
 */
export async function exportAnnotations(
  bookId: string,
  options: ExportOptions
): Promise<ExportResult> {
  const manager = getAnnotationManager();
  const book = manager.getBookAnnotations(bookId);

  if (!book) {
    return {
      success: false,
      error: 'Book not found',
      filename: '',
    };
  }

  const filename = generateFilename(book, options.format);

  try {
    switch (options.format) {
      case 'json':
        return exportAsJSON(book, filename, options);
      case 'text':
        return exportAsText(book, filename, options);
      case 'pdf':
        return exportAsPDF(book, filename, options);
      default:
        return {
          success: false,
          error: `Unsupported format: ${options.format}`,
          filename,
        };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed',
      filename,
    };
  }
}

/**
 * Generate filename based on book and format
 */
function generateFilename(book: AnnotationBook, format: string): string {
  const title = book.title || book.bookId;
  const sanitized = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const date = new Date().toISOString().split('T')[0];
  return `${sanitized}_annotations_${date}.${format}`;
}

/**
 * Export as JSON
 */
function exportAsJSON(
  book: AnnotationBook,
  filename: string,
  options: ExportOptions
): ExportResult {
  // Filter pages if range specified
  let pages = book.pages;
  if (options.pageRange) {
    pages = pages.filter(
      (p) =>
        p.pageNumber >= options.pageRange!.start &&
        p.pageNumber <= options.pageRange!.end
    );
  }

  // Build export object
  const exportData = {
    bookId: book.bookId,
    title: book.title,
    exportedAt: new Date().toISOString(),
    options,
    pages: pages.map((page) => ({
      pageId: page.pageId,
      pageNumber: page.pageNumber,
      elements: options.includeAnnotations ? page.elements : [],
      recognitions: options.includeConvertedText ? page.recognitions : [],
    })),
  };

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });

  return {
    success: true,
    data: blob,
    filename,
  };
}

/**
 * Export as plain text
 */
function exportAsText(
  book: AnnotationBook,
  filename: string,
  options: ExportOptions
): ExportResult {
  const lines: string[] = [];

  // Header
  lines.push(`# Annotations for: ${book.title || book.bookId}`);
  lines.push(`Exported: ${new Date().toLocaleString()}`);
  lines.push('');

  // Filter pages if range specified
  let pages = book.pages;
  if (options.pageRange) {
    pages = pages.filter(
      (p) =>
        p.pageNumber >= options.pageRange!.start &&
        p.pageNumber <= options.pageRange!.end
    );
  }

  // Sort pages by page number
  pages.sort((a, b) => a.pageNumber - b.pageNumber);

  for (const page of pages) {
    lines.push(`\n--- Page ${page.pageNumber} ---\n`);

    // Include converted text (handwriting recognitions)
    if (options.includeConvertedText && page.recognitions.length > 0) {
      lines.push('## Converted Handwriting:');
      for (const recognition of page.recognitions) {
        if (recognition.recognizedText.trim()) {
          lines.push(`  [Confidence: ${Math.round(recognition.confidence * 100)}%]`);
          lines.push(`  ${recognition.recognizedText}`);
          lines.push('');
        }
      }
    }

    // Include annotation summary
    if (options.includeAnnotations) {
      const strokes = page.elements.filter((e): e is Stroke => e.type === 'stroke');
      const textboxes = page.elements.filter((e) => e.type === 'textbox');

      if (strokes.length > 0 || textboxes.length > 0) {
        lines.push('## Annotations Summary:');
        if (strokes.length > 0) {
          lines.push(`  - ${strokes.length} handwritten strokes`);
        }
        if (textboxes.length > 0) {
          lines.push('  - Text boxes:');
          for (const tb of textboxes) {
            if (tb.type === 'textbox') {
              lines.push(`    "${tb.text}"`);
            }
          }
        }
        lines.push('');
      }
    }
  }

  // Statistics
  lines.push('\n=== Statistics ===');
  lines.push(`Total pages with annotations: ${pages.length}`);
  lines.push(`Total annotation elements: ${book.totalAnnotations}`);

  const text = lines.join('\n');
  const blob = new Blob([text], { type: 'text/plain' });

  return {
    success: true,
    data: blob,
    filename: filename.replace('.text', '.txt'),
  };
}

/**
 * Export as PDF using jsPDF
 * Creates a properly formatted PDF with annotations
 */
async function exportAsPDF(
  book: AnnotationBook,
  filename: string,
  options: ExportOptions
): Promise<ExportResult> {
  try {
    // Create PDF document
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let yPos = margin;

    // Helper function to add page break if needed
    const checkPageBreak = (neededSpace: number) => {
      if (yPos + neededSpace > pageHeight - margin) {
        doc.addPage();
        yPos = margin;
        return true;
      }
      return false;
    };

    // Helper function to add wrapped text
    const addWrappedText = (
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      fontSize: number,
      color: string = '#000000'
    ): number => {
      doc.setFontSize(fontSize);
      doc.setTextColor(color);
      const lines = doc.splitTextToSize(text, maxWidth);
      const lineHeight = fontSize * 0.5;

      for (const line of lines) {
        checkPageBreak(lineHeight);
        doc.text(line, x, yPos);
        yPos += lineHeight;
      }

      return yPos;
    };

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor('#8B4513');
    doc.text('Annotations', margin, yPos);
    yPos += 12;

    // Subtitle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor('#666666');
    doc.text(`Book: ${book.title || book.bookId}`, margin, yPos);
    yPos += 6;
    doc.text(`Exported: ${new Date().toLocaleString()}`, margin, yPos);
    yPos += 10;

    // Divider line
    doc.setDrawColor('#c4a574');
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Filter pages if range specified
    let pages = book.pages;
    if (options.pageRange) {
      pages = pages.filter(
        (p) =>
          p.pageNumber >= options.pageRange!.start &&
          p.pageNumber <= options.pageRange!.end
      );
    }

    // Sort pages by page number
    pages.sort((a, b) => a.pageNumber - b.pageNumber);

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];

      // Page break for new pages (except first)
      if (i > 0) {
        doc.addPage();
        yPos = margin;
      }

      // Page header
      doc.setFillColor('#f5ebe0');
      doc.roundedRect(margin, yPos - 3, contentWidth, 10, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor('#6B3513');
      doc.text(`Page ${page.pageNumber}`, margin + 5, yPos + 4);
      yPos += 15;

      // Include converted text (handwriting recognitions)
      if (options.includeConvertedText && page.recognitions.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor('#6B3513');
        doc.text('Converted Handwriting', margin, yPos);
        yPos += 8;

        for (const recognition of page.recognitions) {
          if (recognition.recognizedText.trim()) {
            checkPageBreak(30);

            // Recognition box
            doc.setFillColor('#fffbeb');
            doc.setDrawColor('#c4a574');
            doc.setLineWidth(0.3);

            // Calculate text height
            doc.setFontSize(10);
            const textLines = doc.splitTextToSize(recognition.recognizedText, contentWidth - 10);
            const boxHeight = Math.max(20, textLines.length * 5 + 15);

            // Draw box
            doc.roundedRect(margin, yPos - 2, contentWidth, boxHeight, 2, 2, 'FD');

            // Confidence
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8);
            doc.setTextColor('#888888');
            doc.text(`Confidence: ${Math.round(recognition.confidence * 100)}%`, margin + 5, yPos + 4);
            yPos += 8;

            // Recognized text
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.setTextColor('#333333');
            for (const line of textLines) {
              doc.text(line, margin + 5, yPos);
              yPos += 5;
            }

            // Include original handwriting image if available
            if (options.includeHandwriting && recognition.originalImage) {
              try {
                checkPageBreak(60);
                // Add the base64 image
                doc.addImage(
                  recognition.originalImage,
                  'PNG',
                  margin + 5,
                  yPos,
                  Math.min(contentWidth - 10, 80),
                  40,
                  undefined,
                  'FAST'
                );
                yPos += 45;
              } catch {
                // Skip if image can't be added
                console.warn('Failed to add handwriting image to PDF');
              }
            }

            yPos += 8;
          }
        }
      }

      // Include text box annotations
      if (options.includeAnnotations) {
        const textboxes = page.elements.filter((e) => e.type === 'textbox');
        if (textboxes.length > 0) {
          checkPageBreak(20);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(12);
          doc.setTextColor('#6B3513');
          doc.text('Text Notes', margin, yPos);
          yPos += 8;

          for (const tb of textboxes) {
            if (tb.type === 'textbox') {
              checkPageBreak(20);

              // Text box background
              doc.setFillColor('#e8f4f8');
              doc.setDrawColor('#2563eb');
              doc.setLineWidth(0.3);

              doc.setFontSize(10);
              const textLines = doc.splitTextToSize(tb.text, contentWidth - 10);
              const boxHeight = Math.max(15, textLines.length * 5 + 10);

              doc.roundedRect(margin, yPos - 2, contentWidth, boxHeight, 2, 2, 'FD');

              // Text content
              doc.setFont('helvetica', 'normal');
              doc.setTextColor('#333333');
              let textY = yPos + 4;
              for (const line of textLines) {
                doc.text(line, margin + 5, textY);
                textY += 5;
              }

              yPos += boxHeight + 5;
            }
          }
        }

        // Include stroke summary
        const strokes = page.elements.filter((e): e is Stroke => e.type === 'stroke');
        if (strokes.length > 0) {
          checkPageBreak(15);
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(9);
          doc.setTextColor('#888888');
          doc.text(`[${strokes.length} handwritten strokes on this page]`, margin, yPos);
          yPos += 8;
        }
      }
    }

    // Statistics page
    doc.addPage();
    yPos = margin;

    // Stats header
    doc.setFillColor('#2a1810');
    doc.roundedRect(margin, yPos - 5, contentWidth, 50, 5, 5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor('#c4a574');
    doc.text('Statistics', margin + 10, yPos + 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Total pages with annotations: ${pages.length}`, margin + 10, yPos + 22);
    doc.text(`Total annotation elements: ${book.totalAnnotations}`, margin + 10, yPos + 32);

    // Generate PDF blob
    const pdfBlob = doc.output('blob');

    return {
      success: true,
      data: pdfBlob,
      filename,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'PDF generation failed',
      filename,
    };
  }
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Download export result
 */
export function downloadExport(result: ExportResult): void {
  if (!result.success || !result.data) {
    console.error('Cannot download failed export:', result.error);
    return;
  }

  const blob = result.data instanceof Blob ? result.data : new Blob([result.data]);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Export all converted text from all books
 */
export function exportAllConvertedText(): ExportResult {
  const manager = getAnnotationManager();
  const allText: string[] = [];

  const books = Array.from((manager as any).books.values()) as AnnotationBook[];

  for (const book of books) {
    const text = manager.getAllConvertedText(book.bookId);
    if (text.trim()) {
      allText.push(`\n=== ${book.title || book.bookId} ===\n`);
      allText.push(text);
    }
  }

  if (allText.length === 0) {
    return {
      success: false,
      error: 'No converted text found',
      filename: '',
    };
  }

  const content = allText.join('\n\n');
  const blob = new Blob([content], { type: 'text/plain' });
  const filename = `all_converted_text_${new Date().toISOString().split('T')[0]}.txt`;

  return {
    success: true,
    data: blob,
    filename,
  };
}
