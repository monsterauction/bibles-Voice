# HANDOFF - My Spoken Pages
## Session: browneyes01

---

## SESSION CHAIN INFO
- **Current Session ID:** 563e61e1-1cfd-4e4c-b6c3-1e05b15cada2
- **Keyword:** browneyes01
- **Date:** 2026-01-09
- **Status:** Phase 1 - Core Setup (70% complete)

---

## PROJECT OVERVIEW

**My Spoken Pages** is a universal book reading web app that:
- Accepts ANY input (text, EPUB, PDF, scanned images, camera photos)
- Reads content aloud with natural human-like voices
- Supports multiple voice profiles (FREE + Premium)
- Includes full Bible support (2500+ translations)
- Auto-detects characters and assigns unique voices
- Tracks reading progress across devices
- AI-powered features (summaries, Q&A, definitions)
- Freemium model ($9.99/mo Premium, $19.99/mo Pro)

**Domain:** myspokenpages.com (PURCHASED)
**Working Directory:** E:\MySpokenPages\

---

## WHAT WAS COMPLETED THIS SESSION

### 1. Project Initialization
- Created folder structure on E: drive
- Initialized Next.js 14 with TypeScript
- Installed and configured Tailwind CSS v4
- Installed shadcn/ui component library
- Installed Prisma ORM (v7)
- Installed NextAuth.js for authentication
- Installed bcryptjs for password hashing

### 2. Database Setup
- Created PostgreSQL database 'myspokenpages'
- Created comprehensive schema with 17 models:
  ```
  Auth: User, Account, Session, VerificationToken
  Books: Book, BookVoiceAssignment
  Voices: VoiceProfile
  Progress: ReadingProgress, BibleProgress, ReadingPlan
  Content: Highlight, Note, BibleHighlight
  Stats: ReadingStats
  Social: Follow, BookClub, BookClubMember
  OCR: OcrScan
  ```
- Ran initial migration successfully
- Generated Prisma client

### 3. Authentication Setup (Partial)
- Created NextAuth configuration (`src/lib/auth.ts`)
- Configured Credentials provider (email/password)
- Configured Google OAuth provider (optional)
- Created API route (`/api/auth/[...nextauth]`)
- Created SessionProvider component
- Created TypeScript type extensions

### 4. Project Structure
```
E:\MySpokenPages\
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── SESSION_TRACKER.md
│   └── HANDOFF_browneyes01.md
├── scripts/
├── backups/
└── app/                          # Next.js application
    ├── prisma/
    │   ├── schema.prisma         # Database schema
    │   └── migrations/
    ├── src/
    │   ├── lib/
    │   │   ├── db/index.ts       # Prisma client
    │   │   └── auth.ts           # NextAuth config
    │   ├── components/
    │   │   └── providers/SessionProvider.tsx
    │   ├── types/next-auth.d.ts
    │   └── app/
    │       └── api/auth/[...nextauth]/route.ts
    └── .env                      # Environment variables
```

---

## WHAT NEEDS TO BE DONE NEXT

### Immediate Tasks (Complete Phase 1)
1. [ ] Create register API endpoint (`/api/auth/register`)
2. [ ] Create login page (`/login`)
3. [ ] Create register page (`/register`)
4. [ ] Update root layout.tsx with SessionProvider
5. [ ] Build basic text reader interface
6. [ ] Implement Web Speech API TTS
7. [ ] Create file upload system (TXT files)
8. [ ] Basic bookmarking/progress tracking

### Phase 2 Tasks
- Voice profile management UI
- Kokoro-82M integration (free offline TTS)
- ElevenLabs API integration (premium TTS)
- Voice speed/pitch controls
- Per-book voice assignment

### Phase 3 Tasks
- Tesseract.js OCR integration
- Camera capture UI
- Image preprocessing

### Phase 4 Tasks
- API.Bible integration
- Bible navigation UI
- Multiple translation support

---

## TECH STACK DECISIONS

| Component | Choice | Reason |
|-----------|--------|--------|
| Framework | Next.js 14 (App Router) | Modern React, SSR |
| UI Library | shadcn/ui | Customizable, Tailwind-based |
| Database | PostgreSQL | Production-ready, powerful |
| ORM | Prisma 7 | Type-safe, migrations |
| Auth | NextAuth.js | Built-in, extensible |
| Styling | Tailwind CSS v4 | Utility-first, fast |

---

## IMPORTANT FILES

| File | Purpose |
|------|---------|
| `E:\MySpokenPages\docs\SESSION_TRACKER.md` | Session keywords & progress |
| `E:\MySpokenPages\docs\PROJECT_PLAN.md` | Full project plan |
| `E:\MySpokenPages\app\.env` | Environment variables |
| `E:\MySpokenPages\app\prisma\schema.prisma` | Database schema |
| `E:\MySpokenPages\app\src\lib\auth.ts` | NextAuth configuration |

---

## ENVIRONMENT VARIABLES

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/myspokenpages?schema=public"
NEXTAUTH_SECRET="your-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

---

## RULES TO FOLLOW

1. **NEVER ASSUME** - Always give user choices
2. **NEVER DEPLOY TO VPS** without explicit "Deploy" command
3. **COPY FIRST** - Work on copies, not originals
4. **ASK BEFORE ACTING** - No changes without confirmation
5. **UPDATE KEYWORD** - Increment session keyword each session
6. **READ HANDOFF** - Always read latest handoff at session start

---

## HOW TO CONTINUE

1. Read `E:\MySpokenPages\docs\SESSION_TRACKER.md`
2. Note the keyword and increment it
3. Update SESSION_TRACKER.md with new keyword
4. Continue from "WHAT NEEDS TO BE DONE NEXT"
5. Test locally before any VPS deployment
