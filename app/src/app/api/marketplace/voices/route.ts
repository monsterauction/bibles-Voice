/**
 * Marketplace Voices API
 * List and browse available marketplace voices
 *
 * GET /api/marketplace/voices - List marketplace voices
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - List marketplace voices
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Filter options
    const language = searchParams.get('language');
    const gender = searchParams.get('gender');
    const style = searchParams.get('style');
    const featured = searchParams.get('featured') === 'true';
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Build query
    const where: any = {
      isActive: true,
      isApproved: true,
    };

    if (language) {
      where.language = language;
    }

    if (gender) {
      where.gender = gender.toUpperCase();
    }

    if (style) {
      where.style = style;
    }

    if (featured) {
      where.isFeatured = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Get total count
    const total = await prisma.marketplaceVoice.count({ where });

    // Get voices with pagination
    const voices = await prisma.marketplaceVoice.findMany({
      where,
      select: {
        id: true,
        name: true,
        description: true,
        previewUrl: true,
        pricePerBook: true,
        language: true,
        gender: true,
        style: true,
        tags: true,
        avgRating: true,
        totalPurchases: true,
        isFeatured: true,
        actor: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: [
        { isFeatured: 'desc' },
        { avgRating: 'desc' },
        { totalPurchases: 'desc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      voices,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Marketplace list error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
