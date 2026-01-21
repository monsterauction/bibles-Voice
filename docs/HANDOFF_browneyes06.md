# HANDOFF - BiblesVoice / MySpokenPages
## Session: browneyes06

---

## SESSION CHAIN INFO
- **Current Session ID:** browneyes06
- **Keyword:** browneyes06
- **Date:** 2026-01-11
- **Previous Session:** browneyes05
- **Status:** Super God Mode Audit COMPLETE - App verified working

---

## WHAT WAS COMPLETED THIS SESSION (browneyes06)

### Super God Mode App Audit - COMPLETE
Performed comprehensive analysis of entire codebase (33+ files) to verify:
- Authorization works correctly
- No dead links or broken buttons
- No unfinished stubs causing issues
- Proper data flow design

### Audit Results Summary

| System | Status | Notes |
|--------|--------|-------|
| Authentication | ✅ WORKING | NextAuth + Credentials + JWT |
| Navigation | ✅ NO DEAD LINKS | All routes functional |
| Bible Download | ✅ PROPERLY DESIGNED | R2 → Signed URLs → IndexedDB |
| Web Speech TTS | ✅ WORKING | Voice selection, speed, pitch |
| Translator API | ✅ BUILT | LibreTranslate endpoint works |
| Translator UI | ⚠️ NOT INTEGRATED | Components exist but not in Bible reader |
| Database Schema | ✅ COMPREHENSIVE | 17+ models, all relationships defined |

---

## IDENTIFIED ISSUES (Not Yet Fixed)

### Priority 1: Translator Integration
- `TranslatePanel.tsx` and `TranslateButton.tsx` are fully built
- `/api/translate` endpoint works with LibreTranslate
- **NOT YET** added to the Bible reader page
- Easy fix: Import and add TranslateButton to `/bible/page.tsx`

### Priority 2: Empty Lib Folders
These are stubs for future phases - not broken, just not implemented:
- `src/lib/tts/` - For Kokoro-82M and ElevenLabs (Phase 2)
- `src/lib/ocr/` - For Tesseract.js (Phase 3)
- `src/lib/epub/` - For EPUB parsing (Phase 3)
- `src/lib/pdf/` - For PDF extraction (Phase 3)

### Priority 3: Orphaned Page
- `/design-showcase` page exists but is not linked from anywhere
- Likely a development artifact - can be removed or linked

---

## VERIFIED WORKING FLOWS

### Auth Flow
```
Login: /login → signIn("credentials") → JWT → session cookie
Register: /register → POST /api/auth/register → bcrypt(12) → database → auto-login
Protected: middleware checks session → redirects to /login if missing
```

### Bible Download Flow
```
1. User visits /bible/downloads
2. Frontend calls GET /api/bible/catalog
3. API returns translations from PostgreSQL
4. User clicks "Download KJV"
5. Frontend calls GET /api/bible/download/kjv
6. API generates signed R2 URL (1hr expiry)
7. Frontend fetches JSON from R2
8. Frontend stores in IndexedDB via Dexie.js
9. User can now read offline
```

### Translation Flow (API only, not integrated)
```
1. POST /api/translate with { text, targetLanguage, engine: "libre" }
2. API calls LibreTranslate (libre.translate.api)
3. Returns { translated: "...", detected: "en" }
4. Caches result for offline access
```

---

## PROJECT STRUCTURE (Key Files)

```
E:\MySpokenPages\app\src\
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Login form
│   │   └── register/page.tsx       # Register form
│   ├── (dashboard)/
│   │   ├── library/page.tsx        # Book library
│   │   ├── bible/
│   │   │   ├── page.tsx            # Bible reader (needs translator)
│   │   │   └── downloads/page.tsx  # Download manager
│   │   └── reader/[id]/page.tsx    # Dynamic book reader
│   └── api/
│       ├── auth/
│       │   ├── register/route.ts   # User registration
│       │   └── [...nextauth]/route.ts
│       ├── bible/
│       │   ├── catalog/route.ts    # Get translations
│       │   ├── download/[code]/route.ts  # Signed URL
│       │   ├── preview/[code]/route.ts   # Sample verses
│       │   └── user-downloads/route.ts   # Track downloads
│       └── translate/
│           ├── route.ts            # LibreTranslate API
│           └── detect/route.ts     # Language detection
├── components/
│   ├── reader/BookReader.tsx       # Leather-bound reader
│   ├── translator/
│   │   ├── TranslatePanel.tsx      # Full chapter translation
│   │   └── TranslateButton.tsx     # Single text translate
│   └── providers/SessionProvider.tsx
├── lib/
│   ├── auth.ts                     # NextAuth config
│   ├── db/index.ts                 # Prisma client
│   ├── r2/client.ts                # Cloudflare R2
│   ├── bible/indexeddb.ts          # Dexie.js storage
│   └── translator/index.ts         # Translation engines
└── types/
    └── next-auth.d.ts              # Type extensions
```

