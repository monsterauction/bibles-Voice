import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe, WEBHOOK_EVENTS } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import Stripe from "stripe";
import { getVoiceTrainingService } from "@/lib/voice-training";

// Disable body parsing, we need raw body for signature verification
export const dynamic = "force-dynamic";

// ============================================
// LICENSING SERVER INTEGRATION
// ============================================
const LICENSING_SERVER = process.env.LICENSING_SERVER_URL || 'https://bubba-nugget.com';
const LICENSING_API_KEY = process.env.LICENSING_API_KEY || '';

/**
 * Create a license key via bubba-nugget.com
 */
async function createLicenseKey(
  customerEmail: string,
  plan: string,
  stripeSubscriptionId: string
): Promise<string | null> {
  if (!LICENSING_API_KEY) {
    console.warn('LICENSING_API_KEY not configured, skipping license creation');
    return null;
  }

  try {
    const response = await fetch(`${LICENSING_SERVER}/api/admin/licensing/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LICENSING_API_KEY}`,
      },
      body: JSON.stringify({
        productCode: 'biblesvoice',
        tierCode: 'pro',
        customerEmail,
        customerName: customerEmail.split('@')[0],
        expiresAt: plan === 'yearly'
          ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        notes: `Stripe subscription: ${stripeSubscriptionId}`,
        orderId: stripeSubscriptionId,
      }),
    });

    if (!response.ok) {
      console.error('Failed to create license:', await response.text());
      return null;
    }

    const data = await response.json();
    return data.licenseKey;
  } catch (error) {
    console.error('License creation error:', error);
    return null;
  }
}

/**
 * Revoke a license key when subscription is canceled
 */
