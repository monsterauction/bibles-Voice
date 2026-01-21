# BiblesVoice Monetization Specification

**Created:** January 2026 (browneyes10 session)
**Status:** IMPLEMENTED

---

## Overview

BiblesVoice uses a hybrid freemium model combining:
1. **Subscription tiers** (monthly/yearly)
2. **Micro-purchases** (one-time permanent unlocks)
3. **Monthly add-ons** (optional recurring features)

---

## Tier System

### FREE Tier ($0)

| Feature | Access |
|---------|--------|
| Bible Versions | 4 (KJV, ASV, WEB, BBE) |
| Voices | 2 (1 male, 1 female - Kokoro 82M) |
| Reading Time | Unlimited |
| Audio Playback | Yes |
| Karaoke Highlighting | Yes |
| Sleep Timer | Yes |
| Basic Search | Yes |
| Bookmarks | Yes (local only) |
| **Library (Book Upload)** | **NO** |
| **OCR Scanner** | **NO** |
| **Voice Marketplace** | Browse only |
| **Cloud Sync** | **NO** |
| **Multi-Voice** | **NO** |
| **Soundscapes** | **NO** |
| **Dictionary/Lexicon** | **NO** |
| **Multi-View Panels** | **NO** |

### PAID Tier ($4.99/mo or $49/year)

| Feature | Access |
|---------|--------|
| Bible Versions | ALL 5,323+ |
| Voices | 50+ (Orpheus 3B premium) |
| All Features | Full access |

---

## Micro-Purchases

### One-Time (Permanent)

| Item | Price | Stripe Product ID |
|------|-------|-------------------|
| Individual Bible | $1.99 | `price_bible_single` |
| Bible Bundle (3) | $3.99 | `price_bible_bundle_3` |
| Bible Bundle (10) | $9.99 | `price_bible_bundle_10` |
| Voice Pack (5) | $2.99 | `price_voice_pack_5` |
| Voice Pack (15) | $6.99 | `price_voice_pack_15` |
| Voice Training | $49 | `price_voice_training` |

### Monthly Add-Ons

| Item | Price | Stripe Product ID |
|------|-------|-------------------|
| Reading Analytics | $1.99/mo | `price_addon_analytics` |
| Cloud Backup | $2.99/mo | `price_addon_cloud_backup` |
| Add-On Bundle | $3.99/mo | `price_addon_bundle` |

---

## Voice Marketplace

| Item | Price | Revenue Split |
|------|-------|---------------|
| Voice Training (users) | $49 | 100% platform |
| Voice Training (actors) | FREE | N/A |
| Per-Book Voice License | $1+ (actor sets) | 70% actor / 30% platform |

---

## Database Schema

### New Tables Added

```prisma
model MicroPurchase {
  id              String   @id @default(cuid())
  userId          String
  itemType        PurchaseItemType
  itemId          String?
  amount          Float
  status          PurchaseStatus
  stripePaymentId String?
  createdAt       DateTime @default(now())
  expiresAt       DateTime?
}

model UnlockedBible {
  id        String   @id @default(cuid())
  userId    String
  bibleCode String
  source    UnlockSource
  @@unique([userId, bibleCode])
}

model UnlockedVoicePack {
  id          String   @id @default(cuid())
  userId      String
  voicePackId String
  source      UnlockSource
  @@unique([userId, voicePackId])
}

model Subscription {
  id                   String   @id @default(cuid())
  userId               String
  planType             SubscriptionPlan
  status               SubscriptionStatus
  stripeSubscriptionId String?
  currentPeriodEnd     DateTime?
}

model PromoCode {
  id         String   @id @default(cuid())
  code       String   @unique
  unlockType PromoUnlockType
  maxUses    Int?
  isActive   Boolean  @default(true)
}
```

---

## Feature Gating

### Implementation: `src/lib/licensing/feature-gates.ts`

```typescript
// Check feature access
const result = await canAccess(userId, 'library_upload')
if (!result.allowed) {
  // Show upgrade prompt
}

// Check Bible access
const bibleAccess = await canAccessBible(userId, 'NIV')
if (!bibleAccess.allowed) {
  // Show purchase option
}

// Get all accessible Bibles
const { freeBibles, purchasedBibles, hasAllAccess } =
  await getAccessibleBibles(userId)
```

