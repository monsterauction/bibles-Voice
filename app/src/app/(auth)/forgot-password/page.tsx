"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

export default function ForgotPasswordPage() {
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to send reset email");
      } else {
        setSent(true);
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
            Reset Password
          </h1>
          <p className="mt-2 opacity-70" style={{ color: theme.colors.text }}>
            {sent
              ? "Check your email for the reset link"
              : "Enter your email to receive a reset link"}
          </p>
        </div>

        {sent ? (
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
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <p style={{ color: theme.colors.text }}>
                If an account exists for <strong>{email}</strong>, you will receive an email with instructions to reset your password.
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
              Return to Sign In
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
                htmlFor="email"
                className="block text-sm mb-1 opacity-70"
                style={{ color: theme.colors.text }}
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  background: `${theme.colors.primary}80`,
                  border: `1px solid ${theme.colors.accent}30`,
                  color: theme.colors.text,
                }}
                placeholder="Enter your email"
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
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 text-center">
          <p style={{ color: theme.colors.text }} className="opacity-70">
            Remember your password?{" "}
            <Link href="/login" style={{ color: theme.colors.accent }} className="hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
