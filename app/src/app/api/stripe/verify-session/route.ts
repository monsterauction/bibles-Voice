/**
 * Stripe Session Verification API
 * Verifies a checkout session and returns purchase details
 *
 * Created: browneyes16 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { stripe, isStripeConfigured } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  // Check if Stripe is configured
  if (!isStripeConfigured() || !stripe) {
    return NextResponse.json(
      { error: 'Payments not configured', verified: false },
      { status: 503 }
    );
  }

  try {
    // Get authenticated user
    const authSession = await getServerSession(authOptions);
    if (!authSession?.user?.email) {
      return NextResponse.json(
        { error: 'Authentication required', verified: false },
        { status: 401 }
      );
    }

    // Get session ID from query params
    const sessionId = request.nextUrl.searchParams.get('session_id');
    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID required', verified: false },
        { status: 400 }
      );
    }

    // Retrieve the checkout session from Stripe
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription', 'payment_intent', 'line_items'],
    });

    // Verify the session belongs to this user
    if (checkoutSession.customer_email !== authSession.user.email) {
      // Check metadata as fallback
      const metadataUserId = checkoutSession.metadata?.userId;
      if (metadataUserId !== authSession.user.email && metadataUserId !== authSession.user.id) {
        return NextResponse.json(
          { error: 'Session does not belong to this user', verified: false },
          { status: 403 }
        );
      }
    }

    // Check payment status
    const paymentStatus = checkoutSession.payment_status;
    const isComplete = paymentStatus === 'paid' || checkoutSession.status === 'complete';

    if (!isComplete) {
      return NextResponse.json({
        verified: false,
        status: checkoutSession.status,
        paymentStatus: paymentStatus,
        error: 'Payment not completed',
      });
    }

    // Get purchase details
    const metadata = checkoutSession.metadata || {};
    const lineItems = checkoutSession.line_items?.data || [];

    // Determine purchase type from metadata or line items
    let purchaseType = metadata.product || 'unknown';
    let purchaseDetails: Record<string, unknown> = {
      sessionId: checkoutSession.id,
      amount: checkoutSession.amount_total,
      currency: checkoutSession.currency,
    };

    // Add subscription info if applicable
    if (checkoutSession.subscription) {
      const subscription = checkoutSession.subscription;
      if (typeof subscription === 'object') {
        purchaseDetails.subscriptionId = subscription.id;
        purchaseDetails.subscriptionStatus = subscription.status;
        purchaseType = 'subscription';
      }
    }

    // Add specific metadata
    if (metadata.bibleCode) {
      purchaseDetails.bibleCode = metadata.bibleCode;
      purchaseType = 'bible';
    }
    if (metadata.voiceId) {
      purchaseDetails.voiceId = metadata.voiceId;
      purchaseType = 'voice';
    }
    if (metadata.tier) {
      purchaseDetails.tier = metadata.tier;
    }
    if (metadata.plan) {
      purchaseDetails.plan = metadata.plan;
    }

    // Add line item info
    if (lineItems.length > 0) {
      purchaseDetails.items = lineItems.map(item => ({
        name: item.description,
        quantity: item.quantity,
        amount: item.amount_total,
      }));
    }

    return NextResponse.json({
      verified: true,
      status: 'complete',
      paymentStatus: 'paid',
      purchaseType,
      purchaseDetails,
    });
  } catch (error) {
    console.error('Session verification error:', error);

    // Check if it's a Stripe error
    if (error && typeof error === 'object' && 'type' in error) {
      const stripeError = error as { type: string; message?: string };
      if (stripeError.type === 'StripeInvalidRequestError') {
        return NextResponse.json(
          { error: 'Invalid session ID', verified: false },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to verify session', verified: false },
      { status: 500 }
    );
  }
}
