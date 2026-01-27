/**
 * Forgot Password API
 * Sends password reset email with token
 *
 * POST /api/auth/forgot-password
 * Body: { email: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { randomBytes } from "crypto";
import { sendPasswordResetEmail, isEmailConfigured } from "@/lib/email";

// Token expiry: 1 hour
const TOKEN_EXPIRY_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        message: "If an account exists with this email, a reset link has been sent.",
      });
    }

    // Generate reset token
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + TOKEN_EXPIRY_MS);

    // Delete any existing tokens for this user
    await prisma.verificationToken.deleteMany({
      where: { identifier: email.toLowerCase() },
    });

    // Store the token
    await prisma.verificationToken.create({
      data: {
        identifier: email.toLowerCase(),
        token,
        expires,
      },
    });

    // Build reset URL
    if (!process.env.NEXTAUTH_URL) {
      throw new Error("NEXTAUTH_URL environment variable is not configured");
    }
    const baseUrl = process.env.NEXTAUTH_URL;
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

    // Send password reset email
    if (isEmailConfigured()) {
      try {
        await sendPasswordResetEmail(email.toLowerCase(), resetUrl);
      } catch (emailError) {
        console.error("Failed to send password reset email:", emailError);
        // Don't fail the request - prevents email enumeration
      }
    } else if (process.env.NODE_ENV === "development") {
      // Only log in development when email is not configured
      console.log("[DEV] Password reset URL:", resetUrl);
    }

    return NextResponse.json({
      message: "If an account exists with this email, a reset link has been sent.",
      // Include resetUrl in dev mode only when email not configured
      ...(process.env.NODE_ENV === "development" && !isEmailConfigured() && { resetUrl }),
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
