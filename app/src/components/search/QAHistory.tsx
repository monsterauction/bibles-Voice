/**
 * QAHistory - Display Q&A session history
 * Shows past questions and answers with ability to delete
 *
 * Created: browneyes17 session - Jan 2026
 */

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import type { QAHistoryItem } from '@/lib/ai/useAskBook';

interface QAHistoryProps {
  history: QAHistoryItem[];
  onDeleteItem?: (timestamp: number) => void;
  onClearAll?: () => void;
  onSelectQuestion?: (question: string) => void;
}

export function QAHistory({
  history,
  onDeleteItem,
  onClearAll,
  onSelectQuestion,
}: QAHistoryProps) {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (history.length === 0) {
    return (
      <div
        className="text-center py-8 px-4 rounded-xl"
        style={{
          background: `${theme.colors.primary}60`,
          color: theme.colors.textMuted,
        }}
      >
        <p className="text-sm">No Q&A history yet</p>
        <p className="text-xs mt-1 opacity-70">Ask questions to see them here</p>
      </div>
    );
  }

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isYesterday =
      new Date(now.getTime() - 86400000).toDateString() === date.toDateString();

    if (isToday) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (isYesterday) {
      return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex justify-between items-center px-1 mb-2">
        <h3
          className="text-sm font-semibold"
          style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
        >
          Q&A History ({history.length})
        </h3>
        {onClearAll && history.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs px-2 py-1 rounded"
            style={{
              background: `${theme.colors.accent}20`,
              color: theme.colors.accent,
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {/* History Items (newest first) */}
      {[...history].reverse().map((item, index) => {
        const actualIndex = history.length - 1 - index;
        const isExpanded = expandedIndex === actualIndex;

        return (
          <div
            key={item.timestamp}
            className="rounded-xl overflow-hidden transition-all"
            style={{
              background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
              border: `1px solid ${theme.colors.accent}30`,
            }}
          >
            {/* Question Header */}
            <button
              className="w-full text-left p-3 flex items-start gap-2"
              onClick={() => setExpandedIndex(isExpanded ? null : actualIndex)}
            >
              <span
                className="text-lg mt-0.5"
                style={{ color: theme.colors.accent }}
              >
                Q
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className="font-medium text-sm"
                  style={{ color: theme.colors.text }}
                >
                  {isExpanded ? item.question : truncateText(item.question, 80)}
                </p>
                <p className="text-xs mt-1" style={{ color: theme.colors.textMuted }}>
                  {formatTimestamp(item.timestamp)}
                </p>
              </div>
              <span
                className="text-xs transition-transform"
                style={{
                  color: theme.colors.textMuted,
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              >
                {/* Chevron down */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7 10l5 5 5-5H7z" />
                </svg>
              </span>
            </button>

            {/* Answer (Expanded) */}
            {isExpanded && (
              <div
                className="px-3 pb-3 border-t"
                style={{ borderColor: `${theme.colors.accent}20` }}
              >
                <div className="flex items-start gap-2 mt-2">
                  <span
                    className="text-lg mt-0.5"
                    style={{ color: theme.colors.accent }}
                  >
                    A
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm" style={{ color: theme.colors.text }}>
                      {item.answer.text}
                    </p>

                    {/* Confidence */}
                    {item.answer.confidence > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <div
                          className="h-1.5 flex-1 rounded-full overflow-hidden"
                          style={{ background: `${theme.colors.accent}20` }}
                        >
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${item.answer.confidence * 100}%`,
                              background: item.answer.confidence > 0.7
                                ? '#4ade80'
                                : item.answer.confidence > 0.4
                                ? theme.colors.accent
                                : '#f97316',
                            }}
                          />
                        </div>
                        <span
                          className="text-xs"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {Math.round(item.answer.confidence * 100)}% confident
                        </span>
                      </div>
                    )}

                    {/* Sources */}
                    {item.answer.sources.length > 0 && (
                      <div className="mt-2">
                        <p
                          className="text-xs font-medium mb-1"
                          style={{ color: theme.colors.textMuted }}
                        >
                          Sources:
                        </p>
                        {item.answer.sources.slice(0, 2).map((source, i) => (
                          <p
                            key={i}
                            className="text-xs italic line-clamp-2 mt-1"
                            style={{ color: theme.colors.textMuted }}
                          >
                            "{truncateText(source.excerpt, 100)}"
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 mt-3">
                  {onSelectQuestion && (
                    <button
                      onClick={() => onSelectQuestion(item.question)}
                      className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-1"
                      style={{
                        background: `${theme.colors.accent}20`,
                        color: theme.colors.accent,
                      }}
                    >
                      Ask Again
                    </button>
                  )}
                  {onDeleteItem && (
                    <button
                      onClick={() => onDeleteItem(item.timestamp)}
                      className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-1"
                      style={{
                        background: '#ef444420',
                        color: '#ef4444',
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default QAHistory;
