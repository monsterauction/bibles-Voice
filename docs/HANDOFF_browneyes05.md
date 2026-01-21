# HANDOFF - BiblesVoice / MySpokenPages
## Session: browneyes05

---

## SESSION CHAIN INFO
- **Current Session ID:** browneyes05
- **Keyword:** browneyes05
- **Date:** 2026-01-11
- **Previous Session:** browneyes03
- **Status:** Phase 1 COMPLETE - Bible system fully operational

---

## WHAT WAS COMPLETED THIS SESSION (browneyes05)

### Cloudflare R2 Setup - COMPLETE
- Created Cloudflare account (info@biblesvoice.com)
- Created R2 bucket: `biblesvoice-bibles`
- Generated API token with Object Read & Write permissions
- Added credentials to `.env` file:
  - R2_ACCOUNT_ID
  - R2_ENDPOINT
  - R2_ACCESS_KEY_ID
  - R2_SECRET_ACCESS_KEY
  - R2_BUCKET_NAME

### Bible Database - COMPLETE
- Downloaded 4 public domain translations:
  - KJV - King James Version (31,100 verses, 8.22 MB)
  - ASV - American Standard Version (31,104 verses, 7.95 MB)
  - WEB - World English Bible (31,100 verses, 8.22 MB)
  - BBE - Bible in Basic English (31,104 verses, 7.95 MB)
- Uploaded all to R2 bucket (32.35 MB total)
- Seeded PostgreSQL database with catalog

### Scripts Created
- `scripts/download-bibles.js` - Downloads public domain Bibles from GitHub
- `scripts/upload-to-r2.js` - Uploads Bible JSON files to Cloudflare R2
- `scripts/seed-bible-catalog.js` - Seeds database with translation metadata

### Master Roadmap Created
- Defined TWO apps sharing one codebase:
  - **biblesvoice.com** - Bible-focused audio reader
  - **myspokenpages.com** - General audiobook reader (same features)
- Created 10-phase, 38-feature roadmap
- Phase 1 (Foundation) is now COMPLETE

---

## PROJECT STRUCTURE

```
E:\MySpokenPages\
├── docs/
│   ├── HANDOFF_browneyes05.md    # This file
│   ├── HANDOFF_browneyes03.md    # Previous handoff
│   └── SESSION_TRACKER.md        # Master tracking
├── scripts/
│   ├── download-bibles.js        # Download Bibles
│   ├── upload-to-r2.js           # Upload to R2
│   ├── seed-bible-catalog.js     # Seed database
│   └── convert-bible.js          # Convert formats
├── bibles/                       # Downloaded Bible JSON files
│   ├── kjv.json
│   ├── asv.json
│   ├── web.json
│   ├── bbe.json
│   └── catalog.json
└── app/
    ├── .env                      # Environment variables (R2 credentials)
    ├── prisma/schema.prisma      # Database schema
    └── src/
        ├── lib/
        │   ├── r2/client.ts      # R2 integration
        │   ├── bible/indexeddb.ts # Browser IndexedDB storage
        │   └── db/index.ts       # Prisma client
        ├── app/
        │   ├── (dashboard)/
        │   │   ├── bible/
        │   │   │   ├── page.tsx          # Bible reader
        │   │   │   └── downloads/page.tsx # Download manager
        │   │   └── library/page.tsx      # Book library
        │   └── api/
        │       ├── bible/
        │       │   ├── catalog/route.ts
        │       │   ├── preview/[code]/route.ts
        │       │   ├── download/[code]/route.ts
        │       │   └── user-downloads/route.ts
        │       └── auth/
        │           ├── register/route.ts
        │           └── [...nextauth]/route.ts
        └── components/
            └── reader/BookReader.tsx
```

---

## HOW THE BIBLE SYSTEM WORKS

### Data Flow:
1. **Catalog** → User visits `/bible/downloads`
   - Frontend calls `/api/bible/catalog`
   - API returns list of available translations from PostgreSQL

2. **Download** → User clicks "Download" on a translation
   - Frontend calls `/api/bible/download/[code]`
   - API generates signed R2 URL (1 hour expiry)
   - API tracks download in `UserBibleDownload` table
   - Frontend downloads JSON from R2
   - Frontend stores in IndexedDB using Dexie.js

3. **Read** → User visits `/bible`
   - Frontend loads translations from IndexedDB
   - User selects book/chapter
   - Verses displayed with TTS controls

### Storage Locations:
- **R2 Bucket**: Bible JSON files (server-side)
- **PostgreSQL**: Translation metadata, user download history
- **IndexedDB**: Downloaded Bibles on user's browser (offline capable)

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

---

## PHASE STATUS

| Phase | Name | Status |
|-------|------|--------|
| 1 | Foundation | ✅ COMPLETE |
| 2 | Translation & Premium Voice | ⬜ NEXT |
| 3 | Scanner & File Support | ⬜ Pending |
| 4 | Smart Multi-Voice AI | ⬜ Pending |
| 5-10 | Future phases | ⬜ Pending |

---

## NEXT SESSION TASKS (Phase 2)

1. **Built-in Translator**
   - Choose API: LibreTranslate (free) vs DeepL/Google (paid)
   - Add translate button to Bible reader
   - Cache translations in IndexedDB

2. **Premium TTS - Kokoro-82M**
   - 54 free high-quality voices
   - Local model or API integration

3. **Premium TTS - ElevenLabs**
   - API integration for paid tier
   - Voice selection UI

4. **Voice Profiles**
   - Save favorite voice settings
   - Per-book voice assignment

---

## RULES TO FOLLOW

1. **NEVER ASSUME** - Always give user choices
2. **NEVER DEPLOY TO VPS** without explicit "Deploy" command
3. **ASK BEFORE ACTING** - No changes without confirmation
4. **UPDATE KEYWORD** - Increment to browneyes06 next session
5. **READ HANDOFF FIRST** - Always read this file at session start

---

## FULL ROADMAP REFERENCE

See: `C:\Users\Graphics PC\.claude\plans\frolicking-sparking-mountain.md`
