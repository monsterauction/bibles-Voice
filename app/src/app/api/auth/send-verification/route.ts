/**
 * Send Email Verification API
 * Generates a verification token and sends email to user
 *
 * POST /api/auth/send-verification
 */

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { sendVerificationEmail, isEmailConfigured } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      // Don't reveal if user exists
      return NextResponse.json({
        message: "If an account exists with this email, a verification link will be sent.",
      });
    }

    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      );
    }

    // Generate verification token
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Delete any existing verification tokens for this email
    await prisma.verificationToken.deleteMany({
      where: { identifier: email.toLowerCase() },
    });

    // Create new verification token
    await prisma.verificationToken.create({
      data: {
        identifier: email.toLowerCase(),
        token,
        expires,
      },
    });

    // Construct verification URL
    if (!process.env.NEXTAUTH_URL) {
      throw new Error("NEXTAUTH_URL environment variable is not configured");
    }
    const baseUrl = process.env.NEXTAUTH_URL;
    const verificationUrl = `${baseUrl}/verify-email?token=${token}&email=${encodeURIComponent(email.toLowerCase())}`;

    // Send verification email
    if (isEmailConfigured()) {
      try {
        await sendVerificationEmail(email.toLowerCase(), verificationUrl);
      } catch (emailError) {
        console.error("Failed to send verification email:", emailError);
        // Don't fail the request - user can retry
      }
    } else if (process.env.NODE_ENV === "development") {
      // Only log in development when email is not configured
      console.log("[DEV] Verification URL:", verificationUrl);
    }

    return NextResponse.json({
      message: "If an account exists with this email, a verification link will be sent.",
      // Only include debug info in development when email not configured
      ...(process.env.NODE_ENV === "development" && !isEmailConfigured() && {
        debug: {
          verificationUrl,
          note: "Email service not configured - check console for verification link",
        },
      }),
    });
  } catch (error) {
    console.error("Send verification error:", error);
    return NextResponse.json(
      { error: "An error occurred sending verification email" },
      { status: 500 }
    );
  }
}
