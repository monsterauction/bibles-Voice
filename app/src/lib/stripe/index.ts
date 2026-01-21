/**
 * Stripe Configuration
 * For BiblesVoice subscription and micro-purchase payments
 *
 * Created: browneyes07 session - Jan 2026
 * Updated: browneyes10 session - Added micro-purchases
 */

import Stripe from 'stripe'

// Server-side Stripe instance (only initialize if key is configured)
const stripeSecretKey = process.env.STRIPE_SECRET_KEY

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2025-12-15.clover',
      typescript: true,
    })
  : null

// Helper to check if Stripe is configured
export function isStripeConfigured(): boolean {
  return stripe !== null
}

// ============================================
// SUBSCRIPTION PRODUCTS
// ============================================

export const STRIPE_PRICES = {
  // Subscriptions
  PRO_MONTHLY: process.env.STRIPE_PRICE_PRO_MONTHLY || 'price_pro_monthly',
  PRO_YEARLY: process.env.STRIPE_PRICE_PRO_YEARLY || 'price_pro_yearly',

  // One-time purchases
  BIBLE_SINGLE: process.env.STRIPE_PRICE_BIBLE_SINGLE || 'price_bible_single',
  BIBLE_BUNDLE_3: process.env.STRIPE_PRICE_BIBLE_BUNDLE_3 || 'price_bible_bundle_3',
  BIBLE_BUNDLE_10: process.env.STRIPE_PRICE_BIBLE_BUNDLE_10 || 'price_bible_bundle_10',
  VOICE_PACK_5: process.env.STRIPE_PRICE_VOICE_PACK_5 || 'price_voice_pack_5',
  VOICE_PACK_15: process.env.STRIPE_PRICE_VOICE_PACK_15 || 'price_voice_pack_15',
  VOICE_TRAINING: process.env.STRIPE_PRICE_VOICE_TRAINING || 'price_voice_training',

  // Monthly add-ons
  ADDON_ANALYTICS: process.env.STRIPE_PRICE_ADDON_ANALYTICS || 'price_addon_analytics',
  ADDON_CLOUD_BACKUP: process.env.STRIPE_PRICE_ADDON_CLOUD_BACKUP || 'price_addon_cloud_backup',
  ADDON_BUNDLE: process.env.STRIPE_PRICE_ADDON_BUNDLE || 'price_addon_bundle',
} as const