### Feature List

- `library_upload`
- `ocr_scanner`
- `voice_marketplace`
- `cloud_sync`
- `multi_voice`
- `soundscapes`
- `dictionary`
- `multi_view`
- `semantic_search`
- `reading_analytics`
- `premium_voices`
- `all_bibles`

---

## Stripe Configuration

### Environment Variables

```env
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Subscription prices
STRIPE_PRICE_PRO_MONTHLY=price_xxx
STRIPE_PRICE_PRO_YEARLY=price_xxx

# One-time purchases
STRIPE_PRICE_BIBLE_SINGLE=price_xxx
STRIPE_PRICE_BIBLE_BUNDLE_3=price_xxx
STRIPE_PRICE_BIBLE_BUNDLE_10=price_xxx
STRIPE_PRICE_VOICE_PACK_5=price_xxx
STRIPE_PRICE_VOICE_PACK_15=price_xxx
STRIPE_PRICE_VOICE_TRAINING=price_xxx

# Monthly add-ons
STRIPE_PRICE_ADDON_ANALYTICS=price_xxx
STRIPE_PRICE_ADDON_CLOUD_BACKUP=price_xxx
STRIPE_PRICE_ADDON_BUNDLE=price_xxx
```

### Create Products in Stripe Dashboard

1. Go to Products > Add Product
2. Create each product with matching price
3. Copy price ID to .env file

---

## Upgrade Prompt Locations

### Soft Prompts (Non-blocking)

1. Bible browser - "Unlock 5,000+ translations" banner
2. Voices tab - "Get premium voices" badge
3. Bookmarks - "Sync your progress" tooltip
4. Library tab - "Upload your books" card

### Hard Prompts (Blocking)

1. Upload Book -> "Upgrade to access Library"
2. Download non-free Bible -> "Buy for $1.99 or subscribe"
3. Purchase Voice -> "Subscribe to access Marketplace"
4. Start OCR Scan -> "OCR requires PAID subscription"
5. Access Dictionary -> "Dictionary requires subscription"
6. Use Multi-View -> "Multi-View requires subscription"

---

## Bible Catalog

### Location
- **SQLite files**: `E:\Bible_Versions_CONVERTED\sqlite\` (5,323 files, 6.1 GB)
- **Catalog JSON**: `E:\Bible_Versions_CONVERTED\bible_catalog.json`
- **PostgreSQL SQL**: `E:\Bible_Versions_CONVERTED\postgres_import.sql`

### Statistics

| Metric | Value |
|--------|-------|
| Total Translations | 5,323 |
| FREE Tier | 124 (KJV/ASV/WEB/BBE variants) |
| PAID Tier | 5,199 |
| Total Verses | 92,751,546 |
| Compressed Size | 6.1 GB |

---

## Implementation Files

| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Database models for purchases |
| `src/lib/licensing/feature-gates.ts` | Access control functions |
| `src/lib/licensing/index.ts` | Licensing service |
| `src/lib/stripe/index.ts` | Stripe products & checkout |

---

## Testing Checklist

### Test Accounts

- [ ] FREE user (no purchases)
- [ ] FREE user with micro-purchases
- [ ] PAID monthly subscriber
- [ ] PAID annual subscriber

### Feature Gating Tests

- [ ] FREE users blocked from PAID features
- [ ] Unlock after individual purchase works
- [ ] Subscription unlocks all features
- [ ] Expired subscription reverts to FREE

### Purchase Flow Tests

- [ ] Individual Bible purchase
- [ ] Bible bundle purchase
- [ ] Voice pack purchase
- [ ] Subscription signup (monthly)
- [ ] Subscription signup (yearly)
- [ ] Subscription cancellation
- [ ] Add-on purchase

### Upgrade Prompt Tests

- [ ] Prompts appear at correct locations
- [ ] Prompts link to correct purchase flows
- [ ] Prompts disappear after purchase

---

## Next Steps

1. [ ] Create Stripe products in dashboard
2. [ ] Run Prisma migration for new tables
3. [ ] Import Bible catalog to PostgreSQL
4. [ ] Upload SQLite files to R2
5. [ ] Add upgrade prompt components to UI
6. [ ] Test complete purchase flows
