/**
 * BiblesVoice Feature Gating System
 * Comprehensive access control for freemium features
 *
 * Created: browneyes10 session - Jan 2026
 */

import { prisma } from '@/lib/db'
import { SubscriptionTier } from '@/generated/prisma'

// Feature definitions
export type Feature =
  | 'library_upload'
  | 'ocr_scanner'
  | 'voice_marketplace'
  | 'cloud_sync'
  | 'multi_voice'
  | 'soundscapes'
  | 'dictionary'
  | 'multi_view'
  | 'semantic_search'
  | 'reading_analytics'
  | 'premium_voices'
  | 'all_bibles'
  | 'animated_videos'

// Features available in each tier
const TIER_FEATURES: Record<SubscriptionTier, Feature[]> = {
  FREE: [],
  PREMIUM: [
    'library_upload',
    'ocr_scanner',
    'voice_marketplace',
    'cloud_sync',
    'multi_voice',
    'soundscapes',
    'dictionary',
    'multi_view',
    'semantic_search',
    'premium_voices',
    'all_bibles',
    'animated_videos',
  ],
  PRO: [
    'library_upload',
    'ocr_scanner',
    'voice_marketplace',
    'cloud_sync',
    'multi_voice',
    'soundscapes',
    'dictionary',
    'multi_view',
    'semantic_search',
    'reading_analytics',
    'premium_voices',
    'all_bibles',
    'animated_videos',
  ],
}

// FREE tier Bible codes
export const FREE_BIBLE_CODES = ['KJV', 'ASV', 'WEB', 'BBE']

// Access check result
export interface AccessResult {
  allowed: boolean
  reason?: 'free_tier' | 'subscription' | 'purchase' | 'not_allowed'
  upgradeRequired?: boolean
  upgradeType?: 'subscription' | 'purchase'
  purchasePrice?: number
  message?: string
}

/**
 * Check if a user can access a specific feature
 */
export async function canAccess(
  userId: string | null,
  feature: Feature
): Promise<AccessResult> {
  // No user = no access (except public features)
  if (!userId) {
    return {
      allowed: false,
      reason: 'not_allowed',
      upgradeRequired: true,
      upgradeType: 'subscription',
      message: 'Please sign in to access this feature',
    }
  }

  try {
    // Get user with subscription info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
        microPurchases: {
          where: {
            status: 'COMPLETED',
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: new Date() } },
            ],
          },
        },
      },
    })

    if (!user) {
      return {
        allowed: false,
        reason: 'not_allowed',
        message: 'User not found',
      }
    }

    // Check if user has active subscription
    const hasActiveSubscription = user.subscriptions.length > 0 ||
      user.subscriptionTier === 'PREMIUM' ||
      user.subscriptionTier === 'PRO'

    // If subscribed, all features available
    if (hasActiveSubscription) {
      const tierFeatures = TIER_FEATURES[user.subscriptionTier]
      if (tierFeatures.includes(feature)) {
        return {
          allowed: true,
          reason: 'subscription',
        }
      }
    }

    // Check for micro-purchase based access
    if (feature === 'reading_analytics') {
      const hasAnalytics = user.microPurchases.some(
        p => p.itemType === 'ADDON_ANALYTICS' &&
          (!p.expiresAt || p.expiresAt > new Date())
      )
      if (hasAnalytics) {
        return { allowed: true, reason: 'purchase' }
      }
      return {
        allowed: false,
        upgradeRequired: true,
        upgradeType: 'purchase',
        purchasePrice: 1.99,
        message: 'Reading Analytics requires $1.99/mo add-on',
      }
    }

    // FREE tier - no access to premium features
    return {
      allowed: false,
      reason: 'not_allowed',
      upgradeRequired: true,
      upgradeType: 'subscription',
      message: `${formatFeatureName(feature)} requires a PAID subscription`,
    }
  } catch (error) {
    console.error('Error checking feature access:', error)
    return {
      allowed: false,
      message: 'Error checking access',
    }
  }
}

/**
 * Check if a user can access a specific Bible translation
 */
