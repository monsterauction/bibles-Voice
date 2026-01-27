# BiblesVoice & MySpokenPages - Master Build Plan

## REVISED: January 2026 (browneyes08)

**MAJOR PIVOT: Offline-first with Capacitor + Voice Marketplace + FREE/PAID Tiers**

---

## Two Apps, One Codebase

| Domain | Purpose |
|--------|---------|
| **biblesvoice.com** | Bible-focused audio reader with all features |
| **myspokenpages.com** | General audiobook reader (same features, non-Bible) |

---

## FREE vs PAID TIERS (CONFIRMED browneyes07)

### FREE Version
| Feature | Included |
|---------|----------|
| **Bible Versions** | 4 basic (KJV, ASV, WEB, BBE) |
| **Voices** | 2 only (1 male, 1 female) |
| **Library** | NO - Cannot upload/save books |
| **Voice Training** | NO - But can PAY for trained voice ($49) |
| **Voice Marketplace** | NO access |
| **Video Library** | NO - Paid only |
| **4000+ Bible Versions** | NO - Paid only |

### PAID Version ($4.99/month OR $49/year)
| Feature | Included |
|---------|----------|
| **Bible Versions** | ALL 4000+ versions |
| **Voices** | ALL 50 Piper voices + Emotion AI |
| **Library** | YES - Upload/save unlimited books |
| **Voice Training** | YES ($49 one-time to train your voice) |
| **Voice Marketplace** | YES - Buy premium voices |
| **OCR Scanner** | YES - Scan physical books |
| **Video Library** | YES - Bible videos by book/chapter/verse (Cloudflare R2) |
| **Multi-Voice Narration** | YES - Different voices for characters |

---

## LICENSING SYSTEM (Using hetzertech.com Key System)

### Key Format
```
PRODUCT-TIER-XXXXXX-XXXXXX-XXXXXX-SIGNATURE
Example: BV-PRO-A3F2B1-C4D5E6-F7G8H9-XYZabc12
```

### How It Works
1. User signs up on biblesvoice.com or myspokenpages.com
2. Free users get no license key (limited features in app)
3. Paid users receive license key via email after Stripe payment
4. App validates key with hetzertech.com licensing server
5. Offline tokens valid for 7 days (then revalidate)
6. Machine locking: 2 devices per license (configurable)

### Integration Points
- **Licensing Server:** hetzertech.com (existing, PostgreSQL)
- **Payment:** Stripe ($4.99/mo or $49/year subscription)
- **Key Validation:** /api/license/validate endpoint
- **Offline Tokens:** 7-day validity for offline use

---

## AUTHENTICATION (CONFIRMED browneyes07)

### All Authentication Methods Enabled
| Method | Provider | Cost |
|--------|----------|------|
| **Email/Password** | NextAuth.js | FREE |
| **Email 2FA** | dialyourcalls.com API | Bundled |
| **SMS 2FA** | dialyourcalls.com API | Bundled |
| **Voice Verification** | dialyourcalls.com API | Bundled |
| **Google Login** | NextAuth.js | FREE |
| **Apple Login** | NextAuth.js | FREE |