async function revokeLicenseKey(orderId: string): Promise<boolean> {
  if (!LICENSING_API_KEY) {
    console.warn('LICENSING_API_KEY not configured, skipping license revocation');
    return false;
  }

  try {
    const response = await fetch(`${LICENSING_SERVER}/api/admin/licensing/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LICENSING_API_KEY}`,
      },
      body: JSON.stringify({
        orderId,
        reason: 'Subscription canceled',
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('License revocation error:', error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!stripe) {
    console.error("Stripe is not configured");
    return NextResponse.json(
      { error: "Stripe not configured" },
      { status: 500 }
    );
  }

  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not configured");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case WEBHOOK_EVENTS.CHECKOUT_COMPLETED:
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED:
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case WEBHOOK_EVENTS.SUBSCRIPTION_DELETED:
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case WEBHOOK_EVENTS.INVOICE_PAID:
        await handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case WEBHOOK_EVENTS.INVOICE_FAILED:
        await handleInvoiceFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

/**
 * Handle successful checkout
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const productId = session.metadata?.productId;

  if (!userId || !productId) {
    console.error("Missing metadata in checkout session");
    return;
  }

  console.log(`Processing checkout for user ${userId}, product ${productId}`);

  // Handle different product types
  if (productId === "PRO_MONTHLY" || productId === "PRO_YEARLY") {
    // Subscription - update user tier
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionTier: "PRO",
        stripeCustomerId: session.customer as string,
      },
    });

    // Create subscription record
    await prisma.subscription.create({
      data: {
        userId,
        planType: productId === "PRO_MONTHLY" ? "MONTHLY" : "YEARLY",
        priceAmount: productId === "PRO_MONTHLY" ? 4.99 : 49.00,
        status: "ACTIVE",
        stripeSubscriptionId: session.subscription as string,
        stripeCustomerId: session.customer as string,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + (productId === "PRO_MONTHLY" ? 30 : 365) * 24 * 60 * 60 * 1000),
      },
    });

    // Create license key via licensing server
    if (user.email) {
      const plan = productId === "PRO_YEARLY" ? "yearly" : "monthly";
      const licenseKey = await createLicenseKey(
        user.email,
        plan,
        session.subscription as string
      );
      if (licenseKey) {
        console.log(`License ${licenseKey} created for ${user.email}`);
      }
    }
  } else if (productId === "BIBLE_SINGLE") {
    // Single Bible purchase
    const bibleCode = session.metadata?.bibleCode;
    if (bibleCode) {
      await prisma.unlockedBible.create({
        data: {
          userId,
          bibleCode: bibleCode.toUpperCase(),
          source: "SINGLE_PURCHASE",
        },
      });

      await prisma.microPurchase.create({
        data: {
          userId,
          itemType: "BIBLE_SINGLE",
          itemId: bibleCode,
          amount: 1.99,
          status: "COMPLETED",
          stripePaymentId: session.payment_intent as string,
        },
      });
    }
  } else if (productId === "BIBLE_BUNDLE_3" || productId === "BIBLE_BUNDLE_10") {
    // Bible bundle - user will select which Bibles to unlock later
    const quantity = productId === "BIBLE_BUNDLE_3" ? 3 : 10;
    const amount = productId === "BIBLE_BUNDLE_3" ? 3.99 : 9.99;

    await prisma.microPurchase.create({
      data: {
        userId,
        itemType: productId === "BIBLE_BUNDLE_3" ? "BIBLE_BUNDLE_3" : "BIBLE_BUNDLE_10",
        itemId: `pending_${quantity}`,
        amount,
        status: "COMPLETED",
        stripePaymentId: session.payment_intent as string,
      },
    });
  } else if (productId.startsWith("VOICE_PACK")) {
    // Voice pack purchase
    const quantity = productId === "VOICE_PACK_5" ? 5 : 15;
    const amount = productId === "VOICE_PACK_5" ? 2.99 : 6.99;

    await prisma.microPurchase.create({
      data: {
        userId,
        itemType: productId === "VOICE_PACK_5" ? "VOICE_PACK_5" : "VOICE_PACK_15",
        itemId: `pending_${quantity}`,
        amount,
        status: "COMPLETED",
        stripePaymentId: session.payment_intent as string,
      },
    });
  } else if (productId === "VOICE_TRAINING" || session.metadata?.type === "voice_training") {
    // Voice training purchase - record payment and start training
    const clonedVoiceId = session.metadata?.clonedVoiceId;

    await prisma.microPurchase.create({
      data: {
        userId,
        itemType: "VOICE_TRAINING",
        itemId: clonedVoiceId || undefined,
        amount: 49,
        status: "COMPLETED",
        stripePaymentId: session.payment_intent as string,
      },
    });

    // Start actual voice training with Replicate
    if (clonedVoiceId) {
      try {
        // Get the cloned voice record with sample URL
        const clonedVoice = await prisma.clonedVoice.findUnique({
          where: { id: clonedVoiceId },
        });

        if (clonedVoice?.sampleUrl) {
          // Update status to training
          await prisma.clonedVoice.update({
            where: { id: clonedVoiceId },
            data: { status: "TRAINING" },
          });

          // Start GPT-SoVITS training via Replicate
          const voiceTrainingService = getVoiceTrainingService();
          const job = await voiceTrainingService.startTraining({
            userId,
            audioUrl: clonedVoice.sampleUrl,
            voiceName: clonedVoice.name,
            metadata: {
              description: clonedVoice.description || undefined,
            },
          });

          // Store the job ID in the cloned voice record
          await prisma.clonedVoice.update({
            where: { id: clonedVoiceId },
            data: {
              trainingJobId: job.id,
            },
          });

          console.log(`Started voice training job ${job.id} for voice ${clonedVoiceId}`);
        }
      } catch (error) {
        console.error(`Failed to start voice training for ${clonedVoiceId}:`, error);
        // Mark as failed
        await prisma.clonedVoice.update({
          where: { id: clonedVoiceId },
          data: { status: "FAILED" },
        });
      }
    }
  } else if (productId.startsWith("ADDON_")) {
    // Add-on subscription
    const addonType = productId.replace("ADDON_", "");
    const amount = productId === "ADDON_ANALYTICS" ? 1.99
                 : productId === "ADDON_CLOUD_BACKUP" ? 2.99
                 : 3.99;

    await prisma.microPurchase.create({
      data: {
        userId,
        itemType: productId as any,
        amount,
        status: "COMPLETED",
        stripePaymentId: session.payment_intent as string,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });
  }

  console.log(`Checkout processed successfully for user ${userId}`);
}

/**
 * Handle subscription updates
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  // Find user by Stripe customer ID
  const user = await prisma.user.findFirst({
    where: { stripeCustomerId: customerId },
  });

  if (!user) {
    console.error(`No user found for customer ${customerId}`);
    return;
  }

  // Update subscription record
  await prisma.subscription.updateMany({
    where: {
      userId: user.id,
      stripeSubscriptionId: subscription.id,
    },
    data: {
      status: mapSubscriptionStatus(subscription.status),
      currentPeriodEnd: (subscription as unknown as { current_period_end: number }).current_period_end
        ? new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000)
        : undefined,
    },
  });

  // Update user tier based on subscription status
  if (subscription.status === "active") {
    await prisma.user.update({
      where: { id: user.id },
      data: { subscriptionTier: "PRO" },
    });
  } else if (subscription.status === "canceled" || subscription.status === "unpaid") {
    await prisma.user.update({
      where: { id: user.id },
      data: { subscriptionTier: "FREE" },
    });
  }
}

/**
 * Handle subscription deletion
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const user = await prisma.user.findFirst({
    where: { stripeCustomerId: customerId },
  });

  if (!user) {
    console.error(`No user found for customer ${customerId}`);
    return;
  }

  // Mark subscription as canceled
  await prisma.subscription.updateMany({
    where: {
      userId: user.id,
      stripeSubscriptionId: subscription.id,
    },
    data: {
      status: "CANCELED",
    },
  });

  // Revoke license key
  const revoked = await revokeLicenseKey(subscription.id);
  if (revoked) {
    console.log(`License revoked for subscription ${subscription.id}`);
  }

  // Check if user has any other active subscriptions
  const activeSubscriptions = await prisma.subscription.findFirst({
    where: {
      userId: user.id,
      status: "ACTIVE",
    },
  });

  // If no active subscriptions, downgrade to FREE
  if (!activeSubscriptions) {
    await prisma.user.update({
      where: { id: user.id },
      data: { subscriptionTier: "FREE" },
    });
  }
}

/**
 * Handle successful invoice payment
 */
async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // Subscription renewals are handled automatically by Stripe
  // This just confirms the payment went through
  const subscriptionId = (invoice as unknown as { subscription: string | null }).subscription;
  console.log(`Invoice ${invoice.id} paid for subscription ${subscriptionId}`);
}

/**
 * Handle failed invoice payment
 */
async function handleInvoiceFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const user = await prisma.user.findFirst({
    where: { stripeCustomerId: customerId },
  });

  if (!user) {
    return;
  }

  // Update subscription status to past_due
  const invoiceSubscriptionId = (invoice as unknown as { subscription: string | null }).subscription;
  if (invoiceSubscriptionId) {
    await prisma.subscription.updateMany({
      where: {
        userId: user.id,
        stripeSubscriptionId: invoiceSubscriptionId,
      },
      data: {
        status: "PAST_DUE",
      },
    });
  }

  console.log(`Invoice payment failed for user ${user.id}`);
}

/**
 * Map Stripe subscription status to our enum
 */
function mapSubscriptionStatus(status: Stripe.Subscription.Status): "ACTIVE" | "PAST_DUE" | "CANCELED" | "UNPAID" | "TRIALING" | "PAUSED" {
  switch (status) {
    case "active":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
      return "CANCELED";
    case "unpaid":
      return "UNPAID";
    case "trialing":
      return "TRIALING";
    case "incomplete":
    case "incomplete_expired":
      return "ACTIVE"; // Treat incomplete as active for now
    case "paused":
      return "PAUSED";
    default:
      return "ACTIVE";
  }
}
