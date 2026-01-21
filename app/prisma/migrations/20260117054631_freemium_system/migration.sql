-- CreateEnum
CREATE TYPE "VoiceTrainingStatus" AS ENUM ('PENDING', 'PAID', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "VoiceGender" AS ENUM ('MALE', 'FEMALE', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "PurchaseItemType" AS ENUM ('BIBLE_SINGLE', 'BIBLE_BUNDLE_3', 'BIBLE_BUNDLE_10', 'VOICE_PACK_5', 'VOICE_PACK_15', 'VOICE_TRAINING', 'ADDON_ANALYTICS', 'ADDON_CLOUD_BACKUP', 'SUBSCRIPTION_MONTHLY', 'SUBSCRIPTION_YEARLY');

-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "UnlockSource" AS ENUM ('FREE_TIER', 'SUBSCRIPTION', 'SINGLE_PURCHASE', 'BUNDLE_PURCHASE', 'PROMO_CODE', 'GIFT');

-- CreateEnum
CREATE TYPE "SubscriptionPlan" AS ENUM ('MONTHLY', 'YEARLY');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'TRIALING', 'PAUSED');

-- CreateEnum
CREATE TYPE "PromoUnlockType" AS ENUM ('FREE_SUBSCRIPTION_DAYS', 'FREE_BIBLE', 'DISCOUNT_PERCENT', 'DISCOUNT_AMOUNT');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "VoiceEngine" ADD VALUE 'PIPER';
ALTER TYPE "VoiceEngine" ADD VALUE 'CHATTERBOX';

-- CreateTable
CREATE TABLE "ClonedVoice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sampleUrl" TEXT NOT NULL,
    "sampleDuration" DOUBLE PRECISION NOT NULL,
    "status" "VoiceTrainingStatus" NOT NULL DEFAULT 'PENDING',
    "modelUrl" TEXT,
    "errorMessage" TEXT,
    "paymentId" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "trainedAt" TIMESTAMP(3),

    CONSTRAINT "ClonedVoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketplaceVoice" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "previewUrl" TEXT NOT NULL,
    "modelUrl" TEXT NOT NULL,
    "pricePerBook" DOUBLE PRECISION NOT NULL DEFAULT 1.00,
    "minPrice" DOUBLE PRECISION NOT NULL DEFAULT 0.50,
    "maxPrice" DOUBLE PRECISION,
    "language" TEXT NOT NULL DEFAULT 'en',
    "gender" "VoiceGender" NOT NULL,
    "style" TEXT,
    "tags" TEXT[],
    "totalPurchases" INTEGER NOT NULL DEFAULT 0,
    "totalRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avgRating" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceVoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoicePurchase" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "voiceId" TEXT NOT NULL,
    "bookId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "actorShare" DOUBLE PRECISION NOT NULL,
    "platformShare" DOUBLE PRECISION NOT NULL,
    "paymentId" TEXT NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoicePurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoiceReview" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "voiceId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "content" TEXT,
    "isVerifiedPurchase" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VoiceReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MicroPurchase" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemType" "PurchaseItemType" NOT NULL,
    "itemId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "stripePaymentId" TEXT,
    "stripeInvoiceId" TEXT,
    "stripeReceiptUrl" TEXT,
    "status" "PurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "MicroPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnlockedBible" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bibleCode" TEXT NOT NULL,
    "source" "UnlockSource" NOT NULL,
    "purchaseId" TEXT,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UnlockedBible_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnlockedVoicePack" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "voicePackId" TEXT NOT NULL,
    "source" "UnlockSource" NOT NULL,
    "purchaseId" TEXT,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UnlockedVoicePack_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planType" "SubscriptionPlan" NOT NULL,
    "priceAmount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "stripeSubscriptionId" TEXT,
    "stripeCustomerId" TEXT,
    "stripePriceId" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "currentPeriodStart" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "canceledAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "trialStart" TIMESTAMP(3),
    "trialEnd" TIMESTAMP(3),

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromoCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "unlockType" "PromoUnlockType" NOT NULL,
    "unlockValue" TEXT,
    "maxUses" INTEGER,
    "currentUses" INTEGER NOT NULL DEFAULT 0,
    "maxUsesPerUser" INTEGER NOT NULL DEFAULT 1,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PromoCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromoRedemption" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "promoCodeId" TEXT NOT NULL,
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PromoRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ClonedVoice_userId_idx" ON "ClonedVoice"("userId");

-- CreateIndex
CREATE INDEX "MarketplaceVoice_actorId_idx" ON "MarketplaceVoice"("actorId");

-- CreateIndex
CREATE INDEX "MarketplaceVoice_isActive_isApproved_idx" ON "MarketplaceVoice"("isActive", "isApproved");

-- CreateIndex
CREATE INDEX "VoicePurchase_userId_idx" ON "VoicePurchase"("userId");

-- CreateIndex
CREATE INDEX "VoicePurchase_voiceId_idx" ON "VoicePurchase"("voiceId");

-- CreateIndex
CREATE INDEX "VoiceReview_voiceId_idx" ON "VoiceReview"("voiceId");

-- CreateIndex
CREATE UNIQUE INDEX "VoiceReview_userId_voiceId_key" ON "VoiceReview"("userId", "voiceId");

-- CreateIndex
CREATE INDEX "MicroPurchase_userId_idx" ON "MicroPurchase"("userId");

-- CreateIndex
CREATE INDEX "MicroPurchase_itemType_idx" ON "MicroPurchase"("itemType");

-- CreateIndex
CREATE INDEX "MicroPurchase_status_idx" ON "MicroPurchase"("status");

-- CreateIndex
CREATE INDEX "UnlockedBible_userId_idx" ON "UnlockedBible"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UnlockedBible_userId_bibleCode_key" ON "UnlockedBible"("userId", "bibleCode");

-- CreateIndex
CREATE INDEX "UnlockedVoicePack_userId_idx" ON "UnlockedVoicePack"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UnlockedVoicePack_userId_voicePackId_key" ON "UnlockedVoicePack"("userId", "voicePackId");

-- CreateIndex
CREATE INDEX "Subscription_userId_idx" ON "Subscription"("userId");

-- CreateIndex
CREATE INDEX "Subscription_status_idx" ON "Subscription"("status");

-- CreateIndex
CREATE UNIQUE INDEX "PromoCode_code_key" ON "PromoCode"("code");

-- CreateIndex
CREATE INDEX "PromoRedemption_promoCodeId_idx" ON "PromoRedemption"("promoCodeId");

-- CreateIndex
CREATE UNIQUE INDEX "PromoRedemption_userId_promoCodeId_key" ON "PromoRedemption"("userId", "promoCodeId");

-- AddForeignKey
ALTER TABLE "ClonedVoice" ADD CONSTRAINT "ClonedVoice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceVoice" ADD CONSTRAINT "MarketplaceVoice_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoicePurchase" ADD CONSTRAINT "VoicePurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoicePurchase" ADD CONSTRAINT "VoicePurchase_voiceId_fkey" FOREIGN KEY ("voiceId") REFERENCES "MarketplaceVoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoiceReview" ADD CONSTRAINT "VoiceReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoiceReview" ADD CONSTRAINT "VoiceReview_voiceId_fkey" FOREIGN KEY ("voiceId") REFERENCES "MarketplaceVoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MicroPurchase" ADD CONSTRAINT "MicroPurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnlockedBible" ADD CONSTRAINT "UnlockedBible_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnlockedVoicePack" ADD CONSTRAINT "UnlockedVoicePack_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromoRedemption" ADD CONSTRAINT "PromoRedemption_promoCodeId_fkey" FOREIGN KEY ("promoCodeId") REFERENCES "PromoCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
