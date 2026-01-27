/**
 * Stripe Billing Portal API
 * Redirects user to Stripe's customer portal for subscription management
 *
 * POST /api/stripe/portal
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createBillingPortalSession, isStripeConfigured } from "@/lib/stripe";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 503 }
      );
    }

    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Get user with Stripe customer ID
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      return NextResponse.json(
        { error: "No subscription found. You need an active subscription to manage billing." },
        { status: 400 }
      );
    }

    // Get return URL from request body or use default
    if (!process.env.NEXTAUTH_URL) {
      throw new Error("NEXTAUTH_URL environment variable is not configured");
    }
    const body = await request.json().catch(() => ({}));
    const baseUrl = process.env.NEXTAUTH_URL;
    const returnUrl = body.returnUrl || `${baseUrl}/settings`;

    // Create billing portal session
    const portalSession = await createBillingPortalSession(
      user.stripeCustomerId,
      returnUrl
    );

    return NextResponse.json({
      url: portalSession.url,
    });
  } catch (error) {
    console.error("Billing portal error:", error);
    return NextResponse.json(
      { error: "Failed to create billing portal session" },
      { status: 500 }
    );
  }
}
