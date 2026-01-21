"use client";

/**
 * BiblesVoice License Context
 * Provides license state throughout the app
 *
 * Created: browneyes07 session - Jan 2026
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  LicenseData,
  checkLicenseStatus,
  validateLicense,
  clearLicenseData,
  getTierFeatures,
  hasFeature,
  isBibleAvailable,
  FREE_FEATURES,
  PRO_FEATURES
} from './index'

interface LicenseContextType {
  // License state
  license: LicenseData | null
  loading: boolean
  error: string | null

  // Tier info
  tier: 'free' | 'pro'
  isPro: boolean
  features: typeof FREE_FEATURES | typeof PRO_FEATURES

  // Actions
  activateLicense: (key: string) => Promise<boolean>
  deactivateLicense: () => void
  refreshLicense: () => Promise<void>

  // Feature checks
  hasFeature: (feature: keyof typeof PRO_FEATURES) => boolean
  isBibleAvailable: (code: string) => boolean
}

const LicenseContext = createContext<LicenseContextType | undefined>(undefined)

export function LicenseProvider({ children }: { children: React.ReactNode }) {
  const [license, setLicense] = useState<LicenseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Check license on mount
  useEffect(() => {
    checkLicenseStatus()
      .then(data => {
        setLicense(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  // Derived state
  const tier = license?.tier || 'free'
  const isPro = tier === 'pro'
  const features = getTierFeatures(tier)

  // Activate a license key
  const activateLicense = useCallback(async (key: string): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const result = await validateLicense(key)
      setLicense(result)

      if (!result.valid) {
        setError(result.message || result.error || 'Invalid license key')
        return false
      }

      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'License activation failed')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  // Deactivate/clear license
  const deactivateLicense = useCallback(() => {
    clearLicenseData()
    setLicense({
      valid: true,
      product: 'biblesvoice',
      tier: 'free',
      tierName: 'Free',
      features: [],
      machinesUsed: 0,
      machinesAllowed: 0,
    })
    setError(null)
  }, [])

  // Refresh license status
  const refreshLicense = useCallback(async () => {
    setLoading(true)
    try {
      const data = await checkLicenseStatus()
      setLicense(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh license')
    } finally {
      setLoading(false)
    }
  }, [])

  // Feature check helper
  const checkFeature = useCallback((feature: keyof typeof PRO_FEATURES): boolean => {
    return hasFeature(tier, feature)
  }, [tier])

  // Bible availability helper
  const checkBible = useCallback((code: string): boolean => {
    return isBibleAvailable(tier, code)
  }, [tier])

  const value: LicenseContextType = {
    license,
    loading,
    error,
    tier,
    isPro,
    features,
    activateLicense,
    deactivateLicense,
    refreshLicense,
    hasFeature: checkFeature,
    isBibleAvailable: checkBible,
  }

  return (
    <LicenseContext.Provider value={value}>
      {children}
    </LicenseContext.Provider>
  )
}

/**
 * Hook to access license context
 */
export function useLicense(): LicenseContextType {
  const context = useContext(LicenseContext)
  if (context === undefined) {
    throw new Error('useLicense must be used within a LicenseProvider')
  }
  return context
}

/**
 * Hook for checking if user is Pro
 */
export function useIsPro(): boolean {
  const { isPro } = useLicense()
  return isPro
}

/**
 * Hook for getting current tier
 */
export function useTier(): 'free' | 'pro' {
  const { tier } = useLicense()
  return tier
}
