"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Check for missing token/email
  if (!token || !email) {
    return (
      <div
        className="min-h-screen flex items-center justify-center py-12 px-4"
        style={{
          background: `url('/images/backgrounds/${theme.background}') center/cover`,
          fontFamily: bodyFont.family,
        }}
      >
        <div
          className="max-w-md w-full p-6 rounded-xl text-center"
          style={{
            background: `linear-gradient(145deg, ${theme.colors.secondary}ee, ${theme.colors.primary}ee)`,
            border: `1px solid ${theme.colors.accent}30`,
          }}
        >
          <h1 className="text-2xl mb-4" style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Invalid Reset Link
          </h1>
          <p className="mb-6 opacity-70" style={{ color: theme.colors.text }}>
            This password reset link is invalid or has expired.
          </p>
          <Link
            href="/forgot-password"
            className="inline-block px-6 py-3 rounded-lg font-medium"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
              color: theme.colors.primary,
            }}
          >
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to reset password");
      } else {
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => router.push("/login"), 3000);
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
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
            {success ? "Password Reset!" : "Set New Password"}
          </h1>
          <p className="mt-2 opacity-70" style={{ color: theme.colors.text }}>
            {success
              ? "Redirecting to sign in..."
              : "Enter your new password below"}
          </p>
        </div>

        {success ? (
          <div className="text-center">
            <div
              className="mb-6 p-4 rounded-lg"
              style={{
                background: `${theme.colors.accent}20`,
                border: `1px solid ${theme.colors.accent}40`,
              }}
            >
              <svg
                className="w-12 h-12 mx-auto mb-3"
                style={{ color: theme.colors.accent }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p style={{ color: theme.colors.text }}>
                Your password has been reset successfully!
              </p>
            </div>
            <Link
              href="/login"
              className="inline-block px-6 py-3 rounded-lg font-medium transition-all"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              Sign In Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="password"
                className="block text-sm mb-1 opacity-70"
                style={{ color: theme.colors.text }}
              >
                New Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                  color: theme.colors.text,
                }}
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm mb-1 opacity-70"
                style={{ color: theme.colors.text }}
              >
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                  color: theme.colors.text,
                }}
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        {/* Footer */}
        {!success && (
          <div className="mt-6 text-center">
            <p style={{ color: theme.colors.text }} className="opacity-70">
              Remember your password?{" "}
              <Link href="/login" style={{ color: theme.colors.accent }} className="hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Loading fallback
function ResetPasswordLoading() {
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordLoading />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
