"use client";

/**
 * License Settings Page
 * Activate license key, view status, upgrade to Pro
 *
 * Created: browneyes07 session - Jan 2026
 */

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useLicense } from '@/lib/licensing/LicenseContext'
import { LicenseBadge } from '@/components/licensing/LicenseStatus'
import Link from 'next/link'

export default function LicenseSettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const {
    license,
    tier,
    isPro,
    loading: licenseLoading,
    error: licenseError,
    activateLicense,
    deactivateLicense,
    refreshLicense,
    features
  } = useLicense()

  const [licenseKey, setLicenseKey] = useState('')
  const [activating, setActivating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!licenseKey.trim()) return

    setActivating(true)
    setMessage(null)

    const success = await activateLicense(licenseKey.trim())

    if (success) {
      setMessage({ type: 'success', text: 'License activated successfully!' })
      setLicenseKey('')
    } else {
      setMessage({ type: 'error', text: licenseError || 'Failed to activate license' })
    }

    setActivating(false)
  }

  const handleDeactivate = () => {
    if (confirm('Are you sure you want to deactivate your license on this device?')) {
      deactivateLicense()
      setMessage({ type: 'success', text: 'License deactivated. You are now on the Free tier.' })
    }
  }

  return (
    <div className="min-h-screen bg-[#2a1810]">
      {/* Header */}
      <div className="bg-[#1a120b] border-b border-[#8b7355] p-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <Link
            href="/settings"
            className="text-[#8b7355] hover:text-[#c9a227]"
          >
            &larr; Back
          </Link>
          <h1 className="text-xl font-serif text-[#c9a227]">License Settings</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Current Status */}
        <div className="bg-[#1a120b] rounded-lg p-6 border border-[#8b7355]">
          <h2 className="text-lg font-serif text-[#c9a227] mb-4">Current Status</h2>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-[#d4c4a8]">License Tier:</span>
                <LicenseBadge />
              </div>
              {isPro && license?.expiresAt && (
                <p className="text-sm text-[#8b7355] mt-2">
                  Expires: {new Date(license.expiresAt).toLocaleDateString()}
                </p>
              )}
              {isPro && license?.machinesUsed !== undefined && (
                <p className="text-sm text-[#8b7355] mt-1">
                  Devices: {license.machinesUsed} / {license.machinesAllowed}
                </p>
              )}
            </div>

            <button
              onClick={refreshLicense}
              disabled={licenseLoading}
              className="px-4 py-2 rounded border border-[#8b7355] text-[#8b7355] text-sm hover:text-[#c9a227] hover:border-[#c9a227] transition-colors disabled:opacity-50"
            >
              {licenseLoading ? 'Checking...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Activate License */}
        {!isPro && (
          <div className="bg-[#1a120b] rounded-lg p-6 border border-[#8b7355]">
            <h2 className="text-lg font-serif text-[#c9a227] mb-4">Activate License Key</h2>

            <form onSubmit={handleActivate} className="space-y-4">
              <div>
                <label className="block text-[#8b7355] text-sm mb-2">
                  Enter your license key
                </label>
                <input
                  type="text"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                  placeholder="BV-PRO-XXXXXX-XXXXXX-XXXXXX"
                  className="w-full px-4 py-3 rounded bg-[#2a1810] border border-[#8b7355] text-[#d4c4a8] font-mono placeholder-[#8b7355]/50 focus:border-[#c9a227] focus:outline-none"
                />
              </div>

              {message && (
                <div
                  className={`p-3 rounded ${
                    message.type === 'success'
                      ? 'bg-green-900/20 text-green-400 border border-green-800'
                      : 'bg-red-900/20 text-red-400 border border-red-800'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={activating || !licenseKey.trim()}
                className="w-full px-4 py-3 rounded bg-[#c9a227] text-[#1a120b] font-medium hover:bg-[#d4c4a8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {activating ? 'Activating...' : 'Activate License'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#8b7355]/50">
              <p className="text-[#8b7355] text-sm">
                Don&apos;t have a license key?{' '}
                <a
                  href="https://biblesvoice.com/pricing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#c9a227] hover:underline"
                >
                  Get Pro for $4.99/month
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Pro Features */}
        {isPro && (
          <div className="bg-[#1a120b] rounded-lg p-6 border border-[#c9a227]/50">
            <h2 className="text-lg font-serif text-[#c9a227] mb-4">Pro Features Active</h2>

            <ul className="space-y-2 text-[#d4c4a8]">
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                All 5,000+ Bible versions
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                50 AI voices with Emotion AI
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                Unlimited library
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                Voice marketplace access
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                OCR scanner
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">&#10003;</span>
                Multi-voice narration
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-[#8b7355]/50">
              <button
                onClick={handleDeactivate}
                className="text-red-400 text-sm hover:underline"
              >
                Deactivate license on this device
              </button>
            </div>
          </div>
        )}

        {/* Comparison Table */}
        {!isPro && (
          <div className="bg-[#1a120b] rounded-lg p-6 border border-[#8b7355]">
            <h2 className="text-lg font-serif text-[#c9a227] mb-4">Free vs Pro</h2>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#8b7355]">
                  <th className="text-left py-2 text-[#8b7355]">Feature</th>
                  <th className="text-center py-2 text-[#8b7355]">Free</th>
                  <th className="text-center py-2 text-[#c9a227]">Pro</th>
                </tr>
              </thead>
              <tbody className="text-[#d4c4a8]">
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">Bible Versions</td>
                  <td className="text-center">4</td>
                  <td className="text-center text-[#c9a227]">5,000+</td>
                </tr>
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">AI Voices</td>
                  <td className="text-center">2</td>
                  <td className="text-center text-[#c9a227]">50</td>
                </tr>
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">Emotion AI</td>
                  <td className="text-center text-red-400">&#10007;</td>
                  <td className="text-center text-green-500">&#10003;</td>
                </tr>
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">Library</td>
                  <td className="text-center text-red-400">&#10007;</td>
                  <td className="text-center text-green-500">&#10003;</td>
                </tr>
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">Voice Marketplace</td>
                  <td className="text-center text-red-400">&#10007;</td>
                  <td className="text-center text-green-500">&#10003;</td>
                </tr>
                <tr className="border-b border-[#8b7355]/30">
                  <td className="py-2">OCR Scanner</td>
                  <td className="text-center text-red-400">&#10007;</td>
                  <td className="text-center text-green-500">&#10003;</td>
                </tr>
                <tr>
                  <td className="py-2">Multi-Voice</td>
                  <td className="text-center text-red-400">&#10007;</td>
                  <td className="text-center text-green-500">&#10003;</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-6">
              <a
                href="https://biblesvoice.com/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-4 py-3 rounded bg-[#c9a227] text-[#1a120b] font-medium hover:bg-[#d4c4a8] transition-colors"
              >
                Upgrade to Pro - $4.99/month
              </a>
              <p className="text-center text-[#8b7355] text-sm mt-2">
                or $49/year (save $10)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