// Product info for display
export const PRODUCTS = {
  // ============================================
  // SUBSCRIPTIONS
  // ============================================
  PRO_MONTHLY: {
    id: 'pro_monthly',
    name: 'BiblesVoice Pro (Monthly)',
    description: 'Full access to all 5,000+ Bible translations, 50+ voices, and premium features',
    price: 4.99,
    interval: 'month' as const,
    priceId: STRIPE_PRICES.PRO_MONTHLY,
    type: 'subscription' as const,
  },
  PRO_YEARLY: {
    id: 'pro_yearly',
    name: 'BiblesVoice Pro (Yearly)',
    description: 'Full access to all features - save $10 with annual billing',
    price: 49,
    interval: 'year' as const,
    priceId: STRIPE_PRICES.PRO_YEARLY,
    savings: 10,
    type: 'subscription' as const,
  },

  // ============================================
  // BIBLE PURCHASES (One-time, permanent)
  // ============================================
  BIBLE_SINGLE: {
    id: 'bible_single',
    name: 'Individual Bible Translation',
    description: 'Permanently unlock one Bible translation (NIV, ESV, NASB, etc.)',
    price: 1.99,
    priceId: STRIPE_PRICES.BIBLE_SINGLE,
    type: 'one_time' as const,
  },
  BIBLE_BUNDLE_3: {
    id: 'bible_bundle_3',
    name: 'Bible Bundle (3 Translations)',
    description: 'Choose any 3 translations - save $2',
    price: 3.99,
    originalPrice: 5.97,
    priceId: STRIPE_PRICES.BIBLE_BUNDLE_3,
    type: 'one_time' as const,
    quantity: 3,
  },
  BIBLE_BUNDLE_10: {
    id: 'bible_bundle_10',
    name: 'Bible Bundle (10 Translations)',
    description: 'Choose any 10 translations - save $10',
    price: 9.99,
    originalPrice: 19.90,
    priceId: STRIPE_PRICES.BIBLE_BUNDLE_10,
    type: 'one_time' as const,
    quantity: 10,
  },

  // ============================================
  // VOICE PURCHASES (One-time, permanent)
  // ============================================
  VOICE_PACK_5: {
    id: 'voice_pack_5',
    name: 'Voice Pack (5 Voices)',
    description: 'Unlock 5 additional premium voices',
    price: 2.99,
    priceId: STRIPE_PRICES.VOICE_PACK_5,
    type: 'one_time' as const,
    quantity: 5,
  },
  VOICE_PACK_15: {
    id: 'voice_pack_15',
    name: 'Voice Pack (15 Voices)',
    description: 'Unlock 15 additional premium voices - save $2',
    price: 6.99,
    originalPrice: 8.97,
    priceId: STRIPE_PRICES.VOICE_PACK_15,
    type: 'one_time' as const,
    quantity: 15,
  },
  VOICE_TRAINING: {
    id: 'voice_training',
    name: 'Custom Voice Training',
    description: 'Create your own AI voice clone from audio samples',
    price: 49,
    priceId: STRIPE_PRICES.VOICE_TRAINING,
    type: 'one_time' as const,
  },

  // ============================================
  // MONTHLY ADD-ONS (Recurring)
  // ============================================
  ADDON_ANALYTICS: {
    id: 'addon_analytics',
    name: 'Reading Analytics',
    description: 'Streaks, daily stats, progress charts, year-in-review',
    price: 1.99,
    interval: 'month' as const,
    priceId: STRIPE_PRICES.ADDON_ANALYTICS,
    type: 'addon' as const,
  },
  ADDON_CLOUD_BACKUP: {
    id: 'addon_cloud_backup',
    name: 'Cloud Backup',
    description: 'Sync highlights, notes, bookmarks across all devices',
    price: 2.99,
    interval: 'month' as const,
    priceId: STRIPE_PRICES.ADDON_CLOUD_BACKUP,
    type: 'addon' as const,
  },
  ADDON_BUNDLE: {
    id: 'addon_bundle',
    name: 'Complete Add-On Bundle',
    description: 'Reading Analytics + Cloud Backup - save $1/mo',
    price: 3.99,
    originalPrice: 4.98,
    interval: 'month' as const,
    priceId: STRIPE_PRICES.ADDON_BUNDLE,
    type: 'addon' as const,
  },
}

// Product type helper
export type ProductId = keyof typeof PRODUCTS
export type Product = typeof PRODUCTS[ProductId]

// Get product by ID
export function getProduct(id: ProductId): Product | undefined {
  return PRODUCTS[id]
}

// Get all products by type
export function getProductsByType(type: 'subscription' | 'one_time' | 'addon'): Product[] {
  return Object.values(PRODUCTS).filter(p => p.type === type)
}

// ============================================
// WEBHOOK EVENTS
// ============================================

export const WEBHOOK_EVENTS = {
  CHECKOUT_COMPLETED: 'checkout.session.completed',
  SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
  SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
  INVOICE_PAID: 'invoice.paid',
  INVOICE_FAILED: 'invoice.payment_failed',
  PAYMENT_SUCCEEDED: 'payment_intent.succeeded',
} as const

// ============================================
// CHECKOUT SESSION HELPERS
// ============================================

export interface CreateCheckoutParams {
  userId: string
  email: string
  productId: ProductId
  successUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
}

/**
 * Create a Stripe Checkout session for a product
 */
export async function createCheckoutSession(params: CreateCheckoutParams) {
  if (!stripe) {
    throw new Error('Stripe is not configured')
  }

  const product = PRODUCTS[params.productId]
  if (!product) {
    throw new Error(`Unknown product: ${params.productId}`)
  }

  const isSubscription = product.type === 'subscription' || product.type === 'addon'

  const session = await stripe.checkout.sessions.create({
    mode: isSubscription ? 'subscription' : 'payment',
    customer_email: params.email,
    line_items: [
      {
        price: product.priceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      userId: params.userId,
      productId: params.productId,
      ...params.metadata,
    },
  })

  return session
}

/**
 * Create a billing portal session for subscription management
 */
export async function createBillingPortalSession(customerId: string, returnUrl: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured')
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })

  return session
}
