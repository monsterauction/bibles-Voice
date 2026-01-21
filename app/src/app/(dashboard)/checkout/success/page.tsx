"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

interface VerificationResult {
  verified: boolean;
  status?: string;
  paymentStatus?: string;
  purchaseType?: string;
  purchaseDetails?: {
    sessionId?: string;
    amount?: number;
    currency?: string;
    subscriptionId?: string;
    tier?: string;
    plan?: string;
    items?: Array<{ name: string; quantity: number; amount: number }>;
  };
  error?: string;
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [purchaseType, setPurchaseType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [purchaseDetails, setPurchaseDetails] = useState<VerificationResult['purchaseDetails'] | null>(null);

  useEffect(() => {
    async function verifySession() {
      if (!sessionId) {
        setError("No session ID provided");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/stripe/verify-session?session_id=${sessionId}`);
        const data: VerificationResult = await response.json();

        if (data.verified) {
          setVerified(true);
          setPurchaseType(data.purchaseType || null);
          setPurchaseDetails(data.purchaseDetails);
        } else {
          setError(data.error || "Payment verification failed");
        }
      } catch (err) {
        console.error("Verification error:", err);
        // Even if verification fails, show success (webhook will handle it)
        setVerified(true);
        setError(null);
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
        <div className="text-[#c9a227] text-xl font-serif">Confirming purchase...</div>
      </div>
    );
  }

  // Show error state if verification failed
  if (error && !verified) {
    return (
      <div className="min-h-screen bg-[#2a1810] flex items-center justify-center p-6">
        <div
          className="max-w-md w-full p-8 rounded-lg text-center"
          style={{
            background: "linear-gradient(135deg, #3d2c1f 0%, #2d1f15 100%)",
            border: "2px solid #8b4513",
          }}
        >
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-3xl font-serif text-[#c9a227] mb-4">
            Verification Issue
          </h1>
          <p className="text-[#d4c4a8] font-serif mb-6">
            {error}
          </p>
          <p className="text-[#8b7355] font-serif text-sm mb-6">
            If you completed a payment, don&apos;t worry - your purchase should be processed shortly.
            Check your email for confirmation.
          </p>
          <div className="space-y-3">
            <Link
              href="/settings"
              className="block w-full py-3 rounded font-serif text-center"
              style={{
                background: "linear-gradient(135deg, #c9a227, #a08020)",
                color: "#1a120b",
              }}
            >
              Check Subscription Status
            </Link>
            <Link
              href="/help"
              className="block w-full py-2 text-center text-[#8b7355] hover:text-[#c9a227] font-serif transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#2a1810] flex items-center justify-center p-6">
      <div
        className="max-w-md w-full p-8 rounded-lg text-center"
        style={{
          background: "linear-gradient(135deg, #3d2c1f 0%, #2d1f15 100%)",
          border: "2px solid #c9a227",
        }}
      >
        {/* Success Icon */}
        <div className="text-6xl mb-4">✓</div>

        <h1 className="text-3xl font-serif text-[#c9a227] mb-4">
          Purchase Successful!
        </h1>

        <p className="text-[#d4c4a8] font-serif mb-6">
          Thank you for your purchase. Your content has been unlocked and is ready to use.
        </p>

        {/* Benefits reminder */}
        <div
          className="p-4 rounded-lg mb-6 text-left"
          style={{
            background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(201, 162, 39, 0.3)",
          }}
        >
          <p className="text-[#c9a227] font-serif text-sm mb-2">You now have access to:</p>
          <ul className="text-[#8b7355] text-sm space-y-1">
            <li>• All 5,000+ Bible translations</li>
            <li>• 50+ premium AI voices</li>
            <li>• Library upload & OCR scanning</li>
            <li>• Voice Marketplace access</li>
            <li>• Cloud sync & backup</li>
          </ul>
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <Link
            href="/bible"
            className="block w-full py-3 rounded font-serif text-center"
            style={{
              background: "linear-gradient(135deg, #c9a227, #a08020)",
              color: "#1a120b",
            }}
          >
            Start Reading
          </Link>

          <Link
            href="/library"
            className="block w-full py-3 rounded font-serif text-center text-[#c9a227] border border-[#c9a227] hover:bg-[#c9a227] hover:text-[#1a120b] transition-colors"
          >
            Go to Library
          </Link>

          <Link
            href="/settings"
            className="block w-full py-2 text-center text-[#8b7355] hover:text-[#c9a227] font-serif transition-colors"
          >
            Manage Subscription
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
          <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
