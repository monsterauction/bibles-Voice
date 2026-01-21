/**
 * Voice Actor Registration API
 * Allows users to register their voice for the marketplace
 *
 * POST /api/marketplace/register - Submit voice for marketplace
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { uploadToR2 } from '@/lib/r2/client';

// Voice actor registration is FREE to encourage voices on the platform
// Revenue comes from 30% platform share on voice purchases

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

    // Parse form data
    const formData = await request.formData();
    const voiceModelFile = formData.get('voiceModel') as File | null;
    const previewFile = formData.get('preview') as File | null;
    const name = formData.get('name') as string | null;
    const description = formData.get('description') as string | null;
    const language = formData.get('language') as string | null;
    const gender = formData.get('gender') as string | null;
    const style = formData.get('style') as string | null;
    const tags = formData.get('tags') as string | null;
    const pricePerBook = parseFloat(formData.get('pricePerBook') as string || '1.00');

    // Validate required fields
    if (!voiceModelFile) {
      return NextResponse.json(
        { error: 'Voice model file is required' },
        { status: 400 }
      );
    }

    if (!previewFile) {
      return NextResponse.json(
        { error: 'Preview audio file is required' },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: 'Voice name is required' },
        { status: 400 }
      );
    }

    if (!gender || !['MALE', 'FEMALE', 'NEUTRAL'].includes(gender.toUpperCase())) {
      return NextResponse.json(
        { error: 'Valid gender is required (MALE, FEMALE, or NEUTRAL)' },
        { status: 400 }
      );
    }

    // Validate price
    if (pricePerBook < 0.50) {
      return NextResponse.json(
        { error: 'Minimum price is $0.50 per book' },
        { status: 400 }
      );
    }

    // Check if user already has a voice with this name
    const existingVoice = await prisma.marketplaceVoice.findFirst({
      where: {
        actorId: userId,
        name,
      },
    });

    if (existingVoice) {
      return NextResponse.json(
        { error: 'You already have a voice with this name' },
        { status: 400 }
      );
    }

    // Upload voice model
    const modelBuffer = Buffer.from(await voiceModelFile.arrayBuffer());
    const modelFileName = `marketplace-voices/${userId}/${Date.now()}-model-${voiceModelFile.name}`;
    const modelUrl = await uploadToR2(modelBuffer, modelFileName, voiceModelFile.type);

    // Upload preview audio
    const previewBuffer = Buffer.from(await previewFile.arrayBuffer());
    const previewFileName = `marketplace-voices/${userId}/${Date.now()}-preview-${previewFile.name}`;
    const previewUrl = await uploadToR2(previewBuffer, previewFileName, previewFile.type);

    // Parse tags
    const tagArray = tags
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    // Create marketplace voice entry
    const marketplaceVoice = await prisma.marketplaceVoice.create({
      data: {
        actorId: userId,
        name,
        description: description || undefined,
        previewUrl,
        modelUrl,
        pricePerBook,
        language: language || 'en',
        gender: gender.toUpperCase() as 'MALE' | 'FEMALE' | 'NEUTRAL',
        style: style || undefined,
        tags: tagArray,
        isActive: true,
        isApproved: false, // Requires admin approval
      },
    });

    return NextResponse.json({
      success: true,
      voiceId: marketplaceVoice.id,
      message: 'Voice submitted for review. You will be notified once approved.',
    });
  } catch (error) {
    console.error('Voice registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Get user's marketplace voices
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const voices = await prisma.marketplaceVoice.findMany({
      where: {
        actorId: session.user.id,
      },
      include: {
        _count: {
          select: {
            purchases: true,
            reviews: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate earnings for each voice
    const voicesWithEarnings = await Promise.all(
      voices.map(async (voice) => {
        const purchases = await prisma.voicePurchase.aggregate({
          where: { voiceId: voice.id },
          _sum: { actorShare: true },
        });

        return {
          ...voice,
          totalEarnings: purchases._sum.actorShare || 0,
        };
      })
    );

    return NextResponse.json({ voices: voicesWithEarnings });
  } catch (error) {
    console.error('Get voices error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
