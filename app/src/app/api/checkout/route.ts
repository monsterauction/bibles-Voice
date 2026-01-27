import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createCheckoutSession, ProductId, PRODUCTS } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, bibleCode, voiceId } = body as {
      productId: ProductId;
      bibleCode?: string;
      voiceId?: string;
    };

    // Validate product
    const product = PRODUCTS[productId];
    if (!product) {
      return NextResponse.json(
        { error: "Invalid product" },
        { status: 400 }
      );
    }

    // Build success/cancel URLs
    if (!process.env.NEXTAUTH_URL) {
      throw new Error("NEXTAUTH_URL environment variable is not configured");
    }
    const baseUrl = process.env.NEXTAUTH_URL;
    let successUrl = `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
    let cancelUrl = `${baseUrl}/pricing`;

    // Add context for specific product types
    const metadata: Record<string, string> = {};

    if (productId === "BIBLE_SINGLE" && bibleCode) {
      metadata.bibleCode = bibleCode;
      successUrl = `${baseUrl}/bible/downloads?purchase=success`;
      cancelUrl = `${baseUrl}/bible/downloads`;
    } else if (productId.startsWith("BIBLE_BUNDLE")) {
      successUrl = `${baseUrl}/bible/downloads?purchase=success`;
      cancelUrl = `${baseUrl}/bible/downloads`;
    } else if (productId.startsWith("VOICE_")) {
      if (voiceId) {
        metadata.voiceId = voiceId;
      }
      successUrl = `${baseUrl}/settings/voices?purchase=success`;
      cancelUrl = `${baseUrl}/marketplace`;
    } else if (productId.startsWith("ADDON_")) {
      successUrl = `${baseUrl}/settings?purchase=success`;
      cancelUrl = `${baseUrl}/pricing`;
    } else if (productId.startsWith("PRO_")) {
      successUrl = `${baseUrl}/settings?subscription=success`;
      cancelUrl = `${baseUrl}/pricing`;
    }

    // Create checkout session
    const checkoutSession = await createCheckoutSession({
      userId: session.user.id,
      email: session.user.email,
      productId,
      successUrl,
      cancelUrl,
      metadata,
    });

    return NextResponse.json({
      checkoutUrl: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
