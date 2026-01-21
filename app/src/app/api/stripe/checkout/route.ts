/**
 * Stripe Checkout Session API
 * Creates a checkout session for Pro subscription
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe, STRIPE_PRICES, isStripeConfigured } from '@/lib/stripe'

export async function POST(request: Request) {
  // Check if Stripe is configured
  if (!isStripeConfigured() || !stripe) {
    return NextResponse.json(
      { error: 'Payments not configured yet. Please check back later.' },
      { status: 503 }
    )
  }

  try {
    // Get authenticated user
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get plan type from request
    const { plan } = await request.json()

    if (plan !== 'monthly' && plan !== 'yearly') {
      return NextResponse.json(
        { error: 'Invalid plan type. Must be "monthly" or "yearly"' },
        { status: 400 }
      )
    }

    const priceId = plan === 'monthly'
      ? STRIPE_PRICES.PRO_MONTHLY
      : STRIPE_PRICES.PRO_YEARLY

    // Get base URL
    const origin = request.headers.get('origin') || 'https://biblesvoice.com'

    // Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: session.user.email,
      metadata: {
        userId: session.user.email,
        plan: plan,
        product: 'biblesvoice',
        tier: 'pro',
      },
      success_url: `${origin}/settings/license?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/settings/license?canceled=true`,
      subscription_data: {
        metadata: {
          userId: session.user.email,
          product: 'biblesvoice',
          tier: 'pro',
        },
      },
    })

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
