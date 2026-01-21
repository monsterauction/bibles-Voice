/**
 * AnnotationCanvas Component
 * Canvas overlay for drawing annotations on pages
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

'use client';

import React, {
  useRef,
  useEffect,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  Point,
  Stroke,
  Shape,
  TextBoxAnnotation,
  AnnotationElement,
  PEN_COLORS,
  PEN_THICKNESS,
  PenColor,
  PenThickness,
  PenOpacity,
  AnnotationTool,
  WritingMode,
} from '@/lib/annotations/types';
import { useAnnotations } from '@/lib/annotations';

interface AnnotationCanvasProps {
  bookId: string;
  bookTitle?: string;
  pageId: string;
  pageNumber: number;
  width: number;
  height: number;
  className?: string;
  disabled?: boolean;
  // External tool settings (from toolbar)
  currentTool?: AnnotationTool;
  currentColor?: PenColor;
  currentThickness?: PenThickness;
  currentOpacity?: PenOpacity;
  writingMode?: WritingMode;
  // Palm rejection settings
  palmRejection?: boolean;
  onStrokeComplete?: (stroke: Stroke) => void;
  onShapeComplete?: (shape: Shape) => void;
  onTextBoxAdd?: (textBox: TextBoxAnnotation) => void;
}

export interface AnnotationCanvasRef {
  clearCanvas: () => void;
  exportAsImage: () => string | null;
  getElements: () => AnnotationElement[];
}

export const AnnotationCanvas = forwardRef<AnnotationCanvasRef, AnnotationCanvasProps>(
  function AnnotationCanvas(
    {
      bookId,
      bookTitle,
      pageId,
      pageNumber,
      width,
      height,
      className = '',
      disabled = false,
      // External tool settings (from toolbar) - these override internal state
      currentTool: propTool,
      currentColor: propColor,
      currentThickness: propThickness,
      currentOpacity: propOpacity,
      writingMode: propWritingMode,
      palmRejection = true, // Default enabled
      onStrokeComplete,
      onShapeComplete,
      onTextBoxAdd,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const [shapeStartPoint, setShapeStartPoint] = useState<Point | null>(null);

    // Palm rejection state - tracks when stylus (pen) is actively being used
    const [stylusActive, setStylusActive] = useState(false);
    const stylusTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const {
      state,
      currentPage,
      currentStrokePoints,
      startStroke,
      continueStroke,
      endStroke,
      addShape,
      addTextBox,
      eraseAtPoint,
      setTool,
      setPenColor,
      setPenThickness,
      setPenOpacity,
      setWritingMode,
    } = useAnnotations({
      bookId,
      bookTitle,
      pageId,
      pageNumber,
    });

    // Use props if provided, otherwise fall back to internal state
    const activeTool = propTool ?? state.activeTool;
    const penColor = propColor ?? state.penColor;
    const penThickness = propThickness ?? state.penThickness;
    const penOpacity = propOpacity ?? state.penOpacity;
    const writingMode = propWritingMode ?? state.writingMode;

    // Sync internal state with props when they change
    useEffect(() => {
      if (propTool && propTool !== state.activeTool) {
        setTool(propTool);
      }
    }, [propTool, state.activeTool, setTool]);

    useEffect(() => {
      if (propColor && propColor !== state.penColor) {
        setPenColor(propColor);
      }
    }, [propColor, state.penColor, setPenColor]);

    useEffect(() => {
      if (propThickness && propThickness !== state.penThickness) {
        setPenThickness(propThickness);
      }
    }, [propThickness, state.penThickness, setPenThickness]);

    useEffect(() => {
      if (propOpacity && propOpacity !== state.penOpacity) {
        setPenOpacity(propOpacity);
      }
    }, [propOpacity, state.penOpacity, setPenOpacity]);

    useEffect(() => {
      if (propWritingMode && propWritingMode !== state.writingMode) {
        setWritingMode(propWritingMode);
      }
    }, [propWritingMode, state.writingMode, setWritingMode]);

    // Cleanup stylus timeout on unmount
    useEffect(() => {
      return () => {
        if (stylusTimeoutRef.current) {
          clearTimeout(stylusTimeoutRef.current);
        }
      };
    }, []);

    // Initialize canvas
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Set canvas size
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      contextRef.current = ctx;

      // Draw existing annotations
      redrawCanvas();
    }, [width, height]);

    // Redraw when page annotations change
    useEffect(() => {
      redrawCanvas();
    }, [currentPage?.elements, currentStrokePoints]);

    /**
     * Clear and redraw the canvas
     */
    const redrawCanvas = useCallback(() => {
      const ctx = contextRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) return;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw existing elements
      if (currentPage?.elements) {
        for (const element of currentPage.elements) {
          drawElement(ctx, element);
        }
      }

      // Draw current stroke preview
      if (currentStrokePoints.length > 1) {
        drawStrokePreview(ctx, currentStrokePoints);
      }
    }, [currentPage, currentStrokePoints, width, height]);

    /**
     * Draw a single element
     */
    const drawElement = (ctx: CanvasRenderingContext2D, element: AnnotationElement) => {
      switch (element.type) {
        case 'stroke':
          drawStroke(ctx, element as Stroke);
          break;
        case 'circle':
        case 'rectangle':
          drawShape(ctx, element as Shape);
          break;
        case 'textbox':
          drawTextBox(ctx, element as TextBoxAnnotation);
          break;
      }
    };

    /**
     * Draw a stroke
     */
    const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
      if (stroke.points.length < 2) return;

      ctx.save();
      ctx.globalAlpha = stroke.style.opacity / 100;
      ctx.strokeStyle = stroke.style.color;
      ctx.lineWidth = stroke.style.thickness;

      // Highlighter uses different composite mode
      if (stroke.style.tool === 'highlighter') {
        ctx.globalCompositeOperation = 'multiply';
        ctx.lineWidth = stroke.style.thickness * 4;
        ctx.globalAlpha = 0.3;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

      // Draw smooth curve through points
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const xc = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
        const yc = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
        ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, xc, yc);
      }

      // Last point
      const lastPoint = stroke.points[stroke.points.length - 1];
      ctx.lineTo(lastPoint.x, lastPoint.y);
      ctx.stroke();

      ctx.restore();
    };

    /**
     * Draw stroke preview (current drawing)
     */
    const drawStrokePreview = (ctx: CanvasRenderingContext2D, points: Point[]) => {
      if (points.length < 2) return;

      ctx.save();
      ctx.globalAlpha = penOpacity / 100;
      ctx.strokeStyle = PEN_COLORS[penColor];
      ctx.lineWidth = PEN_THICKNESS[penThickness];

      if (activeTool === 'highlighter') {
        ctx.globalCompositeOperation = 'multiply';
        ctx.lineWidth = PEN_THICKNESS[penThickness] * 4;
        ctx.globalAlpha = 0.3;
      }

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }

      const lastPoint = points[points.length - 1];
      ctx.lineTo(lastPoint.x, lastPoint.y);
      ctx.stroke();

      ctx.restore();
    };

    /**
     * Draw a shape
     */
    const drawShape = (ctx: CanvasRenderingContext2D, shape: Shape) => {
      ctx.save();
      ctx.globalAlpha = shape.style.opacity / 100;
      ctx.strokeStyle = shape.style.color;
      ctx.lineWidth = shape.style.thickness;

      const width = shape.endPoint.x - shape.startPoint.x;
      const height = shape.endPoint.y - shape.startPoint.y;

      ctx.beginPath();
      if (shape.type === 'rectangle') {
        ctx.rect(shape.startPoint.x, shape.startPoint.y, width, height);
      } else if (shape.type === 'circle') {
        const radiusX = Math.abs(width) / 2;
        const radiusY = Math.abs(height) / 2;
        const centerX = shape.startPoint.x + width / 2;
        const centerY = shape.startPoint.y + height / 2;
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
      }

      if (shape.style.fill) {
        ctx.fillStyle = shape.style.color;
        ctx.fill();
      }
      ctx.stroke();

      ctx.restore();
    };

    /**
     * Draw a text box
     */
    const drawTextBox = (ctx: CanvasRenderingContext2D, textBox: TextBoxAnnotation) => {
      ctx.save();

      // Draw background if set
      if (textBox.style.backgroundColor) {
        ctx.fillStyle = textBox.style.backgroundColor;
        ctx.fillRect(
          textBox.position.x,
          textBox.position.y,
          textBox.width,
          textBox.height
        );
      }

      // Draw border
      ctx.strokeStyle = textBox.style.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        textBox.position.x,
        textBox.position.y,
        textBox.width,
        textBox.height
      );

      // Draw text
      ctx.fillStyle = textBox.style.color;
      ctx.font = `${textBox.style.fontSize}px ${textBox.style.fontFamily}`;
      ctx.textBaseline = 'top';

      // Word wrap
      const words = textBox.text.split(' ');
      let line = '';
      let y = textBox.position.y + 5;
      const maxWidth = textBox.width - 10;
      const lineHeight = textBox.style.fontSize * 1.2;

      for (const word of words) {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line, textBox.position.x + 5, y);
          line = word + ' ';
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, textBox.position.x + 5, y);

      ctx.restore();
    };

    /**
     * Get pointer position relative to canvas
     */
    const getPointerPosition = (e: React.PointerEvent): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        pressure: e.pressure || 0.5,
      };
    };

    /**
     * Check if input should be rejected (palm rejection)
     * Returns true if the input should be ignored
     */
    const shouldRejectInput = (e: React.PointerEvent): boolean => {
      if (!palmRejection) return false;

      // pointerType: 'mouse', 'pen' (stylus), or 'touch'
      const isStylus = e.pointerType === 'pen';
      const isTouch = e.pointerType === 'touch';

      if (isStylus) {
        // Stylus input detected - mark as active and clear any timeout
        setStylusActive(true);
        if (stylusTimeoutRef.current) {
          clearTimeout(stylusTimeoutRef.current);
          stylusTimeoutRef.current = null;
        }
        return false; // Accept stylus input
      }

      if (isTouch && stylusActive) {
        // Touch input while stylus is active - reject (it's probably a palm)
        return true;
      }

      // Mouse or touch without active stylus - accept
      return false;
    };

    /**
     * Handle pointer down
     */
    const handlePointerDown = (e: React.PointerEvent) => {
      if (disabled || writingMode === 'locked') return;

      // Palm rejection check
      if (shouldRejectInput(e)) return;

      const point = getPointerPosition(e);

      if (activeTool === 'pen' || activeTool === 'highlighter' || activeTool === 'underline') {
        startStroke(point);
      } else if (activeTool === 'circle' || activeTool === 'rectangle') {
        setShapeStartPoint(point);
      } else if (activeTool === 'textbox') {
        const text = prompt('Enter text:');
        if (text) {
          const textBox = addTextBox(point, text);
          if (textBox && onTextBoxAdd) {
            onTextBoxAdd(textBox);
          }
        }
      } else if (activeTool === 'eraser') {
        eraseAtPoint(point, 20);
      }
    };

    /**
     * Handle pointer move
     */
    const handlePointerMove = (e: React.PointerEvent) => {
      if (disabled || writingMode === 'locked') return;

      // Palm rejection check for move events
      if (shouldRejectInput(e)) return;

      const point = getPointerPosition(e);

      if (state.isDrawing) {
        continueStroke(point);
        // Immediate visual feedback
        requestAnimationFrame(redrawCanvas);
      } else if (activeTool === 'eraser' && e.buttons === 1) {
        eraseAtPoint(point, 20);
      }
    };

    /**
     * Handle pointer up
     */
    const handlePointerUp = (e: React.PointerEvent) => {
      if (disabled) return;

      const point = getPointerPosition(e);

      // If stylus is lifted, set timeout to deactivate stylus mode
      // This allows touch input after a brief delay when stylus is put away
      if (e.pointerType === 'pen' && palmRejection) {
        // Clear any existing timeout
        if (stylusTimeoutRef.current) {
          clearTimeout(stylusTimeoutRef.current);
        }
        // Deactivate stylus mode after 500ms of inactivity
        stylusTimeoutRef.current = setTimeout(() => {
          setStylusActive(false);
          stylusTimeoutRef.current = null;
        }, 500);
      }

      if (state.isDrawing) {
        const stroke = endStroke();
        if (stroke && onStrokeComplete) {
          onStrokeComplete(stroke);
        }
      } else if (shapeStartPoint && (activeTool === 'circle' || activeTool === 'rectangle')) {
        const shape = addShape(shapeStartPoint, point);
        if (shape && onShapeComplete) {
          onShapeComplete(shape);
        }
        setShapeStartPoint(null);
      }
    };

    /**
     * Handle pointer leave
     */
    const handlePointerLeave = () => {
      if (state.isDrawing) {
        const stroke = endStroke();
        if (stroke && onStrokeComplete) {
          onStrokeComplete(stroke);
        }
      }
      setShapeStartPoint(null);
    };

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      clearCanvas: () => {
        const ctx = contextRef.current;
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
        }
      },
      exportAsImage: () => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        return canvas.toDataURL('image/png');
      },
      getElements: () => {
        return currentPage?.elements || [];
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        className={`annotation-canvas ${className}`}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          touchAction: 'none', // Prevent browser handling of touch
          cursor: getCursorForTool(activeTool),
          pointerEvents: disabled ? 'none' : 'auto',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />
    );
  }
);

/**
 * Get cursor style for current tool
 */
function getCursorForTool(tool: string): string {
  switch (tool) {
    case 'pen':
    case 'highlighter':
    case 'underline':
      return 'crosshair';
    case 'eraser':
      return 'cell';
    case 'textbox':
      return 'text';
    case 'select':
      return 'default';
    case 'circle':
    case 'rectangle':
      return 'crosshair';
    default:
      return 'default';
  }
}