---

## CREDENTIALS (in .env)

```
R2_ACCOUNT_ID=eae5658ac7c5b18afd34467bb2cc1b18
R2_ENDPOINT=https://eae5658ac7c5b18afd34467bb2cc1b18.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=cd17fb73893a9fe33ea9ff3a0f16b74a
R2_SECRET_ACCESS_KEY=7acc977b68486778ba9620a8df533744a5cabb33be4c66c4830388a552d8f9c8
R2_BUCKET_NAME=biblesvoice-bibles
```

---

## HOW TO RUN

```bash
cd E:\MySpokenPages\app
npm run dev
```

Then open:
- http://localhost:3000 - Landing page
- http://localhost:3000/bible/downloads - Download Bibles
- http://localhost:3000/bible - Read Bibles
- http://localhost:3000/library - Book library

---

## PHASE STATUS

| Phase | Name | Status |
|-------|------|--------|
| 1 | Foundation | ✅ COMPLETE |
| 2 | Translation & Premium Voice | 90% - Voice Profiles remaining |
| 3 | Scanner & File Support | ⬜ Pending |
| 4 | Smart Multi-Voice AI | ⬜ Pending |
| 5-10 | Future phases | ⬜ Pending |

---

## WORK COMPLETED (browneyes06 continued)

### Translator Integration ✅
- Integrated `TranslatePanel` into Bible reader
- Added "Translate" button in TTS controls bar
- Modal opens with full chapter translation
- 20+ languages via LibreTranslate

### Kokoro-82M TTS ✅ (54 Voices)
- `src/lib/tts/kokoro.ts` - Voice definitions + API
- `/api/tts/kokoro/route.ts` - API endpoint
- 8 languages: EN, ES, FR, JA, KO, ZH, IT, PT
- Cost: ~$0.81/hour via Replicate
- Requires: `REPLICATE_API_TOKEN`

### ElevenLabs TTS ✅ (24 Voices)
- `src/lib/tts/elevenlabs.ts` - Voice definitions + API
- `/api/tts/elevenlabs/route.ts` - API endpoint
- Premium lifelike voices
- Cost: $5-$1320/month tiers
- Requires: `ELEVENLABS_API_KEY`

### TTSEngineSelector Component ✅
- `src/components/tts/TTSEngineSelector.tsx`
- Unified UI for 3 engines (Browser/Kokoro/ElevenLabs)
- Auto-detects which engines are configured
- Integrated into Bible reader

### Files Created
1. `src/lib/tts/kokoro.ts`
2. `src/lib/tts/elevenlabs.ts`
3. `src/app/api/tts/kokoro/route.ts`
4. `src/app/api/tts/elevenlabs/route.ts`
5. `src/components/tts/TTSEngineSelector.tsx`

### Files Modified
1. `src/app/(dashboard)/bible/page.tsx` - TranslatePanel + TTSEngineSelector
2. `.env` - TTS API token placeholders

---

## NEXT SESSION TASKS

### Phase 2 Final Task:
1. **Voice Profiles** - Save favorite voice settings per user/book

### Phase 3 (Scanner & Files):
2. **OCR Engine** - Tesseract.js text extraction
3. **Camera Capture** - Phone/webcam page scanning
4. **EPUB Support** - Parse and read EPUB ebooks
5. **PDF Support** - Extract text from PDFs

### Monetization Decision Needed:
- BYOK (users bring own API keys)
- Pre-generate Bible audio (one-time ~$3000)
- Credit system (users buy TTS credits)
- Tiered subscription (Free=Browser, Premium=AI)

---

## RULES TO FOLLOW

1. **NEVER ASSUME** - Always give user choices
2. **NEVER DEPLOY TO VPS** without explicit "Deploy" command
3. **ASK BEFORE ACTING** - No changes without confirmation
4. **UPDATE KEYWORD** - Increment to browneyes07 next session
5. **READ HANDOFF FIRST** - Always read this file at session start

---

## FULL ROADMAP REFERENCE

See: `C:\Users\Graphics PC\.claude\plans\frolicking-sparking-mountain.md`
