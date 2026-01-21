"use client";

import { useState } from "react";
import Link from "next/link";

export interface UpgradePromptProps {
  /** The feature that requires an upgrade */
  feature: string;
  /** Title shown in the prompt */
  title?: string;
  /** Description of what they'll unlock */
  description?: string;
  /** Whether this is a blocking (modal) or soft (banner) prompt */
  variant?: "modal" | "banner" | "inline";
  /** For purchases: show purchase option */
  purchaseOption?: {
    price: number;
    label: string;
    productId: string;
  };
  /** Callback when closed (for modals) */
  onClose?: () => void;
  /** Custom CTA text */
  ctaText?: string;
}

/**
 * Upgrade prompt component for freemium features
 * Shows when a FREE user tries to access a PAID feature
 */
export function UpgradePrompt({
  feature,
  title,
  description,
  variant = "modal",
  purchaseOption,
  onClose,
  ctaText = "Upgrade to Pro",
}: UpgradePromptProps) {
  const [isLoading, setIsLoading] = useState(false);

  const defaultTitle = `${feature} requires a subscription`;
  const defaultDescription = `Upgrade to BiblesVoice Pro for full access to ${feature.toLowerCase()} and all premium features.`;

  const displayTitle = title || defaultTitle;
  const displayDescription = description || defaultDescription;

  const handleUpgradeClick = () => {
    setIsLoading(true);
    // Navigate to pricing page - loading state shows while redirecting
  };

  // Banner variant - non-blocking, appears at top of content
  if (variant === "banner") {
    return (
      <div
        className="rounded-lg p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        style={{
          background: "linear-gradient(135deg, #4a3728 0%, #2d1f15 100%)",
          border: "1px solid rgba(201, 162, 39, 0.5)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="text-2xl">✨</div>
          <div>
            <p className="text-[#c9a227] font-serif font-medium">{displayTitle}</p>
            <p className="text-[#8b7355] text-sm font-serif">{displayDescription}</p>
          </div>
        </div>
        <Link
          href="/pricing"
          className="px-4 py-2 rounded font-serif text-sm whitespace-nowrap"
          style={{
            background: "linear-gradient(135deg, #c9a227, #a08020)",
            color: "#1a120b",
          }}
        >
          {ctaText}
        </Link>
      </div>
    );
  }

  // Inline variant - smaller, fits within content
  if (variant === "inline") {
    return (
      <div
        className="rounded-lg p-3 flex items-center justify-between gap-3"
        style={{
          background: "rgba(201, 162, 39, 0.1)",
          border: "1px solid rgba(201, 162, 39, 0.3)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-[#c9a227]">🔒</span>
          <span className="text-[#d4c4a8] text-sm font-serif">{displayTitle}</span>
        </div>
        <Link
          href="/pricing"
          className="text-[#c9a227] text-sm font-serif hover:underline"
        >
          Unlock →
        </Link>
      </div>
    );
  }

  // Modal variant - blocking, requires action
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div
        className="w-full max-w-md rounded-lg overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #3d2c1f 0%, #2d1f15 100%)",
          border: "2px solid #c9a227",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Header with icon */}
        <div
          className="p-6 text-center"
          style={{
            background: "linear-gradient(135deg, rgba(201, 162, 39, 0.2), transparent)",
          }}
        >
          <div className="text-5xl mb-4">🔐</div>
          <h2 className="text-2xl font-serif text-[#c9a227]">{displayTitle}</h2>
        </div>

        {/* Content */}
        <div className="p-6 pt-0">
          <p className="text-[#d4c4a8] font-serif text-center mb-6">
            {displayDescription}
          </p>

          {/* Benefits list */}
          <div className="mb-6 space-y-2">
            <div className="flex items-center gap-2 text-[#8b7355] font-serif text-sm">
              <span className="text-[#c9a227]">✓</span>
              <span>Access to 5,000+ Bible translations</span>
            </div>
            <div className="flex items-center gap-2 text-[#8b7355] font-serif text-sm">
              <span className="text-[#c9a227]">✓</span>
              <span>50+ premium AI voices</span>
            </div>
            <div className="flex items-center gap-2 text-[#8b7355] font-serif text-sm">
              <span className="text-[#c9a227]">✓</span>
              <span>Library, Scanner, Marketplace & more</span>
            </div>
          </div>

          {/* Pricing */}
          <div
            className="rounded-lg p-4 mb-6 text-center"
            style={{
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(201, 162, 39, 0.2)",
            }}
          >
            <p className="text-[#8b7355] font-serif text-sm mb-1">Starting at</p>
            <p className="text-[#c9a227] font-serif text-3xl font-bold">
              $4.99<span className="text-lg font-normal">/mo</span>
            </p>
            <p className="text-[#6b5d4d] text-sm font-serif">or $49/year (save $10)</p>
          </div>

          {/* Purchase option for individual items */}
          {purchaseOption && (
            <div
              className="rounded-lg p-4 mb-4 text-center"
              style={{
                background: "rgba(139, 115, 85, 0.2)",
                border: "1px solid rgba(139, 115, 85, 0.3)",
              }}
            >
              <p className="text-[#d4c4a8] font-serif text-sm mb-2">
                Or buy just this item:
              </p>
              <button
                className="px-4 py-2 rounded font-serif text-sm"
                style={{
                  background: "linear-gradient(135deg, #8b7355, #5d4e37)",
                  color: "#f5f0e6",
                  border: "1px solid #8b7355",
                }}
              >
                {purchaseOption.label} - ${purchaseOption.price.toFixed(2)}
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col gap-3">
            <Link
              href="/pricing"
              onClick={handleUpgradeClick}
              className="w-full py-3 rounded font-serif text-center transition-opacity hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #c9a227, #a08020)",
                color: "#1a120b",
              }}
            >
              {isLoading ? "Loading..." : ctaText}
            </Link>

            {onClose && (
              <button
                onClick={onClose}
                className="w-full py-2 rounded font-serif text-[#8b7355] hover:text-[#c9a227] transition-colors"
              >
                Maybe Later
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Pro Badge - shows next to premium features
 */
export function ProBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-serif ${className}`}
      style={{
        background: "linear-gradient(135deg, #c9a227, #a08020)",
        color: "#1a120b",
      }}
    >
      PRO
    </span>
  );
}

/**
 * Locked Feature Overlay - covers a feature that requires upgrade
 */
export function LockedFeatureOverlay({
  feature,
  children,
}: {
  feature: string;
  children: React.ReactNode;
}) {
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <div className="relative">
      {/* Blurred content */}
      <div className="blur-sm pointer-events-none opacity-60">{children}</div>

      {/* Lock overlay */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
        onClick={() => setShowPrompt(true)}
        style={{
          background: "rgba(26, 18, 11, 0.7)",
        }}
      >
        <div className="text-4xl mb-2">🔒</div>
        <p className="text-[#c9a227] font-serif text-center">
          {feature}
          <br />
          <span className="text-sm text-[#8b7355]">Tap to unlock</span>
        </p>
      </div>

      {/* Upgrade modal */}
      {showPrompt && (
        <UpgradePrompt
          feature={feature}
          variant="modal"
          onClose={() => setShowPrompt(false)}
        />
      )}
    </div>
  );
}

export default UpgradePrompt;
