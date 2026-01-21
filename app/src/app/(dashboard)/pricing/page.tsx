"use client";

/**
 * Pricing Page
 * Shows subscription options for BiblesVoice Pro
 * Theme-aware component matching BiblesVoice mockup design
 *
 * Created: browneyes07 session - Jan 2026
 * Updated: browneyes13 session - Theme integration
 */

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useLicense } from '@/lib/licensing/LicenseContext';
import Link from 'next/link';
import Image from 'next/image';
import { loadStripe } from '@stripe/stripe-js';
import { useTheme } from '@/lib/theme';
import { useTypography } from '@/lib/typography';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function PricingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isPro, loading: licenseLoading } = useLicense();
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    if (!session) {
      router.push('/login?redirect=/pricing');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        return;
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError('Failed to start checkout. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.primary}ee, ${theme.colors.primary}cc)`,
          borderBottom: `1px solid ${theme.colors.accent}20`,
        }}
      >
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg"
          style={{ background: `${theme.colors.accent}20` }}
        >
          <Image src="/images/icons/back.png" alt="Back" width={24} height={24} />
        </button>

        <h1 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
          Upgrade to Pro
        </h1>

        <div style={{ width: 40 }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 pb-6">
        {/* Already Pro */}
        {isPro && (
          <div
            className="rounded-xl p-6 mb-6 text-center"
            style={{
              background: `${theme.colors.accent}20`,
              border: `1px solid ${theme.colors.accent}`,
            }}
          >
            <h2 className="text-xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
              You&apos;re Already Pro!
            </h2>
            <p className="mt-2" style={{ color: theme.colors.text }}>
              You have full access to all BiblesVoice features.
            </p>
            <Link
              href="/settings"
              className="inline-block mt-4 px-6 py-2 rounded-lg transition-all"
              style={{
                border: `1px solid ${theme.colors.accent}`,
                color: theme.colors.accent,
              }}
            >
              View Settings
            </Link>
          </div>
        )}

        {/* Hero */}
        {!isPro && (
          <>
            <div className="text-center mb-8">
              <h2
                className="text-2xl mb-3"
                style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
              >
                Unlock the Full Experience
              </h2>
              <p className="opacity-70 max-w-md mx-auto" style={{ color: theme.colors.text }}>
                Get access to 4000+ Bible versions, 50 AI voices with emotion,
                voice marketplace, and much more.
              </p>
            </div>

            {/* Plan Toggle */}
            <div className="flex justify-center mb-6">
              <div
                className="p-1 rounded-xl inline-flex"
                style={{ background: `${theme.colors.primary}80` }}
              >
                <button
                  onClick={() => setSelectedPlan('monthly')}
                  className="px-6 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: selectedPlan === 'monthly' ? theme.colors.accent : 'transparent',
                    color: selectedPlan === 'monthly' ? theme.colors.primary : theme.colors.text,
                    opacity: selectedPlan === 'monthly' ? 1 : 0.7,
                  }}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setSelectedPlan('yearly')}
                  className="px-6 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: selectedPlan === 'yearly' ? theme.colors.accent : 'transparent',
                    color: selectedPlan === 'yearly' ? theme.colors.primary : theme.colors.text,
                    opacity: selectedPlan === 'yearly' ? 1 : 0.7,
                  }}
                >
                  Yearly
                  <span className="ml-1 text-green-500 text-xs">Save $10</span>
                </button>
              </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {/* Free Tier */}
              <div
                className="rounded-xl p-5"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                  border: `1px solid ${theme.colors.accent}30`,
                }}
              >
                <h3 className="text-lg mb-2 opacity-70" style={{ color: theme.colors.text }}>
                  Free
                </h3>
                <div className="text-3xl font-bold mb-4" style={{ color: theme.colors.text }}>
                  $0
                  <span className="text-sm font-normal opacity-50">/forever</span>
                </div>

                <ul className="space-y-2 mb-5 text-sm" style={{ color: theme.colors.text }}>
                  <li className="flex items-start gap-2 opacity-70">
                    <span style={{ color: theme.colors.accent }}>✓</span>
                    4 Bible versions (KJV, ASV, WEB, BBE)
                  </li>
                  <li className="flex items-start gap-2 opacity-70">
                    <span style={{ color: theme.colors.accent }}>✓</span>
                    2 basic voices
                  </li>
                  <li className="flex items-start gap-2 opacity-50">
                    <span className="text-red-400">✗</span>
                    No library
                  </li>
                  <li className="flex items-start gap-2 opacity-50">
                    <span className="text-red-400">✗</span>
                    No emotion AI
                  </li>
                  <li className="flex items-start gap-2 opacity-50">
                    <span className="text-red-400">✗</span>
                    No voice marketplace
                  </li>
                </ul>

                <button
                  disabled
                  className="w-full py-3 rounded-lg opacity-50"
                  style={{
                    border: `1px solid ${theme.colors.accent}30`,
                    color: theme.colors.text,
                  }}
                >
                  Current Plan
                </button>
              </div>

              {/* Pro Tier */}
              <div
                className="rounded-xl p-5 relative"
                style={{
                  background: `linear-gradient(145deg, ${theme.colors.accent}20, ${theme.colors.primary}cc)`,
                  border: `2px solid ${theme.colors.accent}`,
                }}
              >
                <div
                  className="absolute -top-3 left-1/2 transform -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full"
                  style={{ background: theme.colors.accent, color: theme.colors.primary }}
                >
                  RECOMMENDED
                </div>

                <h3
                  className="text-lg mb-2"
                  style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
                >
                  Pro
                </h3>
                <div className="text-3xl font-bold mb-1" style={{ color: theme.colors.accent }}>
                  ${selectedPlan === 'monthly' ? '4.99' : '49'}
                  <span className="text-sm font-normal opacity-70" style={{ color: theme.colors.text }}>
                    /{selectedPlan === 'monthly' ? 'month' : 'year'}
                  </span>
                </div>
                {selectedPlan === 'yearly' && (
                  <p className="text-green-500 text-sm mb-3">
                    Save $10 compared to monthly
                  </p>
                )}

                <ul className="space-y-2 mb-5 text-sm" style={{ color: theme.colors.text }}>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <strong>4000+</strong> Bible versions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <strong>50</strong> AI voices with emotion
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    Unlimited library
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    Voice marketplace access
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    OCR scanner
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    Multi-voice narration
                  </li>
                </ul>

                {error && (
                  <p className="text-red-400 text-sm mb-3">{error}</p>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={processing}
                  className="w-full py-3 rounded-lg font-medium transition-all disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                    color: theme.colors.primary,
                  }}
                >
                  {processing ? 'Processing...' : `Get Pro - $${selectedPlan === 'monthly' ? '4.99' : '49'}/${selectedPlan === 'monthly' ? 'mo' : 'yr'}`}
                </button>
              </div>
            </div>

            {/* Features Grid */}
            <div className="mt-10">
              <h3
                className="text-xl text-center mb-6"
                style={{ fontFamily: headingFont.family, color: theme.colors.accent }}
              >
                Everything You Get with Pro
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                    style={{ background: `${theme.colors.accent}20` }}
                  >
                    <Image src="/images/icons/bible.png" alt="" width={24} height={24} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: theme.colors.accent }}>
                    4000+ Bibles
                  </h4>
                  <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                    Access the world&apos;s largest collection of Bible translations.
                  </p>
                </div>

                <div
                  className="rounded-xl p-4"
                  style={{
                    background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                    style={{ background: `${theme.colors.accent}20` }}
                  >
                    <Image src="/images/icons/microphone.png" alt="" width={24} height={24} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: theme.colors.accent }}>
                    50 AI Voices
                  </h4>
                  <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                    Natural voices that change emotion with the text.
                  </p>
                </div>

                <div
                  className="rounded-xl p-4"
                  style={{
                    background: `linear-gradient(145deg, ${theme.colors.secondary}99, ${theme.colors.primary}cc)`,
                    border: `1px solid ${theme.colors.accent}30`,
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                    style={{ background: `${theme.colors.accent}20` }}
                  >
                    <Image src="/images/icons/cart.png" alt="" width={24} height={24} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: theme.colors.accent }}>
                    Voice Marketplace
                  </h4>
                  <p className="text-sm opacity-70" style={{ color: theme.colors.text }}>
                    Buy premium voices or train your own for $49.
                  </p>
                </div>
              </div>
            </div>

            {/* Money Back Guarantee */}
            <div className="mt-8 text-center">
              <p className="opacity-50" style={{ color: theme.colors.text }}>
                30-day money-back guarantee. Cancel anytime.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
