/**
 * Voice Purchase API
 * Handles per-book voice purchases from the marketplace
 *
 * POST /api/marketplace/purchase - Purchase a voice for a book
 *
 * Revenue split: 70% to actor, 30% to platform
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import Stripe from 'stripe';

// Revenue split
const ACTOR_SHARE = 0.70; // 70% to voice actor
const PLATFORM_SHARE = 0.30; // 30% to platform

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
    const body = await request.json();
    const { voiceId, bookId } = body;

    if (!voiceId) {
      return NextResponse.json(
        { error: 'Voice ID is required' },
        { status: 400 }
      );
    }

    // Get the marketplace voice
    const voice = await prisma.marketplaceVoice.findUnique({
      where: { id: voiceId },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            stripeCustomerId: true,
          },
        },
      },
    });

    if (!voice) {
      return NextResponse.json(
        { error: 'Voice not found' },
        { status: 404 }
      );
    }

    if (!voice.isActive || !voice.isApproved) {
      return NextResponse.json(
        { error: 'This voice is not available for purchase' },
        { status: 400 }
      );
    }

    // Check if user already purchased this voice for this book
    if (bookId) {
      const existingPurchase = await prisma.voicePurchase.findFirst({
        where: {
          userId,
          voiceId,
          bookId,
        },
      });

      if (existingPurchase) {
        return NextResponse.json(
          { error: 'You already own this voice for this book' },
          { status: 400 }
        );
      }
    }

    // Calculate amounts
    const totalAmount = voice.pricePerBook;
    const actorShare = totalAmount * ACTOR_SHARE;
    const platformShare = totalAmount * PLATFORM_SHARE;

    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment processing not configured' },
        { status: 500 }
      );
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Voice: ${voice.name}`,
              description: `Narration by ${voice.actor.name}${bookId ? ' for this book' : ''}`,
            },
            unit_amount: Math.round(totalAmount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/marketplace?purchase=success&voiceId=${voiceId}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/marketplace?purchase=cancelled`,
      metadata: {
        type: 'voice_purchase',
        userId,
        voiceId,
        bookId: bookId || '',
        actorId: voice.actorId,
        actorShare: actorShare.toString(),
        platformShare: platformShare.toString(),
      },
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: checkoutSession.url,
    });
  } catch (error) {
    console.error('Voice purchase error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Check if user owns a voice for a book
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const voiceId = searchParams.get('voiceId');
    const bookId = searchParams.get('bookId');

    if (!voiceId) {
      return NextResponse.json(
        { error: 'Voice ID is required' },
        { status: 400 }
      );
    }

    const purchase = await prisma.voicePurchase.findFirst({
      where: {
        userId: session.user.id,
        voiceId,
        ...(bookId ? { bookId } : {}),
      },
    });

    return NextResponse.json({
      owned: !!purchase,
      purchase,
    });
  } catch (error) {
    console.error('Check ownership error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