export async function canAccessBible(
  userId: string | null,
  bibleCode: string
): Promise<AccessResult> {
  const normalizedCode = bibleCode.toUpperCase()

  // FREE Bibles are always accessible
  if (FREE_BIBLE_CODES.includes(normalizedCode)) {
    return {
      allowed: true,
      reason: 'free_tier',
    }
  }

  // No user = only FREE Bibles
  if (!userId) {
    return {
      allowed: false,
      reason: 'not_allowed',
      upgradeRequired: true,
      upgradeType: 'purchase',
      purchasePrice: 1.99,
      message: `${bibleCode} requires purchase ($1.99) or subscription`,
    }
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
        unlockedBibles: {
          where: { bibleCode: normalizedCode },
        },
      },
    })

    if (!user) {
      return {
        allowed: false,
        message: 'User not found',
      }
    }

    // Active subscription = all Bibles
    if (user.subscriptions.length > 0 ||
        user.subscriptionTier === 'PREMIUM' ||
        user.subscriptionTier === 'PRO') {
      return {
        allowed: true,
        reason: 'subscription',
      }
    }

    // Check for individual purchase
    if (user.unlockedBibles.length > 0) {
      return {
        allowed: true,
        reason: 'purchase',
      }
    }

    // Not unlocked
    return {
      allowed: false,
      upgradeRequired: true,
      upgradeType: 'purchase',
      purchasePrice: 1.99,
      message: `${bibleCode} - Buy for $1.99 or subscribe for all Bibles`,
    }
  } catch (error) {
    console.error('Error checking Bible access:', error)
    return {
      allowed: false,
      message: 'Error checking access',
    }
  }
}

/**
 * Check if a user can access a specific voice
 */
export async function canAccessVoice(
  userId: string | null,
  voiceId: string,
  isPremium: boolean = false
): Promise<AccessResult> {
  // Free voices are always accessible
  if (!isPremium) {
    return { allowed: true, reason: 'free_tier' }
  }

  // No user = only free voices
  if (!userId) {
    return {
      allowed: false,
      upgradeRequired: true,
      upgradeType: 'subscription',
      message: 'Premium voices require subscription',
    }
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
        unlockedVoicePacks: true,
        voicePurchases: {
          where: { voiceId },
        },
      },
    })

    if (!user) {
      return { allowed: false, message: 'User not found' }
    }

    // Active subscription = all bundled voices
    if (user.subscriptions.length > 0 ||
        user.subscriptionTier !== 'FREE') {
      return { allowed: true, reason: 'subscription' }
    }

    // Check for voice pack or individual purchase
    if (user.unlockedVoicePacks.length > 0 || user.voicePurchases.length > 0) {
      return { allowed: true, reason: 'purchase' }
    }

    return {
      allowed: false,
      upgradeRequired: true,
      upgradeType: 'subscription',
      message: 'Premium voices require subscription',
    }
  } catch (error) {
    console.error('Error checking voice access:', error)
    return { allowed: false, message: 'Error checking access' }
  }
}

/**
 * Get all accessible Bibles for a user
 */
export async function getAccessibleBibles(userId: string | null): Promise<{
  freeBibles: string[]
  purchasedBibles: string[]
  hasAllAccess: boolean
}> {
  const freeBibles = [...FREE_BIBLE_CODES]

  if (!userId) {
    return { freeBibles, purchasedBibles: [], hasAllAccess: false }
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
        unlockedBibles: {
          select: { bibleCode: true },
        },
      },
    })

    if (!user) {
      return { freeBibles, purchasedBibles: [], hasAllAccess: false }
    }

    const hasAllAccess = user.subscriptions.length > 0 ||
      user.subscriptionTier !== 'FREE'

    const purchasedBibles = user.unlockedBibles.map(b => b.bibleCode)

    return { freeBibles, purchasedBibles, hasAllAccess }
  } catch (error) {
    console.error('Error getting accessible Bibles:', error)
    return { freeBibles, purchasedBibles: [], hasAllAccess: false }
  }
}

/**
 * Get user's current tier info
 */
export async function getUserTierInfo(userId: string): Promise<{
  tier: SubscriptionTier
  isSubscribed: boolean
  subscriptionEnds?: Date
  features: Feature[]
}> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          take: 1,
          select: {
            currentPeriodEnd: true,
          },
        },
      },
    })

    if (!user) {
      return {
        tier: 'FREE',
        isSubscribed: false,
        features: [],
      }
    }

    const isSubscribed = user.subscriptions.length > 0
    const subscriptionEnds = user.subscriptions[0]?.currentPeriodEnd ?? undefined

    return {
      tier: user.subscriptionTier,
      isSubscribed,
      subscriptionEnds,
      features: TIER_FEATURES[user.subscriptionTier],
    }
  } catch (error) {
    console.error('Error getting tier info:', error)
    return { tier: 'FREE', isSubscribed: false, features: [] }
  }
}

// Helper to format feature names for display
function formatFeatureName(feature: Feature): string {
  const names: Record<Feature, string> = {
    library_upload: 'Library Upload',
    ocr_scanner: 'OCR Scanner',
    voice_marketplace: 'Voice Marketplace',
    cloud_sync: 'Cloud Sync',
    multi_voice: 'Multi-Voice Narration',
    soundscapes: 'Soundscapes',
    dictionary: 'Dictionary/Lexicon',
    multi_view: 'Multi-View Panels',
    semantic_search: 'Semantic Search',
    reading_analytics: 'Reading Analytics',
    premium_voices: 'Premium Voices',
    all_bibles: 'All Bible Translations',
    animated_videos: 'Animated Video Content',
  }
  return names[feature] || feature
}
