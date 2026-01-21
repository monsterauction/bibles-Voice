/**
 * BiblesVoice Licensing Service
 * Integrates with bubba-nugget.com licensing server
 *
 * Created: browneyes07 session - Jan 2026
 * Updated: browneyes10 session - Added feature gates
 * Updated: browneyes13 session - Fixed client/server separation
 */

// NOTE: feature-gates.ts is SERVER-ONLY (uses prisma)
// Import it directly in server components: import { canAccess } from '@/lib/licensing/feature-gates'
// DO NOT re-export here to avoid bundling pg in client

// Licensing server endpoint
const LICENSING_SERVER = 'https://bubba-nugget.com'
const PRODUCT_CODE = 'biblesvoice'

// Storage keys
const LICENSE_KEY_STORAGE = 'bv_license_key'
const OFFLINE_TOKEN_STORAGE = 'bv_offline_token'
const LICENSE_DATA_STORAGE = 'bv_license_data'

// Types
export interface LicenseData {
  valid: boolean
  product: string
  tier: 'free' | 'pro'
  tierName: string
  features: string[]
  expiresAt?: string
  machinesUsed: number
  machinesAllowed: number
  token?: string
  error?: string
  message?: string
}

export interface OfflineToken {
  licenseId: string
  productCode: string
  tierCode: string
  features: string[]
  machineId: string
  issuedAt: number
  expiresAt: number
  signature: string
}

// Feature flags based on tier
export const FREE_FEATURES = {
  maxBibles: 4,
  bibleCodes: ['KJV', 'ASV', 'WEB', 'BBE'],
  maxVoices: 2,
  hasLibrary: false,
  hasMarketplace: false,
  hasEmotionAI: false,
  hasOCR: false,
  hasMultiVoice: false,
}

export const PRO_FEATURES = {
  maxBibles: Infinity,
  bibleCodes: 'all',
  maxVoices: 50,
  hasLibrary: true,
  hasMarketplace: true,
  hasEmotionAI: true,
  hasOCR: true,
  hasMultiVoice: true,
}

/**
 * Generate a unique machine ID for this device
 */
export function getMachineId(): string {
  if (typeof window === 'undefined') return 'server'

  let machineId = localStorage.getItem('bv_machine_id')
  if (!machineId) {
    // Generate a unique ID based on browser fingerprint
    const nav = window.navigator
    const screen = window.screen
    const fingerprint = [
      nav.userAgent,
      nav.language,
      screen.colorDepth,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
      nav.hardwareConcurrency || 'unknown',
      Math.random().toString(36).substring(2, 15)
    ].join('|')

    // Simple hash
    let hash = 0
    for (let i = 0; i < fingerprint.length; i++) {
      const char = fingerprint.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    machineId = 'BV-' + Math.abs(hash).toString(36).toUpperCase()
    localStorage.setItem('bv_machine_id', machineId)
  }
  return machineId
}

/**
 * Store license key locally
 */
export function storeLicenseKey(key: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(LICENSE_KEY_STORAGE, key)
}

/**
 * Get stored license key
 */
export function getStoredLicenseKey(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(LICENSE_KEY_STORAGE)
}

/**
 * Clear stored license data
 */
export function clearLicenseData(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(LICENSE_KEY_STORAGE)
  localStorage.removeItem(OFFLINE_TOKEN_STORAGE)
  localStorage.removeItem(LICENSE_DATA_STORAGE)
}

/**
 * Store license data for offline use
 */
export function storeLicenseData(data: LicenseData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(LICENSE_DATA_STORAGE, JSON.stringify({
    ...data,
    cachedAt: Date.now()
  }))
  if (data.token) {
    localStorage.setItem(OFFLINE_TOKEN_STORAGE, data.token)
  }
}

/**
 * Get cached license data
 */
export function getCachedLicenseData(): (LicenseData & { cachedAt: number }) | null {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem(LICENSE_DATA_STORAGE)
  if (!stored) return null
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

/**
 * Validate license with server
 */
export async function validateLicense(licenseKey: string): Promise<LicenseData> {
  const machineId = getMachineId()

  try {
    const response = await fetch(`${LICENSING_SERVER}/api/license/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        licenseKey,
        machineId,
        productCode: PRODUCT_CODE
      })
    })

    const data: LicenseData = await response.json()

    if (data.valid) {
      storeLicenseKey(licenseKey)
      storeLicenseData(data)
    }

    return data
  } catch (error) {
    console.error('License validation error:', error)

    // Try offline validation
    const cached = getCachedLicenseData()
    if (cached && cached.cachedAt) {
      const sevenDays = 7 * 24 * 60 * 60 * 1000
      if (Date.now() - cached.cachedAt < sevenDays) {
        return {
          ...cached,
          message: 'Offline mode - using cached license'
        }
      }
    }

    return {
      valid: false,
      product: PRODUCT_CODE,
      tier: 'free',
      tierName: 'Free',
      features: [],
      machinesUsed: 0,
      machinesAllowed: 0,
      error: 'NETWORK_ERROR',
      message: 'Could not connect to license server'
    }
  }
}

/**
 * Check if current user has valid pro license
 */
export async function checkLicenseStatus(): Promise<LicenseData> {
  const storedKey = getStoredLicenseKey()

  if (!storedKey) {
    // No license key - return free tier
    return {
      valid: true,
      product: PRODUCT_CODE,
      tier: 'free',
      tierName: 'Free',
      features: Object.values(FREE_FEATURES).map(String),
      machinesUsed: 0,
      machinesAllowed: 0,
    }
  }

  // Try to validate with server
  return validateLicense(storedKey)
}

/**
 * Get features based on tier
 */
export function getTierFeatures(tier: 'free' | 'pro') {
  return tier === 'pro' ? PRO_FEATURES : FREE_FEATURES
}

/**
 * Check if a specific feature is available
 */
export function hasFeature(tier: 'free' | 'pro', feature: keyof typeof PRO_FEATURES): boolean {
  const features = getTierFeatures(tier)
  const value = features[feature]
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value > 0
  return value !== null
}

/**
 * Check if a Bible code is available for the tier
 */
export function isBibleAvailable(tier: 'free' | 'pro', bibleCode: string): boolean {
  if (tier === 'pro') return true
  return FREE_FEATURES.bibleCodes.includes(bibleCode.toUpperCase())
}
