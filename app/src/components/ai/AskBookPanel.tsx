'use client';

/**
 * Ask Your Book Panel
 * AI Q&A interface for asking questions about the book content
 *
 * Created: browneyes17 session - Jan 2026
 */

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useTheme } from '@/lib/theme';
import { usePaper } from '@/lib/paper';
import { useTypography } from '@/lib/typography';
import { useAskBook, type QAHistoryItem } from '@/lib/ai/useAskBook';

interface AskBookPanelProps {
  /** Book ID for context */
  bookId: string;
  /** Title of the book */
  bookTitle: string;
  /** Current page content for context */
  pageContent?: string;
  /** Close handler */
  onClose: () => void;
}

export function AskBookPanel({
  bookId,
  bookTitle,
  pageContent,
  onClose,
}: AskBookPanelProps) {
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont } = useTypography();

  // Ask book hook
  const {
    isInitialized,
    isLoading,
    isAnswering,
    error,
    history,
    currentAnswer,
    suggestedQuestions,
    ask,
    clearHistory,
  } = useAskBook({ bookId, autoInitialize: true });

  // Local state
  const [question, setQuestion] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, currentAnswer]);

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isAnswering) return;

    const q = question.trim();
    setQuestion('');

    try {
      await ask(q);
    } catch (err) {
      console.error('Failed to ask:', err);
    }
  };

  // Handle suggested question click
  const handleSuggestionClick = (suggestion: string) => {
    setQuestion(suggestion);
  };

  return (
    <div className="ask-book-panel">
      <div className="panel-overlay" onClick={onClose} />

      <div className="panel-content" style={getPaperStyle()}>
        {/* Header */}
        <div className="panel-header">
          <div className="header-left">
            <Image src="/images/icons/search.png" alt="" width={20} height={20} />
            <h2 style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
              Ask Your Book
            </h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <Image src="/images/icons/close.png" alt="Close" width={24} height={24} />
          </button>
        </div>

        {/* Book context */}
        <div className="book-context" style={{ color: paper.css?.color || theme.colors.text }}>
          <span className="book-title">{bookTitle}</span>
          {!isInitialized && <span className="loading-text">Initializing AI...</span>}
        </div>

        {/* Messages area */}
        <div className="messages-area">
          {/* Empty state with suggestions */}
          {history.length === 0 && !isAnswering && (
            <div className="empty-state">
              <p style={{ color: paper.css?.color || theme.colors.textMuted }}>
                Ask any question about the content you're reading.
              </p>

              {suggestedQuestions.length > 0 && (
                <div className="suggestions">
                  <span className="suggestions-label" style={{ color: theme.colors.accent }}>
                    Try asking:
                  </span>
                  {suggestedQuestions.slice(0, 3).map((suggestion, i) => (
                    <button
                      key={i}
                      className="suggestion-btn"
                      onClick={() => handleSuggestionClick(suggestion)}
                      style={{
                        borderColor: theme.colors.border,
                        color: paper.css?.color || theme.colors.text,
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Q&A History */}
          {history.map((item, index) => (
            <div key={index} className="qa-pair">
              {/* Question */}
              <div className="message user-message">
                <div className="message-bubble user" style={{ background: theme.colors.accent + '22' }}>
                  <span style={{ color: paper.css?.color || theme.colors.text }}>{item.question}</span>
                </div>
              </div>

              {/* Answer */}
              <div className="message ai-message">
                <div className="message-bubble ai" style={{ background: theme.colors.surface }}>
                  <p style={{ color: paper.css?.color || theme.colors.text }}>{item.answer.text}</p>

                  {/* Confidence indicator */}
                  <div className="confidence">
                    <span style={{ color: theme.colors.textMuted }}>
                      Confidence: {Math.round(item.answer.confidence * 100)}%
                    </span>
                  </div>

                  {/* Sources */}
                  {item.answer.sources && item.answer.sources.length > 0 && (
                    <div className="sources">
                      <span className="sources-label" style={{ color: theme.colors.accent }}>
                        Sources:
                      </span>
                      {item.answer.sources.slice(0, 3).map((source, si) => (
                        <div
                          key={si}
                          className="source-item"
                          style={{ borderColor: theme.colors.border }}
                        >
                          <span className="source-text" style={{ color: paper.css?.color || theme.colors.text }}>
                            "{source.excerpt || source.chunk.text.slice(0, 100)}..."
                          </span>
                          <span className="source-meta" style={{ color: theme.colors.textMuted }}>
                            Relevance: {Math.round(source.relevance * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isAnswering && (
            <div className="message ai-message">
              <div className="message-bubble ai loading" style={{ background: theme.colors.surface }}>
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error message */}
        {error && (
          <div className="error-message" style={{ color: '#e74c3c' }}>
            {error.message}
          </div>
        )}

        {/* Input area */}
        <form className="input-area" onSubmit={handleSubmit}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this book..."
            disabled={!isInitialized || isAnswering}
            style={{
              fontFamily: bodyFont.family,
              background: theme.colors.surface,
              color: paper.css?.color || theme.colors.text,
              borderColor: theme.colors.border,
            }}
          />
          <button
            type="submit"
            disabled={!question.trim() || !isInitialized || isAnswering}
            className="send-btn"
            style={{
              background: theme.colors.accent,
              color: theme.colors.primary,
            }}
          >
            <Image src="/images/icons/share.png" alt="Send" width={20} height={20} />
          </button>
        </form>

        {/* Clear history button */}
        {history.length > 0 && (
          <button
            className="clear-btn"
            onClick={clearHistory}
            style={{ color: theme.colors.textMuted }}
          >
            Clear conversation
          </button>
        )}
      </div>

      <style jsx>{`
        .ask-book-panel {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .panel-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
        }

        .panel-content {
          position: relative;
          width: 100%;
          max-width: 600px;
          max-height: 80vh;
          border-radius: 16px 16px 0 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }

        .panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid ${theme.colors.border};
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header-left h2 {
          margin: 0;
          font-size: 18px;
        }

        .close-btn {
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s;
        }

        .close-btn:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        .book-context {
          padding: 8px 20px;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-bottom: 1px solid ${theme.colors.border};
        }

        .book-title {
          font-weight: 500;
        }

        .loading-text {
          font-size: 12px;
          opacity: 0.6;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 16px 20px;
          min-height: 200px;
        }

        .empty-state {
          text-align: center;
          padding: 32px 16px;
        }

        .empty-state p {
          margin-bottom: 16px;
        }

        .suggestions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .suggestions-label {
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .suggestion-btn {
          background: transparent;
          border: 1px solid;
          border-radius: 8px;
          padding: 10px 16px;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
          transition: background 0.2s;
        }

        .suggestion-btn:hover {
          background: rgba(0, 0, 0, 0.05);
        }

        .qa-pair {
          margin-bottom: 16px;
        }

        .message {
          margin-bottom: 8px;
        }

        .user-message {
          display: flex;
          justify-content: flex-end;
        }

        .ai-message {
          display: flex;
          justify-content: flex-start;
        }

        .message-bubble {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 16px;
        }

        .message-bubble.user {
          border-bottom-right-radius: 4px;
        }

        .message-bubble.ai {
          border-bottom-left-radius: 4px;
        }

        .message-bubble p {
          margin: 0;
          line-height: 1.5;
        }

        .confidence {
          font-size: 11px;
          margin-top: 8px;
          opacity: 0.7;
        }

        .sources {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid ${theme.colors.border};
        }

        .sources-label {
          font-size: 12px;
          font-weight: 600;
          display: block;
          margin-bottom: 8px;
        }

        .source-item {
          border: 1px solid;
          border-radius: 8px;
          padding: 8px 12px;
          margin-bottom: 6px;
          font-size: 13px;
        }

        .source-text {
          display: block;
          margin-bottom: 4px;
          font-style: italic;
        }

        .source-meta {
          font-size: 11px;
        }

        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 4px 0;
        }

        .typing-indicator span {
          width: 8px;
          height: 8px;
          background: ${theme.colors.accent};
          border-radius: 50%;
          animation: typing 1.4s infinite ease-in-out;
        }

        .typing-indicator span:nth-child(1) { animation-delay: 0s; }
        .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
        .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-8px); }
        }

        .error-message {
          padding: 8px 20px;
          font-size: 13px;
          text-align: center;
        }

        .input-area {
          display: flex;
          gap: 8px;
          padding: 16px 20px;
          border-top: 1px solid ${theme.colors.border};
        }

        .input-area input {
          flex: 1;
          padding: 12px 16px;
          border: 1px solid;
          border-radius: 24px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }

        .input-area input:focus {
          border-color: ${theme.colors.accent};
        }

        .input-area input::placeholder {
          opacity: 0.5;
        }

        .send-btn {
          width: 44px;
          height: 44px;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s, opacity 0.2s;
        }

        .send-btn:hover:not(:disabled) {
          transform: scale(1.05);
        }

        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .clear-btn {
          background: none;
          border: none;
          font-size: 12px;
          padding: 8px 20px;
          cursor: pointer;
          text-align: center;
          width: 100%;
        }

        .clear-btn:hover {
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .panel-content {
            max-height: 90vh;
            border-radius: 16px 16px 0 0;
          }

          .messages-area {
            min-height: 150px;
          }
        }
      `}</style>
    </div>
  );
}

export default AskBookPanel;
