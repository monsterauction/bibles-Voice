/**
 * Video Catalog API Route
 * Lists all animated books with video content
 *
 * Created: browneyes15 session - Jan 2026
 * Phase 11: Animated Bible Video Integration
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { VideoBookCatalogResponse } from '@/lib/video/types';

/**
 * GET /api/video/catalog
 * Returns list of all animated books
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication (optional - free users can see catalog)
    const session = await getServerSession(authOptions);

    // Get query params for filtering
    const { searchParams } = new URL(request.url);
    const includesPremium = searchParams.get('premium') !== 'false';
    const search = searchParams.get('search');

    // Build where clause
    const where: Record<string, unknown> = {};

    if (!includesPremium) {
      where.isPremium = false;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch books from database
    const books = await prisma.animatedBook.findMany({
      where,
      select: {
        id: true,
        code: true,
        title: true,
        description: true,
        coverUrl: true,
        totalSegments: true,
        totalDuration: true,
        fileSize: true,
        isPremium: true,
      },
      orderBy: { title: 'asc' },
    });

    // Check user's access for premium content
    let userHasPremium = false;
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionTier: true },
      });
      userHasPremium = user?.subscriptionTier === 'PREMIUM' || user?.subscriptionTier === 'PRO';
    }

    // Mark books with user access info (convert null to undefined for type safety)
    const booksWithAccess = books.map((book) => ({
      id: book.id,
      code: book.code,
      title: book.title,
      description: book.description ?? undefined,
      coverUrl: book.coverUrl ?? undefined,
      totalSegments: book.totalSegments,
      totalDuration: book.totalDuration,
      fileSize: Number(book.fileSize),
      isPremium: book.isPremium,
      hasAccess: !book.isPremium || userHasPremium,
    }));

    const response: VideoBookCatalogResponse & { userHasPremium: boolean } = {
      books: booksWithAccess,
      userHasPremium,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching video catalog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch video catalog' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/video/catalog
 * Create a new animated book (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { code, title, description, coverUrl, isPremium } = body;

    if (!code || !title) {
      return NextResponse.json(
        { error: 'Code and title are required' },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existing = await prisma.animatedBook.findUnique({
      where: { code },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Book with this code already exists' },
        { status: 409 }
      );
    }

    // Create the book
    const book = await prisma.animatedBook.create({
      data: {
        code,
        title,
        description,
        coverUrl,
        isPremium: isPremium ?? true,
        totalSegments: 0,
        totalDuration: 0,
        fileSize: BigInt(0),
      },
    });

    return NextResponse.json({
      book: {
        ...book,
        fileSize: Number(book.fileSize),
      },
    });
  } catch (error) {
    console.error('Error creating animated book:', error);
    return NextResponse.json(
      { error: 'Failed to create animated book' },
      { status: 500 }
    );
  }
}
