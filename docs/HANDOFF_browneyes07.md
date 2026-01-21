# HANDOFF - Session browneyes07

**Date:** 2026-01-11
**Previous Session:** browneyes06
**Next Session Keyword:** browneyes08

---

## CRITICAL: MAJOR ARCHITECTURE PIVOT

This session pivoted from API-based TTS (Kokoro/ElevenLabs) to **100% offline-first architecture**.

### Why the Pivot

The user's vision requires:
1. **100% Offline Reading** - No internet needed during reading
2. **Voice Marketplace** - Actors sell voices, users pay per book
3. **Voice Training** - Users train their own voice ($49 one-time)
4. **Contextual Emotion AI** - Voice changes with story mood

API-based TTS cannot support this because:
- Requires internet for every read
- Voices live on external APIs (can't download for offline)
- Costs money per API call
- No emotion control

---

## CONFIRMED USER DECISIONS

| Decision | Value |
|----------|-------|
| Revenue split | **70% actor / 30% platform** |
| Voice training price | **$49 one-time** |
| Per-book price | **$1 default** + rating system affects price |
| Free voices | **Bundle all 50 Piper voices** in app |
| Actors set price | **Yes**, they can set their own |

---

## TECHNOLOGY STACK (ALL FREE)

| Component | Technology | License |
|-----------|------------|---------|
| **Platform** | Capacitor (hybrid native) | MIT |
| **Free TTS** | Piper TTS (50+ voices) | MIT |
| **Premium TTS** | Chatterbox (emotion control) | MIT |
| **Voice Training** | Chatterbox | MIT |
| **Emotion Detection** | RoBERTa/BERT | Open source |
| **OCR** | Tesseract.js | Apache 2.0 |

### Why These Technologies

| Rejected | Reason |
|----------|--------|
| PWA on iOS | 50MB storage limit, 7-day data purge |
| HeyGen | Cannot export voice models for offline |
| XTTS-v2 | Non-commercial license |
| Kokoro via Replicate | API-based, not offline |
| ElevenLabs | API-based, not offline |

---

## CONTEXTUAL EMOTION AI (CORE FEATURE)

**Pipeline:**
```
TEXT → [RoBERTa] → Detect mood → [Chatterbox] → Speak with emotion
```

### Chatterbox Parameters

| Emotion | exaggeration | cfg | Example Text |
|---------|--------------|-----|--------------|
| Excitement | 0.8 | 0.3 | "The sword clashed against steel!" |
| Sadness | 0.6 | 0.6 | "She wept as he walked away..." |
| Anger | 0.85 | 0.25 | "How DARE you betray me!" |
| Fear | 0.7 | 0.4 | "Something moved in the darkness..." |
| Joy | 0.75 | 0.35 | "We won! We actually won!" |
| Love | 0.5 | 0.55 | "I've loved you since that day..." |
| Neutral | 0.5 | 0.5 | "He walked to the store." |

---

## FILES DELETED ✅

These files were the **wrong implementation** (API-based) - **NOW DELETED:**

```
DELETED: E:\MySpokenPages\app\src\lib\tts\kokoro.ts ✅
DELETED: E:\MySpokenPages\app\src\lib\tts\elevenlabs.ts ✅
DELETED: E:\MySpokenPages\app\src\app\api\tts\kokoro\route.ts ✅
DELETED: E:\MySpokenPages\app\src\app\api\tts\elevenlabs\route.ts ✅
DELETED: E:\MySpokenPages\app\src\components\tts\TTSEngineSelector.tsx ✅
```

**UPDATED:** `bible/page.tsx` now uses browser TTS fallback until Piper/Chatterbox is integrated

---

## IMPLEMENTATION PHASES

### Phase 2: Offline TTS + Emotion AI [CURRENT]
1. Delete wrong TTS code
2. Set up Capacitor in Next.js project
3. Integrate Piper TTS (50 free voices)
4. Integrate Chatterbox (emotion-aware TTS)
5. Build RoBERTa emotion detection
6. Build voice selector UI

### Phase 3: Voice Training & Marketplace
1. User voice training ($49 charge)
2. Marketplace backend (actor registration)
3. Payment system (Stripe, per-book licensing)
4. Voice store UI
5. Rating/review system

---

## KEY FILES

| File | Purpose |
|------|---------|
| `E:\MySpokenPages\docs\SESSION_TRACKER.md` | Master session tracker |
| `C:\Users\Graphics PC\.claude\plans\frolicking-sparking-mountain.md` | Full build plan |
| `E:\MySpokenPages\app\` | Main application directory |

---

## NEXT SESSION INSTRUCTIONS

1. Read this handoff first
2. Continue deleting wrong TTS files
3. Set up Capacitor
4. Begin Piper TTS integration
5. Update keyword to browneyes08

---

## PLAN FILE LOCATION

The full detailed plan is at:
`C:\Users\Graphics PC\.claude\plans\frolicking-sparking-mountain.md`

This contains all phases, all technology decisions, and the complete roadmap.
