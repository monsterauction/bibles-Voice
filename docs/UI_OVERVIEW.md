# BiblesVoice App - UI Overview

> Always-load file. Contains project basics, current state, and requirements.
> For implementation details, read the phase-specific file you're working on.

---

## Project Overview

**App Name:** BiblesVoice (MySpokenPages)
**Purpose:** Bible reading app with AI-powered text-to-speech, voice training, and rich study tools
**Design Aesthetic:** Vintage/antique leather Bible with brass/gold accents, photorealistic icons
**Target:** Mobile-first (375x812px) with responsive browser support

**Key Design Principles:**
- Leather book cover as entry point
- Aged paper textures for reading
- Brass/gold photorealistic icons (NOT emojis, NOT flat icons)
- Dark UI chrome with gold accents
- 3D page-flip animation for book opening
- Karaoke-style word highlighting during TTS playback

---

## Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | Next.js (App Router) | 16.1.1 |
| UI Library | React | 19 |
| Language | TypeScript | ~5.8 |
| Styling | Tailwind CSS | 4 |
| Database | PostgreSQL + Prisma | 7.2.0 |
| Auth | NextAuth.js | 4.24 |
| Payments | Stripe | subscriptions + micro |
| TTS Engines | Piper, ElevenLabs, OpenAI, Web Speech, Chatterbox, GPT-SoVITS | |
| Mobile | Capacitor | 8 |
| Storage | Cloudflare R2 + Dexie (IndexedDB) | |
| Docs | PDF.js, EPUB.js, Tesseract.js, jsPDF | |
| AI/ML | Hugging Face, DistilBERT | |
| Fonts | EB Garamond, Cinzel, Great Vibes | Google Fonts |

**Project Location:** `E:\MySpokenPages\`
**App Source:** `E:\MySpokenPages\app\src\`
**Public Assets:** `E:\MySpokenPages\app\public\`

---

## Current App State vs Required

### What EXISTS and works:
- Root layout with font imports and providers (Theme, Paper, Typography, Session, License)
- Theme system (32 themes defined in config)
- Paper system (20 textures in config)
- 119 icon PNG files in public/images/icons/
- 33 cover PNG files in public/images/covers/
- BookCover.tsx component (3D flip, but not integrated)
- TabBar.tsx component (exists but orphaned, wrong icon paths)
- HamburgerMenu.tsx component (exists but disconnected, only 7 items)
- AudioPlayer.tsx component (exists but not placed, no onClick handlers)
- 30+ API routes
- Prisma schema with 30+ models
- Auth configuration

### What's MISSING (critical gaps):
1. **No `(dashboard)/layout.tsx`** - the glue that holds everything together
2. **No AppHeader component** - exists inline in some pages but not reusable
3. **Cover screen not wired** - page.tsx shows a generic landing, not the leather cover
4. **Icon paths wrong** - components reference friendly names, mockup uses ChatGPT names
5. **Navigation broken** - tabs and menu items don't navigate
6. **Audio player not positioned** - not placed above tab bar
7. **Menu has only 7 items** - needs 14 (13 original + Video Library)
8. **No screen pages** - most dashboard route pages don't exist
9. **Styling mismatch** - current app uses generic Tailwind, not mockup's custom classes

### DO NOT TOUCH:
- API routes (app/src/app/api/)
- Database schema (prisma/schema.prisma)
- Auth config
- Provider wrappers in root layout
- Image asset files
- Package dependencies

---

## User Requirements (Exact Quotes)

- "I want people to see exactly this when they open the app. the cover to the app."
- "we have a theme system built in. or we are suppose to have It build it. We have 32 different covers to use."
- "have it fit the device if it is a mobile device. Or if it is a browser, have it fit the screen. Not stretch, but fit. So it would be touching the top and bottom, but room on the sides."
- "when the page flips open, the app goes full screen for the browser"
- "map out the entire html, every page, every link. Open the hamburg menu, follow every link and page. Write down as much of the ui code as you can."
- "the mockup BiblesVoice_App_v3_COMPLETE.html. the app must look identical to this."
- "everything! it is almost all built! so remove all stubs, remove all placeholders, remove all fake data. clean it up. and build it out."
- "DO NOT REMOVE ANYTHING FROM THE APP!"
- "set it all up, we will plug in the apis later"
- "Voice marketplace is separate (yourvoicestore.com), will connect later"

---

## Business Logic & External Services

> Tier pricing, licensing details, voice marketplace pricing, and external service connections are all in **`docs/MASTER_BUILD_PLAN.md`**. Do NOT duplicate here.

**UI-relevant tier notes:**
- Feature badges: `.badge-free` (green), `.badge-premium` (gold)
- Lock icon for paid features: `ChatGPT Image Jan 15, 2026, 01_11_43 PM.png`

---

## Known Issues (DO NOT FIX during UI work)

1. Database not running - PostgreSQL needs setup (separate task)
2. TTS uses browser fallback - Piper not wired (separate task)
3. Audio buttons no handlers - Wire after UI is correct visually
4. 47 total critical issues - All deferred until UI matches mockup

---

## Phase File Chain

| Phase | Read This File |
|-------|---------------|
| Phase 1-2 (UI Shell + Cover) | `docs/UI_PHASE_1-2_SHELL.md` |
| Phase 3-4 (Screens + CSS) | `docs/UI_PHASE_3-4_SCREENS.md` |
| Phase 5-11 (Backend) | `docs/MASTER_BUILD_PLAN.md` |

> NEXT: Read **`docs/UI_PHASE_1-2_SHELL.md`** when starting Phase 1-2 work.
