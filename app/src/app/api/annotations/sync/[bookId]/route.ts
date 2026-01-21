/**
 * Annotation Sync API - Single Book Operations
 * GET/DELETE for individual book annotations
 *
 * Created: browneyes18 session - Jan 2026
 * Phase 10: Handwriting & Annotations - Cloud Sync
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

interface RouteParams {
  params: Promise<{ bookId: string }>;
}

/**
 * GET /api/annotations/sync/[bookId]
 * Get annotation for a specific book
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    const { bookId } = await params;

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

    // Get annotation
    const annotation = await prisma.userAnnotation.findUnique({
      where: {
        userId_bookId: {
          userId: session.user.id,
          bookId,
        },
      },
    });

    if (!annotation) {
      return NextResponse.json({ error: 'Annotation not found' }, { status: 404 });
    }

    return NextResponse.json(annotation);
  } catch (error) {
    console.error('Error fetching annotation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch annotation' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/annotations/sync/[bookId]
 * Delete annotation for a specific book
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    const { bookId } = await params;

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

    // Delete annotation
    await prisma.userAnnotation.delete({
      where: {
        userId_bookId: {
          userId: session.user.id,
          bookId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // If not found, still return success
    if ((error as any)?.code === 'P2025') {
      return NextResponse.json({ success: true });
    }

    console.error('Error deleting annotation:', error);
    return NextResponse.json(
      { error: 'Failed to delete annotation' },
      { status: 500 }
    );
  }
}
