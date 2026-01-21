/**
 * Voice Training API
 * Handles voice sample upload and training job creation
 *
 * POST /api/voice/train - Upload voice sample and create training job
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { uploadToR2 } from '@/lib/r2/client';
import Stripe from 'stripe';

// Voice training price: $49 one-time
const VOICE_TRAINING_PRICE = 4900; // In cents

// Stripe instance
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-12-15.clover' as Stripe.LatestApiVersion,
    })
  : null;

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
    const audioFile = formData.get('audio') as File | null;
    const name = formData.get('name') as string | null;
    const description = formData.get('description') as string | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: 'Voice name is required' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!audioFile.type.startsWith('audio/')) {
      return NextResponse.json(
        { error: 'Invalid file type. Must be an audio file.' },
        { status: 400 }
      );
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (audioFile.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 50MB.' },
        { status: 400 }
      );
    }

    // Upload audio to R2
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    const fileName = `voice-samples/${userId}/${Date.now()}-${audioFile.name}`;

    const sampleUrl = await uploadToR2(buffer, fileName, audioFile.type);

    if (!sampleUrl) {
      return NextResponse.json(
        { error: 'Failed to upload audio file' },
        { status: 500 }
      );
    }

    // Create voice training record
    const clonedVoice = await prisma.clonedVoice.create({
      data: {
        userId,
        name,
        description: description || undefined,
        sampleUrl,
        sampleDuration: 0, // Will be updated by training process
        status: 'PENDING',
      },
    });

    // Create Stripe checkout session for payment
    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment processing not configured' },
        { status: 500 }
      );
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Voice Training',
              description: `Train custom voice: "${name}"`,
            },
            unit_amount: VOICE_TRAINING_PRICE,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/settings/voices?training=success&voiceId=${clonedVoice.id}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/settings/voices?training=cancelled`,
      metadata: {
        type: 'voice_training',
        userId,
        clonedVoiceId: clonedVoice.id,
      },
    });

    return NextResponse.json({
      success: true,
      voiceId: clonedVoice.id,
      checkoutUrl: checkoutSession.url,
    });
  } catch (error) {
    console.error('Voice training API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - List user's cloned voices
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const voices = await prisma.clonedVoice.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ voices });
  } catch (error) {
    console.error('Get voices error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
