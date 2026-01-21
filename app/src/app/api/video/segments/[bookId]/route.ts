/**
 * Video Segments API Route
 * Get video segments for a specific book
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { VideoBookDetailsResponse, VideoSegmentListResponse } from '@/lib/video/types';

interface RouteParams {
  params: Promise<{ bookId: string }>;
}

/**
 * GET /api/video/segments/[bookId]
 * Returns all video segments for a book
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { bookId } = await params;
    const session = await getServerSession(authOptions);

    // Get book with chapters and pages
    const book = await prisma.animatedBook.findUnique({
      where: { id: bookId },
      include: {
        chapters: {
          orderBy: { chapterNumber: 'asc' },
          include: {
            pages: {
              orderBy: { pageNumber: 'asc' },
              include: {
                segments: {
                  orderBy: { segmentNumber: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!book) {
      // Try finding by code
      const bookByCode = await prisma.animatedBook.findUnique({
        where: { code: bookId },
        include: {
          chapters: {
            orderBy: { chapterNumber: 'asc' },
            include: {
              pages: {
                orderBy: { pageNumber: 'asc' },
                include: {
                  segments: {
                    orderBy: { segmentNumber: 'asc' },
                  },
                },
              },
            },
          },
        },
      });

      if (!bookByCode) {
        return NextResponse.json({ error: 'Book not found' }, { status: 404 });
      }

      return processBookResponse(bookByCode, session);
    }

    return processBookResponse(book, session);
  } catch (error) {
    console.error('Error fetching video segments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch video segments' },
      { status: 500 }
    );
  }
}

async function processBookResponse(
  book: Awaited<ReturnType<typeof getFullBook>>,
  session: { user?: { id?: string } } | null
) {
  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 });
  }

  // Check premium access
  if (book.isPremium) {
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Premium content requires authentication' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionTier: true },
    });

    const hasPremium = user?.subscriptionTier === 'PREMIUM' || user?.subscriptionTier === 'PRO';

    if (!hasPremium) {
      return NextResponse.json(
        { error: 'Premium subscription required', requiresPremium: true },
        { status: 403 }
      );
    }
  }

  // Transform to response format
  const response: VideoBookDetailsResponse = {
    book: {
      id: book.id,
      code: book.code,
      title: book.title,
      description: book.description ?? undefined,
      coverUrl: book.coverUrl ?? undefined,
      totalSegments: book.totalSegments,
      totalDuration: book.totalDuration,
      fileSize: Number(book.fileSize),
      isPremium: book.isPremium,
      chapters: book.chapters.map((chapter) => ({
        id: chapter.id,
        bookId: chapter.bookId,
        chapterNumber: chapter.chapterNumber,
        title: chapter.title,
        pages: chapter.pages.map((page) => ({
          id: page.id,
          chapterId: page.chapterId,
          pageNumber: page.pageNumber,
          text: page.text,
          segments: page.segments.map((segment) => ({
            id: segment.id,
            pageId: segment.pageId,
            segmentNumber: segment.segmentNumber,
            text: segment.text,
            startWord: segment.startWord,
            endWord: segment.endWord,
            videoUrl: segment.videoUrl,
            videoDuration: segment.videoDuration,
            fileSize: segment.fileSize,
            thumbnailUrl: segment.thumbnailUrl ?? undefined,
          })),
          totalDuration: page.segments.reduce((sum, s) => sum + s.videoDuration, 0),
        })),
      })),
      createdAt: book.createdAt,
      updatedAt: book.updatedAt ?? undefined,
    },
  };

  return NextResponse.json(response);
}

// Helper to get full book with proper types
async function getFullBook(bookId: string) {
  return prisma.animatedBook.findUnique({
    where: { id: bookId },
    include: {
      chapters: {
        orderBy: { chapterNumber: 'asc' },
        include: {
          pages: {
            orderBy: { pageNumber: 'asc' },
            include: {
              segments: {
                orderBy: { segmentNumber: 'asc' },
              },
            },
          },
        },
      },
    },
  });
}

/**
 * GET /api/video/segments/[bookId]?flat=true
 * Returns flat list of all segments (for download)
 */
export async function getFlatSegments(bookId: string): Promise<VideoSegmentListResponse | null> {
  const book = await prisma.animatedBook.findUnique({
    where: { id: bookId },
    include: {
      chapters: {
        include: {
          pages: {
            include: {
              segments: {
                orderBy: { segmentNumber: 'asc' },
              },
            },
          },
        },
      },
    },
  });

  if (!book) return null;

  const segments = book.chapters.flatMap((chapter) =>
    chapter.pages.flatMap((page) =>
      page.segments.map((segment) => ({
        id: segment.id,
        pageId: segment.pageId,
        segmentNumber: segment.segmentNumber,
        text: segment.text,
        startWord: segment.startWord,
        endWord: segment.endWord,
        videoUrl: segment.videoUrl,
        videoDuration: segment.videoDuration,
        fileSize: segment.fileSize,
        thumbnailUrl: segment.thumbnailUrl ?? undefined,
      }))
    )
  );

  return {
    segments,
    totalCount: segments.length,
    totalSize: segments.reduce((sum, s) => sum + s.fileSize, 0),
  };
}
