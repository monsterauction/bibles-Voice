"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { useTypography } from "@/lib/typography";

export default function RegisterPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const { bodyFont, headingFont } = useTypography();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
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
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      // Show success message
      setSuccess(true);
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
            BiblesVoice
          </h1>
          <p className="mt-2 opacity-70" style={{ color: theme.colors.text }}>
            Create your account
          </p>
          <p className="mt-1 text-sm opacity-50" style={{ color: theme.colors.text }}>
            Start reading with natural voices today
          </p>
        </div>

        {success ? (
          <div className="text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: `${theme.colors.accent}30` }}
            >
              <span className="text-3xl">✉️</span>
            </div>
            <h2 className="text-xl mb-4" style={{ color: theme.colors.text }}>
              Check Your Email
            </h2>
            <p className="opacity-80 mb-6" style={{ color: theme.colors.text }}>
              We&apos;ve sent a verification link to <strong>{email}</strong>.
              Please click the link to verify your account.
            </p>
            <p className="text-sm opacity-60 mb-6" style={{ color: theme.colors.text }}>
              Didn&apos;t receive the email? Check your spam folder or wait a few minutes.
            </p>
            <Link
              href="/login"
              className="inline-block py-3 px-6 rounded-lg font-medium transition-all"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
                color: theme.colors.primary,
              }}
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="name"
              className="block text-sm mb-1 opacity-70"
              style={{ color: theme.colors.text }}
            >
              Name (optional)
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg focus:outline-none"
              style={{
                background: `${theme.colors.primary}80`,
                border: `1px solid ${theme.colors.accent}30`,
                color: theme.colors.text,
              }}
              placeholder="Enter your name"
            />
          </div>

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

          <div>
            <label
              htmlFor="password"
              className="block text-sm mb-1 opacity-70"
              style={{ color: theme.colors.text }}
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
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
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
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
            {loading ? "Creating account..." : "Create account"}
          </button>

          <div className="text-center mt-4">
            <p style={{ color: theme.colors.text }} className="opacity-70">
              Already have an account?{" "}
              <Link href="/login" style={{ color: theme.colors.accent }} className="hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
