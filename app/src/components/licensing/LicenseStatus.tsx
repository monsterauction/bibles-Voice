"use client";

/**
 * License Status Component
 * Shows current license tier and upgrade option
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useLicense } from '@/lib/licensing/LicenseContext'
import Link from 'next/link'

export function LicenseStatus() {
  const { tier, isPro, loading } = useLicense()

  if (loading) {
    return (
      <div className="px-3 py-1 rounded-full bg-[#8b7355]/20 text-[#8b7355] text-sm">
        Checking...
      </div>
    )
  }

  if (isPro) {
    return (
      <div className="px-3 py-1 rounded-full bg-[#c9a227]/20 text-[#c9a227] text-sm font-medium">
        PRO
      </div>
    )
  }

  return (
    <Link
      href="/settings/license"
      className="px-3 py-1 rounded-full bg-[#c9a227] text-[#1a120b] text-sm font-medium hover:bg-[#d4c4a8] transition-colors"
    >
      Upgrade to Pro
    </Link>
  )
}

export function LicenseBadge({ className = '' }: { className?: string }) {
  const { tier, isPro, loading } = useLicense()

  if (loading) return null

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        isPro
          ? 'bg-[#c9a227]/20 text-[#c9a227]'
          : 'bg-[#8b7355]/20 text-[#8b7355]'
      } ${className}`}
    >
      {isPro ? 'PRO' : 'FREE'}
    </span>
  )
}

export function UpgradePrompt({
  feature,
  compact = false
}: {
  feature: string
  compact?: boolean
}) {
  const { isPro } = useLicense()

  if (isPro) return null

  if (compact) {
    return (
      <Link
        href="/settings/license"
        className="text-[#c9a227] hover:underline text-sm"
      >
        Upgrade to unlock {feature}
      </Link>
    )
  }

  return (
    <div className="bg-gradient-to-r from-[#c9a227]/10 to-transparent border border-[#c9a227]/30 rounded-lg p-4">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <svg
            className="w-8 h-8 text-[#c9a227]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-[#c9a227] font-serif font-medium">
            Upgrade to Pro
          </h3>
          <p className="text-[#8b7355] text-sm mt-1">
            {feature} requires a Pro subscription. Unlock all features for just
            $4.99/month or $49/year.
          </p>
          <div className="mt-3 flex gap-3">
            <Link
              href="/settings/license"
              className="px-4 py-2 rounded bg-[#c9a227] text-[#1a120b] text-sm font-medium hover:bg-[#d4c4a8] transition-colors"
            >
              Upgrade Now
            </Link>
            <Link
              href="/pricing"
              className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] text-sm hover:text-[#c9a227] hover:border-[#c9a227] transition-colors"
            >
              See Features
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
