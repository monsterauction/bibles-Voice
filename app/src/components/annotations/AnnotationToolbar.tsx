/**
 * AnnotationToolbar Component
 * Toolbar for annotation tools, colors, and settings
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 10: Handwriting & Annotations
 */

'use client';

import React, { useState } from 'react';
import {
  AnnotationTool,
  PenColor,
  PenThickness,
  PenOpacity,
  WritingMode,
  PEN_COLORS,
  PEN_THICKNESS,
} from '@/lib/annotations/types';
import { useAnnotations } from '@/lib/annotations';

interface AnnotationToolbarProps {
  bookId: string;
  pageId: string;
  pageNumber: number;
  position?: 'top' | 'bottom' | 'left' | 'right';
  compact?: boolean;
  onConvertClick?: () => void;
  onClearClick?: () => void;
  onExportClick?: () => void;
  className?: string;
}

export function AnnotationToolbar({
  bookId,
  pageId,
  pageNumber,
  position = 'bottom',
  compact = false,
  onConvertClick,
  onClearClick,
  onExportClick,
  className = '',
}: AnnotationToolbarProps) {
  const {
    state,
    setTool,
    setPenColor,
    setPenThickness,
    setPenOpacity,
    setWritingMode,
    undo,
    redo,
    clearPage,
  } = useAnnotations({
    bookId,
    pageId,
    pageNumber,
  });

  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showThicknessPicker, setShowThicknessPicker] = useState(false);
  const [showModePicker, setShowModePicker] = useState(false);

  const tools: { tool: AnnotationTool; icon: string; label: string }[] = [
    { tool: 'pen', icon: '/images/icons/edit.png', label: 'Pen' },
    { tool: 'highlighter', icon: '/images/icons/highlighter.png', label: 'Highlighter' },
    { tool: 'underline', icon: '/images/icons/underline.png', label: 'Underline' },
    { tool: 'circle', icon: '/images/icons/circle.png', label: 'Circle' },
    { tool: 'rectangle', icon: '/images/icons/rectangle.png', label: 'Rectangle' },
    { tool: 'textbox', icon: '/images/icons/journal.png', label: 'Text Box' },
    { tool: 'eraser', icon: '/images/icons/eraser.png', label: 'Eraser' },
    { tool: 'select', icon: '/images/icons/cursor.png', label: 'Select' },
  ];

  const colors: { color: PenColor; hex: string }[] = [
    { color: 'black', hex: PEN_COLORS.black },
    { color: 'blue', hex: PEN_COLORS.blue },
    { color: 'red', hex: PEN_COLORS.red },
    { color: 'green', hex: PEN_COLORS.green },
    { color: 'purple', hex: PEN_COLORS.purple },
    { color: 'brown', hex: PEN_COLORS.brown },
    { color: 'orange', hex: PEN_COLORS.orange },
  ];

  const thicknesses: { thickness: PenThickness; label: string; value: number }[] = [
    { thickness: 'thin', label: 'Thin', value: PEN_THICKNESS.thin },
    { thickness: 'medium', label: 'Medium', value: PEN_THICKNESS.medium },
    { thickness: 'thick', label: 'Thick', value: PEN_THICKNESS.thick },
  ];

  const opacities: PenOpacity[] = [100, 75, 50];

  const writingModes: { mode: WritingMode; label: string }[] = [
    { mode: 'fullPage', label: 'Full Page' },
    { mode: 'marginsOnly', label: 'Margins Only' },
    { mode: 'highlightOnly', label: 'Highlight Only' },
    { mode: 'locked', label: 'Locked' },
  ];

  const handleClearPage = () => {
    const count = clearPage();
    if (count > 0 && onClearClick) {
      onClearClick();
    }
  };

  const positionClasses = {
    top: 'flex-row top-0 left-0 right-0',
    bottom: 'flex-row bottom-0 left-0 right-0',
    left: 'flex-col top-0 left-0 bottom-0',
    right: 'flex-col top-0 right-0 bottom-0',
  };

  return (
    <div
      className={`annotation-toolbar fixed ${positionClasses[position]} z-50 bg-[#2a1810]/95 backdrop-blur-sm border-[#c4a574] flex items-center gap-1 p-2 ${className}`}
      style={{
        borderWidth: position === 'top' || position === 'left' ? '0 0 2px 0' : '2px 0 0 0',
      }}
    >
      {/* Tool Selection */}
      <div className="flex items-center gap-1 border-r border-[#c4a574]/30 pr-2 mr-2">
        {tools.map(({ tool, icon, label }) => (
          <button
            key={tool}
            onClick={() => setTool(tool)}
            className={`p-2 rounded transition-colors ${
              state.activeTool === tool
                ? 'bg-[#c4a574] text-[#1a0f0a]'
                : 'hover:bg-[#c4a574]/20 text-[#c4a574]'
            }`}
            title={label}
          >
            <img
              src={icon}
              alt={label}
              className="w-5 h-5"
              style={{ filter: state.activeTool === tool ? 'invert(1) brightness(0.2)' : 'none' }}
            />
          </button>
        ))}
      </div>

      {/* Color Picker */}
      <div className="relative">
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="p-2 rounded hover:bg-[#c4a574]/20 flex items-center gap-1"
          title="Color"
        >
          <div
            className="w-5 h-5 rounded-full border-2 border-[#c4a574]"
            style={{ backgroundColor: PEN_COLORS[state.penColor] }}
          />
        </button>
        {showColorPicker && (
          <div className="absolute bottom-full left-0 mb-2 bg-[#2a1810] border border-[#c4a574] rounded-lg p-2 flex gap-1">
            {colors.map(({ color, hex }) => (
              <button
                key={color}
                onClick={() => {
                  setPenColor(color);
                  setShowColorPicker(false);
                }}
                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                  state.penColor === color ? 'border-white' : 'border-transparent'
                }`}
                style={{ backgroundColor: hex }}
                title={color}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thickness Picker */}
      <div className="relative">
        <button
          onClick={() => setShowThicknessPicker(!showThicknessPicker)}
          className="p-2 rounded hover:bg-[#c4a574]/20 flex items-center gap-1"
          title="Thickness"
        >
          <div className="flex items-center justify-center w-5 h-5">
            <div
              className="bg-[#c4a574] rounded-full"
              style={{
                width: PEN_THICKNESS[state.penThickness] * 2,
                height: PEN_THICKNESS[state.penThickness] * 2,
              }}
            />
          </div>
        </button>
        {showThicknessPicker && (
          <div className="absolute bottom-full left-0 mb-2 bg-[#2a1810] border border-[#c4a574] rounded-lg p-2 flex gap-2">
            {thicknesses.map(({ thickness, label, value }) => (
              <button
                key={thickness}
                onClick={() => {
                  setPenThickness(thickness);
                  setShowThicknessPicker(false);
                }}
                className={`flex items-center justify-center w-8 h-8 rounded transition-colors ${
                  state.penThickness === thickness
                    ? 'bg-[#c4a574] text-[#1a0f0a]'
                    : 'hover:bg-[#c4a574]/20'
                }`}
                title={label}
              >
                <div
                  className={`rounded-full ${
                    state.penThickness === thickness ? 'bg-[#1a0f0a]' : 'bg-[#c4a574]'
                  }`}
                  style={{ width: value * 2, height: value * 2 }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Opacity Slider */}
      {!compact && (
        <div className="flex items-center gap-1 px-2 border-l border-[#c4a574]/30 ml-1">
          <span className="text-[#c4a574] text-xs">Opacity:</span>
          <select
            value={state.penOpacity}
            onChange={(e) => setPenOpacity(Number(e.target.value) as PenOpacity)}
            className="bg-[#1a0f0a] text-[#c4a574] border border-[#c4a574] rounded px-1 py-0.5 text-xs"
          >
            {opacities.map((opacity) => (
              <option key={opacity} value={opacity}>
                {opacity}%
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Writing Mode */}
      <div className="relative">
        <button
          onClick={() => setShowModePicker(!showModePicker)}
          className="p-2 rounded hover:bg-[#c4a574]/20 text-[#c4a574] text-xs"
          title="Writing Mode"
        >
          Mode: {state.writingMode}
        </button>
        {showModePicker && (
          <div className="absolute bottom-full left-0 mb-2 bg-[#2a1810] border border-[#c4a574] rounded-lg p-2 flex flex-col gap-1">
            {writingModes.map(({ mode, label }) => (
              <button
                key={mode}
                onClick={() => {
                  setWritingMode(mode);
                  setShowModePicker(false);
                }}
                className={`px-3 py-1 rounded text-xs transition-colors ${
                  state.writingMode === mode
                    ? 'bg-[#c4a574] text-[#1a0f0a]'
                    : 'hover:bg-[#c4a574]/20 text-[#c4a574]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="h-6 w-px bg-[#c4a574]/30 mx-2" />

      {/* Undo/Redo */}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={!state.canUndo}
          className={`p-2 rounded transition-colors ${
            state.canUndo
              ? 'hover:bg-[#c4a574]/20 text-[#c4a574]'
              : 'opacity-50 cursor-not-allowed text-[#c4a574]/50'
          }`}
          title="Undo"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
            />
          </svg>
        </button>
        <button
          onClick={redo}
          disabled={!state.canRedo}
          className={`p-2 rounded transition-colors ${
            state.canRedo
              ? 'hover:bg-[#c4a574]/20 text-[#c4a574]'
              : 'opacity-50 cursor-not-allowed text-[#c4a574]/50'
          }`}
          title="Redo"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
            />
          </svg>
        </button>
      </div>

      {/* Actions */}
      {!compact && (
        <div className="flex items-center gap-1 ml-auto">
          {onConvertClick && (
            <button
              onClick={onConvertClick}
              className="px-3 py-1.5 rounded bg-[#c4a574]/20 hover:bg-[#c4a574]/30 text-[#c4a574] text-xs transition-colors"
              title="Convert Handwriting to Text"
            >
              Convert
            </button>
          )}
          <button
            onClick={handleClearPage}
            className="px-3 py-1.5 rounded bg-red-900/20 hover:bg-red-900/30 text-red-400 text-xs transition-colors"
            title="Clear All Annotations"
          >
            Clear
          </button>
          {onExportClick && (
            <button
              onClick={onExportClick}
              className="px-3 py-1.5 rounded bg-[#c4a574]/20 hover:bg-[#c4a574]/30 text-[#c4a574] text-xs transition-colors"
              title="Export"
            >
              Export
            </button>
          )}
        </div>
      )}
    </div>
  );
}
