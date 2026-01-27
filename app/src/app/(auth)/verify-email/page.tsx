"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [status, setStatus] = useState<"loading" | "success" | "error" | "no-token">("loading");
  const [message, setMessage] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    if (!token || !email) {
      setStatus("no-token");
      setMessage("No verification token provided.");
      return;
    }

    // Verify the email
    const verifyEmail = async () => {
      try {
        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, email }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setStatus("success");
          setMessage(data.message);
        } else {
          setStatus("error");
          setMessage(data.error || "Verification failed");
        }
      } catch (err) {
        setStatus("error");
        setMessage("An error occurred during verification");
      }
    };

    verifyEmail();
  }, [token, email]);

  const handleResendVerification = async () => {
    if (!email) return;

    setResendLoading(true);
    setResendMessage("");

    try {
      const response = await fetch("/api/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setResendMessage("A new verification link has been sent to your email.");
      } else {
        setResendMessage(data.error || "Failed to resend verification email");
      }
    } catch (err) {
      setResendMessage("An error occurred. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
        fontFamily: bodyFont.family,
      }}
    >
      <div
        className="max-w-md w-full p-6 rounded-xl"
        style={{
          background: `linear-gradient(145deg, ${theme.colors.secondary}ee, ${theme.colors.primary}ee)`,
          border: `1px solid ${theme.colors.accent}30`,
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Image
            src="/images/icons/bible.png"
            alt="BiblesVoice"
            width={64}
            height={64}
            className="mx-auto mb-4"
          />
          <h1 className="text-3xl" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Email Verification
          </h1>
        </div>

        {/* Status Display */}
        <div className="text-center">
          {status === "loading" && (
            <div>
              <div
                className="animate-spin w-12 h-12 border-4 rounded-full mx-auto mb-4"
                style={{
                  borderColor: `${theme.colors.accent}30`,
                  borderTopColor: theme.colors.accent,
                }}
              />
              <p style={{ color: theme.colors.text }}>Verifying your email...</p>
            </div>
          )}

          {status === "success" && (
            <div>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: `${theme.colors.accent}30` }}
              >
                <span className="text-3xl">✓</span>
              </div>
              <p className="text-lg mb-6" style={{ color: theme.colors.text }}>
                {message}
              </p>
              <button
                onClick={() => router.push("/login")}
                className="w-full py-3 rounded-lg font-medium transition-all"
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                  color: theme.colors.primary,
                }}
              >
                Sign In
              </button>
            </div>
          )}

          {status === "error" && (
            <div>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(239, 68, 68, 0.2)" }}
              >
                <span className="text-3xl">✕</span>
              </div>
              <p className="text-lg mb-4" style={{ color: theme.colors.text }}>
                {message}
              </p>

              {email && (
                <div className="mt-6">
                  <button
                    onClick={handleResendVerification}
                    disabled={resendLoading}
                    className="w-full py-3 rounded-lg font-medium transition-all disabled:opacity-50"
                    style={{
                      background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                      color: theme.colors.primary,
                    }}
                  >
                    {resendLoading ? "Sending..." : "Resend Verification Email"}
                  </button>
                  {resendMessage && (
                    <p className="mt-3 text-sm" style={{ color: theme.colors.text, opacity: 0.8 }}>
                      {resendMessage}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {status === "no-token" && (
            <div>
              <p className="text-lg mb-6" style={{ color: theme.colors.text }}>
                {message}
              </p>
              <p className="text-sm mb-6 opacity-70" style={{ color: theme.colors.text }}>
                Please check your email for the verification link, or request a new one.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <Link href="/login" style={{ color: theme.colors.accent }} className="text-sm hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

// Loading fallback
function VerifyEmailLoading() {
  const { theme } = useTheme();
  const { headingFont } = useTypography();

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background: `url('/images/backgrounds/${theme.background}') center/cover`,
      }}
    >
      <div className="text-xl" style={{ color: theme.colors.accent, fontFamily: headingFont.family }}>
        Loading...
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailLoading />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
