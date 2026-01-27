'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

interface HandwritingScreenProps {
  onBack?: () => void;
}

type Tool = 'pen' | 'highlighter' | 'eraser';

const PEN_COLORS = [
  { id: 'black', color: '#1a1a1a', label: 'Black' },
  { id: 'blue', color: '#2196F3', label: 'Blue' },
  { id: 'red', color: '#F44336', label: 'Red' },
  { id: 'green', color: '#4CAF50', label: 'Green' },
  { id: 'purple', color: '#9C27B0', label: 'Purple' },
  { id: 'brown', color: '#795548', label: 'Brown' },
  { id: 'orange', color: '#FF9800', label: 'Orange' },
];

const HIGHLIGHT_COLORS = [
  { id: 'yellow', color: 'rgba(255, 235, 59, 0.5)', label: 'Yellow' },
  { id: 'green', color: 'rgba(76, 175, 80, 0.5)', label: 'Green' },
  { id: 'blue', color: 'rgba(33, 150, 243, 0.5)', label: 'Blue' },
  { id: 'pink', color: 'rgba(233, 30, 99, 0.5)', label: 'Pink' },
  { id: 'orange', color: 'rgba(255, 152, 0, 0.5)', label: 'Orange' },
];

export function HandwritingScreen({ onBack }: HandwritingScreenProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const router = useRouter();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<Tool>('pen');
  const [penColor, setPenColor] = useState('#1a1a1a');
  const [highlightColor, setHighlightColor] = useState('rgba(255, 235, 59, 0.5)');
  const [thickness, setThickness] = useState(3);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match display size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Fill with paper color
    ctx.fillStyle = '#F5EBD7';
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, []);

  const getPos = (e: React.TouchEvent | React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: (e as React.MouseEvent).clientX - rect.left,
      y: (e as React.MouseEvent).clientY - rect.top,
    };
  };

  const startDraw = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    setLastPos(getPos(e));
  };

  const draw = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    if (!isDrawing || !lastPos) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pos = getPos(e);

    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(pos.x, pos.y);

    if (tool === 'eraser') {
      ctx.strokeStyle = '#F5EBD7';
      ctx.lineWidth = thickness * 4;
      ctx.globalCompositeOperation = 'source-over';
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = thickness * 6;
      ctx.globalCompositeOperation = 'source-over';
    } else {
      ctx.strokeStyle = penColor;
      ctx.lineWidth = thickness;
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    setLastPos(pos);
  }, [isDrawing, lastPos, tool, penColor, highlightColor, thickness]);

  const stopDraw = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#F5EBD7';
    ctx.fillRect(0, 0, rect.width, rect.height);
  };

  const saveCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `handwriting-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const activeColors = tool === 'highlighter' ? HIGHLIGHT_COLORS : PEN_COLORS;
  const activeColor = tool === 'highlighter' ? highlightColor : penColor;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={onBack || (() => router.back())}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} style={{ transform: 'scaleX(-1)' }} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Handwriting
        </h1>

        <button
          onClick={saveCanvas}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/download.png" alt="Save" width={24} height={24} />
        </button>
      </header>

      {/* Canvas Area */}
      <div className="flex-1 px-3 py-3 flex flex-col min-h-0">
        <canvas
          ref={canvasRef}
          className="flex-1 rounded-xl w-full touch-none"
          style={{
            border: `1px solid ${theme.colors.accent}40`,
            cursor: tool === 'eraser' ? 'cell' : 'crosshair',
          }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>

      {/* Tool Bar */}
      <div
        className="px-3 pb-3 flex flex-col gap-2 flex-shrink-0"
        style={{ background: `${theme.colors.primary}ee` }}
      >
        {/* Tool Selector */}
        <div className="flex items-center gap-2 justify-center">
          <button
            onClick={() => setTool('pen')}
            className="p-2 rounded-full"
            style={{
              background: tool === 'pen' ? theme.colors.accent : `${theme.colors.accent}20`,
            }}
          >
            <Image
              src="/images/icons/ChatGPT Image Jan 15, 2026, 02_40_10 PM.png"
              alt="Pen" width={24} height={24}
            />
          </button>
          <button
            onClick={() => setTool('highlighter')}
            className="p-2 rounded-full"
            style={{
              background: tool === 'highlighter' ? theme.colors.accent : `${theme.colors.accent}20`,
            }}
          >
            <Image
              src="/images/icons/ChatGPT Image Jan 15, 2026, 02_32_55 PM.png"
              alt="Highlighter" width={24} height={24}
            />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className="p-2 rounded-full"
            style={{
              background: tool === 'eraser' ? theme.colors.accent : `${theme.colors.accent}20`,
            }}
          >
            <Image
              src="/images/icons/ChatGPT Image Jan 15, 2026, 02_40_14 PM.png"
              alt="Eraser" width={24} height={24}
            />
          </button>

          <div className="w-px h-6 mx-1" style={{ background: `${theme.colors.accent}30` }} />

          <button
            onClick={clearCanvas}
            className="p-2 rounded-full"
            style={{ background: `${theme.colors.accent}20` }}
          >
            <Image src="/images/icons/close.png" alt="Clear" width={20} height={20} />
          </button>
        </div>

        {/* Color Picker */}
        {tool !== 'eraser' && (
          <div className="flex items-center gap-2 justify-center">
            {activeColors.map(c => (
              <button
                key={c.id}
                onClick={() => tool === 'highlighter' ? setHighlightColor(c.color) : setPenColor(c.color)}
                className="w-7 h-7 rounded-full transition-transform"
                style={{
                  background: c.color,
                  border: activeColor === c.color ? `2px solid ${theme.colors.accent}` : '2px solid transparent',
                  transform: activeColor === c.color ? 'scale(1.2)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        )}

        {/* Thickness Slider */}
        <div className="flex items-center gap-3 px-4">
          <span className="text-xs" style={{ color: theme.colors.text, opacity: 0.6 }}>Thin</span>
          <input
            type="range"
            min="1"
            max="10"
            value={thickness}
            onChange={(e) => setThickness(parseInt(e.target.value))}
            className="range-slider flex-1"
          />
          <span className="text-xs" style={{ color: theme.colors.text, opacity: 0.6 }}>Thick</span>
        </div>
      </div>
    </div>
  );
}