### Communication Provider (CONFIRMED)
- **Provider:** dialyourcalls.com (user's own service)
- **API:** To be provided by user when ready
- **Features:** Email, SMS, Voice calls - all bundled

---

## PLATFORM ARCHITECTURE

### Why Capacitor (NOT Pure PWA)

| Issue | PWA on iOS | Capacitor |
|-------|------------|-----------|
| Storage limit | 50MB max | Unlimited |
| Data purge | 7-day auto-delete | Never |
| Voice models | Can't store 50 voices | Store all locally |
| App Store | No | Yes (iOS + Android) |
| Camera/OCR | Limited | Full native access |

### Tech Stack
- **Web Framework:** Next.js 14 (existing)
- **Native Wrapper:** Capacitor
- **TTS Engine:** Piper TTS (offline, 50+ voices, Apache 2.0)
- **Voice Training:** Chatterbox (charge $49 one-time)
- **OCR:** Tesseract.js (offline)
- **Storage:** SQLite (Capacitor) + IndexedDB (web)

---

## CODE TO DELETE (Wrong Implementation)

These files were built with API-based approach - **DELETE THEM:**

```
DELETE: src/lib/tts/kokoro.ts
DELETE: src/lib/tts/elevenlabs.ts
DELETE: src/app/api/tts/kokoro/route.ts
DELETE: src/app/api/tts/elevenlabs/route.ts
DELETE: src/components/tts/TTSEngineSelector.tsx
```

**KEEP:** Browser Web Speech API as fallback (already in BookReader.tsx)

---

## TTS ARCHITECTURE (NEW)

### Voice Tiers (CONFIRMED)

| Tier | Source | Cost to User | Storage |
|------|--------|--------------|---------|
| **Free (50 voices)** | Piper TTS bundled | FREE | ~2-5GB in app |
| **User's Own Voice** | Chatterbox training | $49 one-time | Local |
| **Premium/Celebrity** | Voice Marketplace | $1+ per book (rating affects price) | Download on purchase |

### How It Works

1. **Reading is 100% OFFLINE** - No internet needed
2. **Payments require internet** - Redirect to website payment page
3. **Voice models downloaded once** - Stored locally forever
4. **Per-book licensing** - New book = new charge for premium voices

### Pay-Per-Book Model

- User selects "James Earl Jones" voice
- User clicks "Read Genesis" → Redirected to payment page
- User pays $1-2 → Voice model unlocked for that book
- User wants to read "Lord of the Rings" with same voice → Pay again

---

## CONTEXTUAL EMOTION AI (CORE FEATURE)

**THE KILLER DIFFERENTIATOR - Voice changes with the story mood**

### How It Works

```
TEXT → [Emotion AI] → Detect mood → [Chatterbox] → Speak with emotion
```

### Pipeline

| Step | Technology | Purpose |
|------|------------|---------|
| 1. Text Analysis | RoBERTa/BERT (free, open source) | Detect emotion in each paragraph |
| 2. Emotion Mapping | Custom code | Convert emotion → Chatterbox parameters |
| 3. TTS Generation | Chatterbox | Generate speech with dynamic emotion |

### Chatterbox Emotion Parameters

| Parameter | Range | Effect |
|-----------|-------|--------|
| `exaggeration` | 0.0 - 1.0 | Monotone → Dramatically expressive |
| `cfg/pace` | 0.0 - 1.0 | Slow/calm → Fast/urgent |
| `temperature` | 0.0 - 1.0 | Consistent → Varied expression |

### Emotion Detection Categories

| Emotion | Chatterbox Settings | Example Text |
|---------|---------------------|--------------|
| **Excitement** | exaggeration=0.8, cfg=0.3 | "The sword clashed against steel!" |
| **Sadness** | exaggeration=0.6, cfg=0.6 | "She wept as he walked away..." |
| **Anger** | exaggeration=0.85, cfg=0.25 | "How DARE you betray me!" |
| **Fear** | exaggeration=0.7, cfg=0.4 | "Something moved in the darkness..." |
| **Joy** | exaggeration=0.75, cfg=0.35 | "We won! We actually won!" |
| **Love** | exaggeration=0.5, cfg=0.55 | "I've loved you since that day..." |
| **Neutral** | exaggeration=0.5, cfg=0.5 | "He walked to the store." |

### Processing Flow

1. User loads chapter
2. AI pre-scans paragraphs (background process)
3. Each paragraph tagged with emotion + intensity
4. Chatterbox renders speech with matching emotion
5. Seamless transitions between emotional states

### Why This Is Unique

- **NO OTHER APP** does automatic emotion-aware narration
- Audiobooks sound like professional voice actors
- Users get an immersive experience
- Works with ANY book (Bible, novels, scanned pages)

---

## VOICE MARKETPLACE (CORE FEATURE - NOT DEFERRED)

### For Voice Actors/Celebrities

1. Register on platform
2. Train voice model (we handle the tech)
3. Set their own price per book (default $1)
4. Earn royalties when users purchase

### Revenue Split (CONFIRMED)
- **70% to actor, 30% to platform**

### Pricing Model (CONFIRMED)
- **Default price:** $1 per book for non-famous voices
- **Dynamic pricing:** Rating/review system - higher rated voices cost more
- **Actor control:** Actors can set their own price

### Voice Training Cost (CONFIRMED)
- **User's own voice:** $49 ONE-TIME
- **Marketplace actors:** FREE (we want them on platform)

---

## PHASE 1: Foundation [COMPLETE]

| # | Feature | Status |
|---|---------|--------|
| 1 | Auth system (login/register) | ✅ DONE |
| 2 | Basic leather-bound reader | ✅ DONE |
| 3 | Web Speech API TTS (fallback) | ✅ DONE |
| 4 | File upload & paste text | ✅ DONE |
| 5 | Cloudflare R2 setup | ✅ DONE |
| 6 | Bible download system | ✅ DONE |
| 7 | Bible files in R2 | ✅ DONE (4 translations) |

---

## PHASE 2: Offline TTS + Emotion AI [COMPLETE]

| # | Feature | Status | Description |
|---|---------|--------|-------------|
| 8 | **Delete wrong TTS code** | ✅ DONE | Removed Kokoro/ElevenLabs API files |
| 9 | **Integrate Piper TTS** | ✅ DONE | 50+ free offline voices via @mintplex-labs/piper-tts-web |
| 10 | **Emotion-aware TTS** | ✅ DONE | Transformers.js (browser-based, distilbert) |
| 11 | **Emotion Detection AI** | ✅ DONE | distilbert-base-uncased-finetuned-sst-2-english |
| 12 | **Emotion → TTS Mapping** | ✅ DONE | Maps emotion to voice style + pacing |
| 13 | **Voice selector UI** | ✅ DONE | Browse/preview/select voices |
| 14 | **Local voice storage** | ✅ DONE | Download & cache voice models |
| 15 | **Capacitor setup** | ✅ DONE | App wrapped for iOS/Android

**NOTE:** Chatterbox is Python-only (not browser-compatible). We use Transformers.js for emotion detection instead.

---

## PHASE 3: Voice Training & Marketplace [MOSTLY COMPLETE]

| # | Feature | Status | Description |
|---|---------|--------|-------------|
| 16 | **User voice training** | ✅ DONE | Record samples → train model → $49 charge |
| 17 | **Marketplace backend** | ✅ DONE | Actor registration, voice uploads, approvals |
| 18 | **Payment system** | ✅ DONE | Per-book licensing, Stripe integration, 70/30 split |
| 19 | **Rating/review system** | ✅ DONE | Reviews with verified purchase flag |
| 20 | **Voice store UI** | ⬜ TODO | Browse actors, preview voices, purchase

---

## PHASE 4: Scanner & File Support [TODO]

| # | Feature | Status | Description |
|---|---------|--------|-------------|
| 21 | **OCR Engine (Tesseract.js)** | ⬜ TODO | Extract text from images - OFFLINE |
| 22 | **Camera Capture** | ⬜ TODO | Native camera via Capacitor |
| 23 | **EPUB Support** | ⬜ TODO | Parse and read EPUB ebooks |
| 24 | **PDF Support** | ⬜ TODO | Extract text from PDF files |

---

## PHASE 5: Smart Multi-Voice Narration [TODO]

| # | Feature | Status | Description |
|---|---------|--------|-------------|
| 25 | **AI Context Scanner** | ⬜ TODO | Detect characters, dialogue, narration |
| 26 | **Character Voice Assignment** | ⬜ TODO | Auto-assign voices by age/sex/role |
| 27 | **Multi-Voice Engine** | ⬜ TODO | Seamless voice switching during playback |

---

## FUTURE PHASES (6-10)

- Phase 6: AI Features (Ask Your Book, Cross-References, Semantic Search)
- Phase 7: Immersion (Soundscapes, Karaoke Highlighting, Journaling)
- Phase 8: Gamification (Streaks, Bookshelf, Badges)
- Phase 9: Community (Reading Circles, Family Voice Casting)
- Phase 10: Advanced (AR Overlay, Library Scanner, Sermon Prep)

---

## DECISIONS CONFIRMED

### Pricing & Tiers (browneyes07)
1. **Subscription price:** $4.99/month OR $49/year ✅
2. **FREE tier:** 4 Bibles, 2 voices, no library ✅
3. **PAID tier:** All features, all voices, all Bibles ✅

### Voice Marketplace
4. **Voice actor revenue split:** 70% actor / 30% platform ✅
5. **User voice training price:** $49 one-time ✅
6. **Premium voice per-book price:** $1 default, rating system affects price, actors can set own ✅
7. **Free voices:** Bundle all 50 Piper voices in app (PAID users only) ✅

### Licensing & Auth
8. **License system:** hetzertech.com key system (RSA-4096 signed) ✅
9. **Authentication:** Email/Password + Google + Apple + 2FA ✅
10. **2FA provider:** dialyourcalls.com (user's own API) ✅
11. **Machine limit:** 2 devices per license ✅
12. **Offline tokens:** 7-day validity ✅

---

## TECHNOLOGY STACK (CONFIRMED)

| Component | Technology | License | Cost |
|-----------|------------|---------|------|
| **Platform** | Capacitor (hybrid native) | MIT | FREE |
| **Free TTS** | Piper TTS (50+ voices) | MIT | FREE |
| **Premium TTS** | Chatterbox (emotion control) | MIT | FREE |
| **Voice Training** | Chatterbox | MIT | FREE |
| **Emotion Detection** | RoBERTa/BERT | Open source | FREE |
| **OCR** | Tesseract.js | Apache 2.0 | FREE |

---

## IMMEDIATE NEXT STEPS

### Phase 2A: Licensing & Tiers ✅ COMPLETE (browneyes08)
1. ✅ Delete wrong TTS code (Kokoro/ElevenLabs API files)
2. ✅ Add BiblesVoice product to hetzertech.com licensing database
3. ✅ Create FREE and PAID tiers in licensing system
4. ✅ Integrate license validation into app
5. ✅ Add Stripe subscription flow ($4.99/mo, $49/year)
6. ✅ Implement feature gating (FREE vs PAID)
7. ✅ Add Google + Apple OAuth login
8. ⬜ Integrate dialyourcalls.com API for 2FA (WAITING FOR API)

### Phase 2B: Offline TTS + Emotion AI ✅ COMPLETE (browneyes08)
9. ✅ Set up Capacitor in existing Next.js project
10. ✅ Integrate Piper TTS (50 voices for PAID users, 2 for FREE)
11. ✅ Emotion-aware TTS (Transformers.js - Chatterbox is Python-only)
12. ✅ Emotion detection (distilbert via Transformers.js)
13. ✅ Build voice selector UI with previews

### Phase 3: Voice Training & Marketplace ✅ MOSTLY COMPLETE (browneyes08)
14. ✅ User voice training ($49 one-time)
15. ✅ Marketplace backend (actor registration)
16. ✅ Payment system (per-book licensing, 70/30 split)
17. ✅ Rating/review system
18. ⬜ Voice Store UI (marketplace browsing page)

### Phase 4: Scanner & File Support ⬜ TODO
19. ⬜ OCR Engine (Tesseract.js)
20. ⬜ Camera Capture (Capacitor)
21. ⬜ EPUB Support
22. ⬜ PDF Support

### Phase 5: Smart Multi-Voice ⬜ TODO
23. ⬜ AI Context Scanner (detect characters/dialogue)
24. ⬜ Character Voice Assignment
25. ⬜ Multi-Voice Engine
