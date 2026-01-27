# Production Environment Variables

## Required for Production Deployment

This document lists all environment variables needed for production deployment of BiblesVoice/MySpokenPages.

---

## CRITICAL - Must Have

### Database
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"
```
- Production PostgreSQL connection string
- Use a managed service like Supabase, Railway, or AWS RDS

### NextAuth
```env
NEXTAUTH_SECRET="generate-a-secure-random-string-here"
NEXTAUTH_URL="https://biblesvoice.com"
```
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL`: Your production domain (no trailing slash)

### Cloudflare R2 Storage
```env
R2_ACCOUNT_ID="your-account-id"
R2_ENDPOINT="https://your-account-id.r2.cloudflarestorage.com"
R2_ACCESS_KEY_ID="your-access-key"
R2_SECRET_ACCESS_KEY="your-secret-key"
R2_BUCKET_NAME="biblesvoice-bibles"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"  # IMPORTANT: Needed for Bible catalog
```
- `R2_PUBLIC_URL`: Get from Cloudflare Dashboard > R2 > Your Bucket > Settings > Public Access
- Required for serving Bible files and catalog.json

---

## PAYMENTS - Stripe

### API Keys
```env
STRIPE_SECRET_KEY="sk_live_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```
- Get from: https://dashboard.stripe.com/apikeys
- Use LIVE keys for production (not test keys)

### Price IDs (Create products in Stripe Dashboard first)
```env
# Subscriptions
STRIPE_PRICE_PRO_MONTHLY="price_..."    # $4.99/month
STRIPE_PRICE_PRO_YEARLY="price_..."     # $49/year

# One-time purchases
STRIPE_PRICE_BIBLE_SINGLE="price_..."   # $1.99 single Bible
STRIPE_PRICE_BIBLE_BUNDLE_3="price_..." # $4.99 3-Bible bundle
STRIPE_PRICE_BIBLE_BUNDLE_10="price_..."# $9.99 10-Bible bundle
STRIPE_PRICE_VOICE_PACK_5="price_..."   # $2.99 5-voice pack
STRIPE_PRICE_VOICE_PACK_15="price_..."  # $6.99 15-voice pack
STRIPE_PRICE_VOICE_TRAINING="price_..." # $49 custom voice training

# Add-ons
STRIPE_PRICE_ADDON_ANALYTICS="price_..."
STRIPE_PRICE_ADDON_CLOUD_BACKUP="price_..."
STRIPE_PRICE_ADDON_BUNDLE="price_..."
```

---

## AUTHENTICATION - OAuth Providers

### Google OAuth
```env
GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-..."
```
- Get from: https://console.cloud.google.com/apis/credentials
- Add authorized redirect URI: `https://biblesvoice.com/api/auth/callback/google`

### Apple OAuth
```env
APPLE_ID="com.biblesvoice.app"
APPLE_SECRET="..."
```
- Get from: https://developer.apple.com/account/resources/identifiers
- Requires Apple Developer account ($99/year)

---

## VOICE TRAINING - Cloud GPU

### Replicate (GPT-SoVITS Training)
```env
REPLICATE_API_TOKEN="r8_..."
VOICE_TRAINING_WEBHOOK_URL="https://biblesvoice.com/api/voice/train/webhook"
```
- Get from: https://replicate.com/account/api-tokens
- Cost: ~$1.50 per voice training

### GPT-SoVITS Inference Server
```env
SOVITS_INFERENCE_URL="https://your-gpu-server.com"
```
- Only set if you have a GPU server running GPT-SoVITS
- Leave unset to disable trained voice TTS (falls back to Piper)

---

## LICENSING SYSTEM

```env
LICENSING_SERVER_URL="https://bubba-nugget.com"
LICENSING_API_KEY="your-api-key"
```
- Integration with bubba-nugget.com license key system
- Contact system admin for API key

---

## COMMUNICATION - Email/SMS/Voice

### DialYourCalls (Email, SMS, Voice Verification)
```env
DIALYOURCALLS_API_KEY="..."
```
- Get from: https://dialyourcalls.com
- Used for:
  - Email verification
  - Password reset emails
  - SMS 2FA (future)
  - Voice verification (future)

**Note:** Until this is configured, verification emails are logged to console only.

---

## OPTIONAL - Translation Services

```env
GOOGLE_TRANSLATE_API_KEY="..."
DEEPL_API_KEY="..."
```
- For automatic book/Bible translation
- Not required for core functionality

---

---

## Environment Files

### Development
Copy `.env.example` to `.env` and fill in development values.

### Production
Set environment variables in your hosting platform:
- Vercel: Project Settings > Environment Variables
- Railway: Variables tab
- Cloudflare Pages: Settings > Environment Variables

---

## Checklist Before Production

- [ ] Database migrated (`npx prisma migrate deploy`)
- [ ] R2 bucket created and public access enabled
- [ ] R2_PUBLIC_URL set
- [ ] Stripe products/prices created
- [ ] Stripe webhook endpoint configured
- [ ] OAuth redirect URIs configured
- [ ] NEXTAUTH_SECRET is unique and secure
- [ ] All sensitive keys are set
- [ ] Test payments work in live mode

---

## Quick Start Template

```env
# Copy this to your production environment

# Database
DATABASE_URL=""

# Auth
NEXTAUTH_SECRET=""
NEXTAUTH_URL="https://biblesvoice.com"

# R2 Storage
R2_ACCOUNT_ID=""
R2_ENDPOINT=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET_NAME="biblesvoice-bibles"
R2_PUBLIC_URL=""

# Stripe
STRIPE_SECRET_KEY=""
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""
STRIPE_WEBHOOK_SECRET=""
STRIPE_PRICE_PRO_MONTHLY=""
STRIPE_PRICE_PRO_YEARLY=""

# OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Voice Training
REPLICATE_API_TOKEN=""
VOICE_TRAINING_WEBHOOK_URL=""

# Communication
DIALYOURCALLS_API_KEY=""

# Licensing
LICENSING_SERVER_URL="https://bubba-nugget.com"
LICENSING_API_KEY=""
```
