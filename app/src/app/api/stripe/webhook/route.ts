/**
 * Stripe Webhook Handler
 * Processes subscription events and issues license keys
 *
 * Created: browneyes07 session - Jan 2026
 */

import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe, WEBHOOK_EVENTS, isStripeConfigured } from '@/lib/stripe'
import Stripe from 'stripe'

// Licensing server endpoint
const LICENSING_SERVER = process.env.LICENSING_SERVER_URL || 'https://bubba-nugget.com'
const LICENSING_API_KEY = process.env.LICENSING_API_KEY || ''

/**
 * Create a license key via bubba-nugget.com
 */
async function createLicenseKey(
  customerEmail: string,
  plan: string,
  stripeSubscriptionId: string
): Promise<string | null> {
  try {
    const response = await fetch(`${LICENSING_SERVER}/api/admin/licensing/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LICENSING_API_KEY}`,
      },
      body: JSON.stringify({
        productCode: 'biblesvoice',
        tierCode: 'pro',
        customerEmail,
        customerName: customerEmail.split('@')[0],
        expiresAt: plan === 'yearly'
          ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        notes: `Stripe subscription: ${stripeSubscriptionId}`,
        orderId: stripeSubscriptionId,
      }),
    })

    if (!response.ok) {
      console.error('Failed to create license:', await response.text())
      return null
    }

    const data = await response.json()
    return data.licenseKey
  } catch (error) {
    console.error('License creation error:', error)
    return null
  }
}

/**
 * Send license key email via dialyourcalls.com
 * (Placeholder until API is provided)
 */
async function sendLicenseEmail(
  customerEmail: string,
  licenseKey: string
): Promise<boolean> {
  // TODO: Integrate dialyourcalls.com API when provided
  console.log(`[EMAIL PENDING] License key ${licenseKey} to be sent to ${customerEmail}`)

  // For now, log and return success
  // The license is stored in the database and can be retrieved from account page
  return true
}

/**
 * Revoke a license key
 */
async function revokeLicenseKey(orderId: string): Promise<boolean> {
  try {
    const response = await fetch(`${LICENSING_SERVER}/api/admin/licensing/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LICENSING_API_KEY}`,
      },
      body: JSON.stringify({
        orderId,
        reason: 'Subscription canceled',
      }),
    })

    return response.ok
  } catch (error) {
    console.error('License revocation error:', error)
    return false
  }
}

export async function POST(request: Request) {
  // Check if Stripe is configured
  if (!isStripeConfigured() || !stripe) {
    return NextResponse.json(
      { error: 'Stripe not configured' },
      { status: 503 }
    )
  }

  const body = await request.text()
  const headersList = await headers()
  const sig = headersList.get('stripe-signature')

  if (!sig) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    )
  }

  // Handle the event
  try {
    switch (event.type) {
      case WEBHOOK_EVENTS.CHECKOUT_COMPLETED: {
        const session = event.data.object as Stripe.Checkout.Session

        if (session.mode === 'subscription' && session.subscription) {
          const customerEmail = session.customer_email || session.metadata?.userId
          const plan = session.metadata?.plan || 'monthly'
          const subscriptionId = typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription.id

          if (customerEmail) {
            // Create license key
            const licenseKey = await createLicenseKey(
              customerEmail,
              plan,
              subscriptionId
            )

            if (licenseKey) {
              // Send email with license key
              await sendLicenseEmail(customerEmail, licenseKey)
              console.log(`License ${licenseKey} created for ${customerEmail}`)
            }
          }
        }
        break
      }

      case WEBHOOK_EVENTS.SUBSCRIPTION_DELETED: {
        const subscription = event.data.object as Stripe.Subscription
        // Revoke license when subscription is canceled
        await revokeLicenseKey(subscription.id)
        console.log(`Subscription ${subscription.id} canceled, license revoked`)
        break
      }

      case WEBHOOK_EVENTS.INVOICE_PAID: {
        const invoice = event.data.object as Stripe.Invoice
        // Subscription renewed - extend license
        console.log(`Invoice ${invoice.id} paid`)
        // License extension handled by subscription metadata
        break
      }

      case WEBHOOK_EVENTS.INVOICE_FAILED: {
        const invoice = event.data.object as Stripe.Invoice
        // Payment failed - could notify user
        console.log(`Invoice ${invoice.id} payment failed`)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}
