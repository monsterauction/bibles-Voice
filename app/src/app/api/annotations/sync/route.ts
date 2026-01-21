/**
 * Annotation Sync API
 * Cloud sync endpoints for annotations (PAID users only)
 *
 * Created: browneyes18 session - Jan 2026
 * Phase 10: Handwriting & Annotations - Cloud Sync
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

/**
 * GET /api/annotations/sync
 * Get all annotations for the current user
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check subscription tier
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionTier: true },
    });

    if (!user || user.subscriptionTier === 'FREE') {
      return NextResponse.json(
        { error: 'Cloud sync requires a PREMIUM or PRO subscription' },
        { status: 403 }
      );
    }

    // Get all annotations for user
    const annotations = await prisma.userAnnotation.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(annotations);
  } catch (error) {
    console.error('Error fetching annotations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch annotations' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/annotations/sync
 * Create or update annotation
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check subscription tier
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionTier: true },
    });

    if (!user || user.subscriptionTier === 'FREE') {
      return NextResponse.json(
        { error: 'Cloud sync requires a PREMIUM or PRO subscription' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      bookId,
      bookTitle,
      annotationData,
      totalElements,
      totalPages,
      checksum,
      version,
    } = body;

    if (!bookId || !annotationData) {
      return NextResponse.json(
        { error: 'Missing required fields: bookId, annotationData' },
        { status: 400 }
      );
    }

    // Upsert annotation
    const annotation = await prisma.userAnnotation.upsert({
      where: {
        userId_bookId: {
          userId: session.user.id,
          bookId,
        },
      },
      create: {
        userId: session.user.id,
        bookId,
        bookTitle: bookTitle || null,
        annotationData,
        totalElements: totalElements || 0,
        totalPages: totalPages || 0,
        checksum: checksum || null,
        version: version || 1,
      },
      update: {
        bookTitle: bookTitle || null,
        annotationData,
        totalElements: totalElements || 0,
        totalPages: totalPages || 0,
        checksum: checksum || null,
        version: version || 1,
        lastSyncedAt: new Date(),
      },
    });

    return NextResponse.json(annotation);
  } catch (error) {
    console.error('Error saving annotation:', error);
    return NextResponse.json(
      { error: 'Failed to save annotation' },
      { status: 500 }
    );
  }
}
