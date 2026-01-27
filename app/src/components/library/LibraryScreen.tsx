'use client';

/**
 * BiblesVoice Library Screen
 * Book collection with themed styling
 */

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';
import { TabBar } from '@/components/ui/TabBar';
import { HamburgerMenu } from '@/components/ui/HamburgerMenu';
import { useToast } from '@/components/ui/Toast';

interface LocalBook {
  id: string;
  title: string;
  content: string;
  addedAt: Date;
  currentPage: number;
  totalPages: number;
  author?: string;
  coverUrl?: string;
}

interface LibraryScreenProps {
  books: LocalBook[];
  onAddBook: (book: LocalBook) => void;
  onDeleteBook: (id: string) => void;
  onOpenBook: (book: LocalBook) => void;
  isLoading?: boolean;
  canUpload?: boolean;
  onUpgradeClick?: () => void;
}

export function LibraryScreen({
  books,
  onAddBook,
  onDeleteBook,
  onOpenBook,
  isLoading = false,
  canUpload = true,
  onUpgradeClick,
}: LibraryScreenProps) {
  const router = useRouter();
  const { theme } = useTheme();
  const { headingFont, bodyFont } = useTypography();
  const { showToast } = useToast();

  const [showMenu, setShowMenu] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [pasteTitle, setPasteTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!canUpload) {
      onUpgradeClick?.();
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setUploadProgress(null);

    try {
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.epub')) {
        setUploadProgress('Parsing EPUB file...');
        const { parseEPUB, epubToLibraryBook } = await import('@/lib/epub');
        const epubBook = await parseEPUB(file, {
          onProgress: (progress) => setUploadProgress(progress.status),
        });
        onAddBook(epubToLibraryBook(epubBook) as LocalBook);
      } else if (fileName.endsWith('.pdf')) {
        setUploadProgress('Loading PDF parser...');
        const { parsePDF, pdfToLibraryBook } = await import('@/lib/pdf');
        setUploadProgress('Parsing PDF file...');
        const pdfBook = await parsePDF(file, {
          onProgress: (progress) => setUploadProgress(progress.status),
        });
        onAddBook(pdfToLibraryBook(pdfBook) as LocalBook);
      } else {
        const text = await file.text();
        const wordsPerPage = 300;
        const words = text.split(/\s+/).length;
        const totalPages = Math.ceil(words / wordsPerPage) || 1;

        onAddBook({
          id: crypto.randomUUID(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          content: text,
          addedAt: new Date(),
          currentPage: 1,
          totalPages,
        });
      }
    } catch (error) {
      console.error('Error reading file:', error);
      showToast('Failed to read file. Please try again.', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle pasted text
  const handlePasteSubmit = () => {
    if (!canUpload) {
      onUpgradeClick?.();
      setShowPasteModal(false);
      return;
    }

    if (!pastedText.trim() || !pasteTitle.trim()) {
      showToast('Please enter both a title and content.', 'error');
      return;
    }

    const wordsPerPage = 300;
    const words = pastedText.split(/\s+/).length;
    const totalPages = Math.ceil(words / wordsPerPage) || 1;

    onAddBook({
      id: crypto.randomUUID(),
      title: pasteTitle.trim(),
      content: pastedText.trim(),
      addedAt: new Date(),
      currentPage: 1,
      totalPages,
    });

    setPastedText('');
    setPasteTitle('');
    setShowPasteModal(false);
  };

  if (isLoading) {
    return (
      <div
        className="library-loading"
        style={{ background: theme.colors.surface }}
      >
        <div style={{ color: theme.colors.primary }}>Loading...</div>
      </div>
    );
  }

  return (
    <div
      className="library-screen"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
      }}
    >
      {/* Header */}
      <header className="library-header">
        <button className="menu-btn" onClick={() => setShowMenu(true)}>
          <Image src="/images/icons/menu.png" alt="Menu" width={24} height={24} />
        </button>

        <h1 style={{ fontFamily: headingFont.family, color: theme.colors.primary }}>
          My Library
        </h1>

        <button className="search-btn" onClick={() => router.push('/search')}>
          <Image src="/images/icons/search.png" alt="Search" width={24} height={24} />
        </button>
      </header>

      {/* Quick Nav */}
      <nav className="quick-nav">
        <button
          className="nav-pill active"
          style={{ background: theme.colors.primary, color: theme.colors.surface }}
        >
          All Books
        </button>
        <button
          className="nav-pill"
          onClick={() => router.push('/bible')}
          style={{ color: theme.colors.text }}
        >
          Bibles
        </button>
        <button
          className="nav-pill"
          onClick={() => router.push('/scanner')}
          style={{ color: theme.colors.text }}
        >
          Scanner
        </button>
      </nav>

      {/* Add Book Section */}
      <section className="add-section">
        <div className="add-buttons">
          <label
            className="add-btn"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.secondary}, ${theme.colors.surface})`,
              borderColor: theme.colors.primary,
              color: theme.colors.text,
            }}
          >
            <Image src="/images/icons/download.png" alt="Upload" width={20} height={20} />
            <span>{isUploading ? uploadProgress || 'Uploading...' : 'Upload Book'}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.epub,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>

          <button
            className="add-btn"
            onClick={() => setShowPasteModal(true)}
            style={{
              background: `linear-gradient(135deg, ${theme.colors.secondary}, ${theme.colors.surface})`,
              borderColor: theme.colors.primary,
              color: theme.colors.text,
            }}
          >
            <Image src="/images/icons/edit.png" alt="Paste" width={20} height={20} />
            <span>Paste Text</span>
          </button>
        </div>

        {!canUpload && (
          <button
            className="upgrade-banner"
            onClick={onUpgradeClick}
            style={{
              background: `linear-gradient(135deg, ${theme.colors.primary}22, ${theme.colors.primary}11)`,
              borderColor: theme.colors.primary,
            }}
          >
            <Image src="/images/icons/unlock.png" alt="Upgrade" width={16} height={16} />
            <span style={{ color: theme.colors.primary }}>
              Upgrade to Pro to upload books
            </span>
          </button>
        )}
      </section>

      {/* Books Grid */}
      <main className="books-grid">
        {books.length === 0 ? (
          <div className="empty-state">
            <Image src="/images/icons/library.png" alt="Library" width={64} height={64} />
            <p style={{ color: theme.colors.text }}>Your library is empty</p>
            <span style={{ color: theme.colors.textMuted }}>
              Upload a book or paste text to get started
            </span>
          </div>
        ) : (
          books.map((book) => (
            <div
              key={book.id}
              className="book-card"
              onClick={() => onOpenBook(book)}
              style={{
                background: `linear-gradient(135deg, ${theme.colors.secondary}, ${theme.colors.surface})`,
                borderColor: `${theme.colors.primary}66`,
              }}
            >
              {/* Book spine */}
              <div
                className="book-spine"
                style={{ background: theme.colors.surface }}
              />

              <div className="book-content">
                <h3
                  style={{
                    fontFamily: bodyFont.family,
                    color: theme.colors.text,
                  }}
                >
                  {book.title}
                </h3>

                {book.author && (
                  <p className="book-author" style={{ color: theme.colors.textMuted }}>
                    by {book.author}
                  </p>
                )}

                <p className="book-pages" style={{ color: theme.colors.textMuted }}>
                  {book.totalPages} pages
                </p>

                {/* Progress bar */}
                <div className="progress-track" style={{ background: theme.colors.surface }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${(book.currentPage / book.totalPages) * 100}%`,
                      background: `linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.primary}cc)`,
                    }}
                  />
                </div>
                <p className="progress-text" style={{ color: theme.colors.textMuted }}>
                  Page {book.currentPage} of {book.totalPages}
                </p>
              </div>

              {/* Delete button */}
              <button
                className="delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Remove this book from your library?')) {
                    onDeleteBook(book.id);
                  }
                }}
              >
                <Image src="/images/icons/trash.png" alt="Delete" width={16} height={16} />
              </button>
            </div>
          ))
        )}
      </main>

      {/* Tab Bar */}
      <TabBar activeTab="library" />

      {/* Hamburger Menu */}
      <HamburgerMenu isOpen={showMenu} onClose={() => setShowMenu(false)} />

      {/* Paste Modal */}
      {showPasteModal && (
        <div className="modal-overlay">
          <div
            className="paste-modal"
            style={{
              background: theme.colors.surface,
              borderColor: theme.colors.primary,
            }}
          >
            <div className="modal-header">
              <h2 style={{ color: theme.colors.primary, fontFamily: headingFont.family }}>
                Add Text
              </h2>
              <button onClick={() => setShowPasteModal(false)}>
                <Image src="/images/icons/close.png" alt="Close" width={24} height={24} />
              </button>
            </div>

            <div className="modal-body">
              <label style={{ color: theme.colors.text }}>Title</label>
              <input
                type="text"
                value={pasteTitle}
                onChange={(e) => setPasteTitle(e.target.value)}
                placeholder="Enter a title"
                style={{
                  background: theme.colors.surfaceAlt,
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                }}
              />

              <label style={{ color: theme.colors.text }}>Content</label>
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste your text here..."
                rows={10}
                style={{
                  background: theme.colors.surfaceAlt,
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                }}
              />
            </div>

            <div className="modal-footer">
              <button
                className="cancel-btn"
                onClick={() => {
                  setShowPasteModal(false);
                  setPastedText('');
                  setPasteTitle('');
                }}
                style={{ color: theme.colors.text, borderColor: theme.colors.border }}
              >
                Cancel
              </button>
              <button
                className="submit-btn"
                onClick={handlePasteSubmit}
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.primary}cc)`,
                  color: theme.colors.surface,
                }}
              >
                Add to Library
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .library-screen {
          min-height: 100vh;
          padding-bottom: 80px;
        }

        .library-loading {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .library-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 100%);
        }

        .library-header h1 {
          font-size: 20px;
          margin: 0;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }

        .menu-btn, .search-btn {
          width: 40px;
          height: 40px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .quick-nav {
          display: flex;
          gap: 8px;
          padding: 8px 16px;
          overflow-x: auto;
        }

        .nav-pill {
          padding: 8px 16px;
          border-radius: 20px;
          border: none;
          background: rgba(255,255,255,0.1);
          font-family: var(--font-ui);
          font-size: 13px;
          cursor: pointer;
          white-space: nowrap;
        }

        .nav-pill.active {
          font-weight: 600;
        }

        .add-section {
          padding: 16px;
        }

        .add-buttons {
          display: flex;
          gap: 12px;
        }

        .add-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 16px;
          border-radius: 8px;
          border: 1px solid;
          cursor: pointer;
          font-family: var(--font-ui);
          font-size: 14px;
        }

        .add-btn input {
          display: none;
        }

        .upgrade-banner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 12px;
          margin-top: 12px;
          border-radius: 8px;
          border: 1px dashed;
          background: none;
          cursor: pointer;
          font-size: 13px;
        }

        .books-grid {
          padding: 0 16px 16px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 16px;
          text-align: center;
          opacity: 0.8;
        }

        .empty-state p {
          margin: 16px 0 4px;
          font-size: 18px;
        }

        .empty-state span {
          font-size: 14px;
        }

        .book-card {
          position: relative;
          border-radius: 8px;
          border: 1px solid;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .book-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }

        .book-spine {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 8px;
          box-shadow: inset -2px 0 4px rgba(0,0,0,0.2);
        }

        .book-content {
          padding: 16px 16px 16px 20px;
        }

        .book-content h3 {
          font-size: 16px;
          margin: 0 0 4px;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .book-author {
          font-size: 12px;
          font-style: italic;
          margin: 0 0 8px;
        }

        .book-pages {
          font-size: 12px;
          margin: 0 0 12px;
        }

        .progress-track {
          height: 4px;
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.3s;
        }

        .progress-text {
          font-size: 11px;
          margin: 6px 0 0;
        }

        .delete-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          background: rgba(0,0,0,0.5);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .book-card:hover .delete-btn {
          opacity: 1;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 16px;
        }

        .paste-modal {
          width: 100%;
          max-width: 500px;
          border-radius: 12px;
          border: 2px solid;
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .modal-header h2 {
          margin: 0;
          font-size: 20px;
        }

        .modal-header button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
        }

        .modal-body {
          padding: 16px;
        }

        .modal-body label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .modal-body input,
        .modal-body textarea {
          width: 100%;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid;
          font-family: inherit;
          font-size: 14px;
          margin-bottom: 16px;
        }

        .modal-body textarea {
          resize: none;
        }

        .modal-footer {
          display: flex;
          gap: 12px;
          padding: 16px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .cancel-btn {
          flex: 1;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid;
          background: none;
          cursor: pointer;
          font-size: 14px;
        }

        .submit-btn {
          flex: 1;
          padding: 12px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
        }

        @media (max-width: 480px) {
          .books-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
