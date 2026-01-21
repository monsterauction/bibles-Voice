/**
 * Voice Reviews API
 * Allows users to review purchased voices
 *
 * POST /api/marketplace/reviews - Submit a review
 * GET /api/marketplace/reviews - Get reviews for a voice
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST - Submit a review
export async function POST(request: NextRequest) {
  try {
    // Get session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await request.json();
    const { voiceId, rating, title, content } = body;

    // Validate
    if (!voiceId) {
      return NextResponse.json(
        { error: 'Voice ID is required' },
        { status: 400 }
      );
    }

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Check if voice exists
    const voice = await prisma.marketplaceVoice.findUnique({
      where: { id: voiceId },
    });

    if (!voice) {
      return NextResponse.json(
        { error: 'Voice not found' },
        { status: 404 }
      );
    }

    // Check if user already reviewed
    const existingReview = await prisma.voiceReview.findUnique({
      where: {
        userId_voiceId: {
          userId,
          voiceId,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this voice' },
        { status: 400 }
      );
    }

    // Check if user has purchased this voice
    const purchase = await prisma.voicePurchase.findFirst({
      where: {
        userId,
        voiceId,
      },
    });

    const isVerifiedPurchase = !!purchase;

    // Create review
    const review = await prisma.voiceReview.create({
      data: {
        userId,
        voiceId,
        rating,
        title: title || undefined,
        content: content || undefined,
        isVerifiedPurchase,
      },
    });

    // Update voice average rating
    const reviews = await prisma.voiceReview.findMany({
      where: { voiceId },
      select: { rating: true },
    });

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await prisma.marketplaceVoice.update({
      where: { id: voiceId },
      data: { avgRating },
    });

    return NextResponse.json({
      success: true,
      review,
    });
  } catch (error) {
    console.error('Review submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Get reviews for a voice
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const voiceId = searchParams.get('voiceId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!voiceId) {
      return NextResponse.json(
        { error: 'Voice ID is required' },
        { status: 400 }
      );
    }

    // Get total count
    const total = await prisma.voiceReview.count({
      where: { voiceId },
    });

    // Get reviews with user info
    const reviews = await prisma.voiceReview.findMany({
      where: { voiceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: [
        { isVerifiedPurchase: 'desc' },
        { createdAt: 'desc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    // Calculate rating distribution
    const distribution = await prisma.voiceReview.groupBy({
      by: ['rating'],
      where: { voiceId },
      _count: true,
    });

    const ratingDistribution: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    distribution.forEach((d) => {
      ratingDistribution[d.rating] = d._count;
    });

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      ratingDistribution,
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
