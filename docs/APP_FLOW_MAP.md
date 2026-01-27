# APP FLOW MAP - BiblesVoice

> Complete mapping of every interactive element across all screens to its final endpoint.
> Generated from codebase analysis. Last updated: 2026-01-23.

---

## Navigation Architecture

```
/ (Cover)
  └─ tap → /read

(dashboard) group:
├─ /read (Reader) ← TabBar[0]
├─ /library ← TabBar[1]
├─ /voices ← TabBar[2]
├─ /profile ← TabBar[3]
├─ /bible (Bible Reader)
│   └─ /bible/downloads
├─ /reader/[id] (Book Reader)
├─ /search ← HamburgerMenu
├─ /soundscapes ← HamburgerMenu
├─ /journal ← HamburgerMenu
├─ /achievements ← HamburgerMenu
├─ /stats ← HamburgerMenu
├─ /scanner ← HamburgerMenu
├─ /settings ← HamburgerMenu
│   ├─ /settings/voices
│   ├─ /settings/voice-training
│   └─ /settings/license
├─ /marketplace ← HamburgerMenu (via /voices)
│   └─ /marketplace/register
├─ /pricing ← Profile/Library upgrade
├─ /help ← HamburgerMenu
├─ /checkout/success
├─ /multivoice ← HamburgerMenu ├─ /landscape ← HamburgerMenu ├─ /handwriting ← HamburgerMenu └─ /videos ← HamburgerMenu 
(auth) group:
├─ /login
├─ /register
├─ /forgot-password
├─ /reset-password
└─ /verify-email
```

---

## Global Components

### TabBar (4 items)
Visible on: `/read`, `/library`, `/voices`, `/profile`

| Element | Action | Target |
|---------|--------|--------|
| Read tab | Click | `<Link href="/read">` |
| Library tab | Click | `<Link href="/library">` |
| Voices tab | Click | `<Link href="/voices">` |
| Profile tab | Click | `<Link href="/profile">` |

Active state determined by `usePathname()`.

---

### HamburgerMenu (14 items)
Trigger: Menu button in AppHeader (left icon on main tab routes).

| Element | Action | Target |
|---------|--------|--------|
| Train Your Voice | Click | `router.push("/settings/voice-training")` + close menu |
| Soundscapes | Click | `router.push("/soundscapes")` + close menu |
| Journal & Notes | Click | `router.push("/journal")` + close menu |
| Handwriting Tools | Click | `router.push("/handwriting")` + close menu |
| Achievements | Click | `router.push("/achievements")` + close menu |
| Search | Click | `router.push("/search")` + close menu |
| Reading Stats | Click | `router.push("/stats")` + close menu |
| Multi-Voice | Click | `router.push("/multivoice")` + close menu |
| OCR Scanner | Click | `router.push("/scanner")` + close menu |
| Split-Screen Mode | Click | `router.push("/landscape")` + close menu |
| Settings | Click | `router.push("/settings")` + close menu |
| Video Library | Click | `router.push("/videos")` + close menu |
| Help & Support | Click | `router.push("/help")` + close menu |
| Close Book | Click | `router.push("/")` + close menu |
| Close button (X) | Click | `onClose()` |
| Overlay backdrop | Click | `onClose()` |
| Escape key | Keydown | `onClose()` |

---

### AudioPlayer (9 controls)
Visible on: `/read` only. Positioned above TabBar.

| Element | Action | Target |
|---------|--------|--------|
| Sleep Timer button | Click | Cycle: null → 5 → 10 → 15 → 30 → 45 → 60 → null (minutes) |
| Repeat button | Click | Cycle: 'off' → 'all' → 'one' → 'off' |
| Previous button | Click | `onPrevious()` callback |
| Play/Pause button | Click | `onPlayPause()` → toggles `isPlaying` state |
| Next button | Click | `onNext()` callback |
| Speed button | Click | Cycle: 0.5 → 0.75 → 1.0 → 1.25 → 1.5 → 1.75 → 2.0 → 0.5 |
| Volume button | Click | Volume control (state: `volume`) |
| Progress bar | Click | `onSeek(calculatedTime)` based on click X position |
| MiniPlayer area | Click | `onExpand()` → expands to full player |

---

### AppHeader
Props-driven. Behavior varies by page.

| Element | Action | Target |
|---------|--------|--------|
| Left icon (menu) | Click | `onLeftClick()` → typically `openMenu()` |
| Left icon (back) | Click | `router.back()` |
| Right icon (pen) | Click | `onRightClick()` → page-specific action |
| Right icon (search) | Click | `onRightClick()` → page-specific action |

---

## Screen: / (Cover Page)

**Route:** `/` | **File:** `app/src/app/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Book cover area | Tap | 3D flip animation (800ms) → `router.push("/read")` |
| "TAP TO OPEN" hint | Display only | Pulse animation, disappears on tap |

---

## Screen: /read (Reader)

**Route:** `/read` | **File:** `app/src/app/(dashboard)/read/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Header: Menu icon | Click | `DashboardContext.openMenu()` |
| Header: Pen icon | Click | `setShowHandwritingToolbar(!state)` toggle |
| Video play button | Click | Opens video pop-up overlay (planned) |
| Handwriting: Pen tool | Click | Activates pen drawing mode |
| Handwriting: Highlighter | Click | Activates highlighter mode |
| Handwriting: Circle tool | Click | Activates annotation circle mode |
| Handwriting: Eraser | Click | Activates eraser mode |
| Handwriting: Export | Click | Exports annotations |
| Karaoke word | Auto | `rgba(192,168,96,0.3)` highlight on active TTS word |
| Emotion indicator | Display | Shows current AI emotion detection |

---

## Screen: /library

**Route:** `/library` | **File:** `app/src/app/(dashboard)/library/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Header: Menu icon | Click | `openMenu()` |
| Add Book button | Click | Saves `LocalBook` to localStorage |
| Delete Book button (per book) | Click | Removes from state + localStorage |
| Open Book button (per book) | Click | `sessionStorage.set("currentBook")` → `router.push("/reader/${id}")` |
| Upgrade prompt trigger | Click | `setShowUpgradePrompt(true)` |
| Upgrade modal: Close | Click | `setShowUpgradePrompt(false)` |
| Upgrade modal: Upgrade | Click | Navigate to `/pricing` |

---

## Screen: /voices

**Route:** `/voices` | **File:** `app/src/app/(dashboard)/voices/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Header: Menu icon | Click | `openMenu()` |
| Voice card (select) | Click | `setSelectedVoiceId` + save to localStorage |
| Voice preview button | Click | TTS playback via browser speech or Piper engine |
| Train Voice button | Click | `router.push("/settings/voice-training")` |
| Premium gate | Display | Shows lock if `!premiumAccess.allowed` |

---

## Screen: /profile

**Route:** `/profile` | **File:** `app/src/app/(dashboard)/profile/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Header: Menu icon | Click | `openMenu()` |
| Logout button | Click | `signOut({ redirect: false })` → `router.push("/login")` |
| Upgrade button | Click | `router.push("/pricing")` |
| Edit Profile button | Click | `router.push("/settings")` |
| Avatar | Display | Shows `session.user.image` |
| Stats row | Display | XP, Streak, Books read |

---

## Screen: /bible (Bible Reader)

**Route:** `/bible` | **File:** `app/src/app/(dashboard)/bible/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Header: Back button | Click | `router.back()` |
| Translation dropdown | Change | `setSelectedTranslation(value)` |
| Book dropdown | Change | `setSelectedBook(Number(value))` |
| Chapter dropdown | Change | `setSelectedChapter(Number(value))` |
| "More" link | Click | `<Link href="/bible/downloads">` |
| Play/Stop button | Click | TTS: `speak(text)` or `stop()` with Piper/browser fallback |
| Translate button | Click | `setShowTranslatePanel(true)` |
| Previous Chapter | Click | Decrements chapter (or book if chapter=1) |
| Next Chapter | Click | Increments chapter (or book if last chapter) |
| TranslatePanel: Close | Click | `setShowTranslatePanel(false)` |
| Upgrade prompt | Display | Shown for locked translations (not Pro) |

---

## Screen: /bible/downloads

**Route:** `/bible/downloads` | **File:** `app/src/app/(dashboard)/bible/downloads/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Bible Reader link | Click | `<Link href="/bible">` |
| Search input | Change | `setSearchQuery(value)` → filters list |
| Language filter dropdown | Change | `setSelectedLanguage(value)` → filters list |
| Preview button (per item) | Click | `setPreviewTranslation(translation)` → opens modal |
| Download button (per item) | Click | `GET /api/bible/download/{code}` → save to IndexedDB |
| Upgrade link (locked items) | Click | `<Link href="/pricing">` |
| Delete button (downloaded) | Click | Confirm → `deleteTranslation(code)` from IndexedDB |
| Read link (downloaded) | Click | `<Link href="/bible?translation=${code}">` |
| Preview modal: Close | Click | `setPreviewTranslation(null)` |
| Preview modal: Download | Click | Download + close modal |

---

## Screen: /search

**Route:** `/search` | **File:** `app/src/app/(dashboard)/search/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Search input | Submit | `handleSearch(query, mode)` → semantic/vector/AI search |
| Mode selector: Text | Click | Sets mode to 'text' (semantic topK=20) |
| Mode selector: Semantic | Click | Sets mode to 'semantic' (vector topK=10) |
| Mode selector: AI | Click | Sets mode to 'ai' (question + sources) |
| Clear Recent button | Click | Clears localStorage `biblesvoice_recent_searches` |
| Recent search item | Click | Re-runs that search |

---

## Screen: /soundscapes

**Route:** `/soundscapes` | **File:** `app/src/app/(dashboard)/soundscapes/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Soundscape card (select) | Click | `playerRef.play(soundscape)` + save ID to localStorage |
| Volume slider | Change | Updates player volume + saves to localStorage |
| Stop button | Click | `playerRef.stop()` + clear localStorage |
| Auto-resume on mount | Auto | Resumes last soundscape from localStorage |

---

## Screen: /journal

**Route:** `/journal` | **File:** `app/src/app/(dashboard)/journal/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Color selector | Click | `setSelectedColor(color)` + save to localStorage |
| Delete entry (per item) | Click | Removes from state (highlight/note/bookmark) |
| Entry click | Click | If has bookId: `router.push("/reader/${bookId}")` |

---

## Screen: /achievements

**Route:** `/achievements` | **File:** `app/src/app/(dashboard)/achievements/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Badge grid | Display | Shows earned/locked achievement badges |

---

## Screen: /stats

**Route:** `/stats` | **File:** `app/src/app/(dashboard)/stats/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Stats display | Display | Reading time, chapters, streak charts |

---

## Screen: /help

**Route:** `/help` | **File:** `app/src/app/(dashboard)/help/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| FAQ accordion items | Click | Toggle expand/collapse |
| Contact options | Display | Support info (planned: ticket system) |

---

## Screen: /settings

**Route:** `/settings` | **File:** `app/src/app/(dashboard)/settings/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Collapsible section headers | Click | Toggle section visibility |
| Cover Theme grid items | Click | Updates ThemeContext cover + leather |
| Paper Texture grid items | Click | Updates reader paper texture |
| Font selection items | Click | Updates reader font family |
| Font size slider | Change | Updates `--reader-font-size` |
| Line spacing slider | Change | Updates `--reader-line-height` |
| Auto-play toggle | Click | Toggle localStorage preference |
| Continuous reading toggle | Click | Toggle localStorage preference |
| Speed default slider | Change | Sets default playback speed |
| High contrast toggle | Click | Toggle accessibility mode |
| Reduce motion toggle | Click | Toggle `prefers-reduced-motion` override |
| Larger text toggle | Click | Scales base font size |
| Subscription link | Click | Navigate to `/pricing` |
| Sign out button | Click | `signOut()` → redirect to login |
| License link | Click | Navigate to `/settings/license` |

---

## Screen: /settings/voices

**Route:** `/settings/voices` | **File:** `app/src/app/(dashboard)/settings/voices/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Open Reader link | Click | `<Link href="/bible">` |
| Upgrade to PRO link | Click | `<Link href="/pricing">` (shown if not Pro) |
| VoiceSelector: Select voice | Click | Sets active voice + downloads if needed |
| VoiceSelector: Download | Click | Downloads voice model files |
| VoiceSelector: Preview | Click | Plays voice sample via Audio API |
| License status | Display | Shows current tier badge |

---

## Screen: /settings/voice-training

**Route:** `/settings/voice-training` | **File:** `app/src/app/(dashboard)/settings/voice-training/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Start Recording button | Click | `setStep("record")` |
| VoiceRecorder: Record | Click | Starts microphone recording |
| VoiceRecorder: Stop | Click | Stops recording, returns blob |
| VoiceRecorder: Cancel | Click | `setStep("info")` |
| Voice Name input | Change | `setVoiceName(value)` |
| Description textarea | Change | `setVoiceDescription(value)` |
| Re-record button | Click | `setStep("record")` |
| Submit & Pay button | Click | `POST /api/voice/train` (FormData) → Stripe checkout |
| Train Another button | Click | Reset to info step |
| View My Voices link | Click | `<Link href="/settings/voices">` |
| Try Again button (error) | Click | Reset to info step |
| View Progress (existing) | Click | Shows training progress polling |
| Preview (ready voice) | Click | Plays via Audio API |

---

## Screen: /settings/license

**Route:** `/settings/license` | **File:** `app/src/app/(dashboard)/settings/license/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back link | Click | `<Link href="/settings">` |
| Refresh button | Click | `refreshLicense()` hook method |
| License Key input | Change | `setLicenseKey(value.toUpperCase())` |
| Activate button | Submit | `activateLicense(key)` → validates with server |
| Deactivate button | Click | Confirm → `deactivateLicense()` |
| Upgrade link (ext) | Click | `<a href="https://biblesvoice.com/pricing" target="_blank">` |

---

## Screen: /scanner (OCR)

**Route:** `/scanner` | **File:** `app/src/app/(dashboard)/scanner/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Language dropdown | Change | `setSelectedLanguage(value)` for OCR |
| Upload button | Click | File input (accept: image/*, multiple) → OCR processing |
| Camera button | Click | Camera capture (native or file input) → OCR processing |
| Gallery button | Click | Photo gallery (native platforms) → OCR processing |
| Save to Library button | Click | `setShowSaveModal(true)` |
| Move Up (per page) | Click | Reorders scanned pages |
| Move Down (per page) | Click | Reorders scanned pages |
| Delete Page (per page) | Click | Removes from `scannedPages` + revokes URL |
| Modal: Title input | Change | `setBookTitle(value)` |
| Modal: Cancel | Click | Close modal + clear title |
| Modal: Save Book | Click | Combine text → save to localStorage → `router.push("/library")` |

---

## Screen: /marketplace

**Route:** `/marketplace` | **File:** `app/src/app/(dashboard)/marketplace/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Train Your Voice link | Click | `<Link href="/settings/voice-training">` |
| My Voices link | Click | `<Link href="/settings/voices">` |
| Search input | Change | `setSearch(value)` + reset page |
| Language filter | Change | `setLanguage(value)` + reset page |
| Voice Type filter | Change | `setGender(value)` + reset page |
| Sort By filter | Change | `setSortBy(value)` |
| Preview button (per voice) | Click | `Audio(previewUrl).play()` or stop |
| View Details (per voice) | Click | `setSelectedVoice(voice)` + fetch reviews |
| Previous page | Click | `setPage(p - 1)` |
| Next page | Click | `setPage(p + 1)` |
| Detail modal: Close | Click | `setSelectedVoice(null)` |
| Detail modal: Preview | Click | Play/stop voice preview audio |
| Detail modal: Purchase | Click | `POST /api/marketplace/purchase` → Stripe checkout |
| Pro requirement notice | Display | UpgradePrompt if not Pro |

---

## Screen: /pricing (Subscription)

**Route:** `/pricing` | **File:** `app/src/app/(dashboard)/pricing/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Monthly toggle | Click | `setSelectedPlan("monthly")` |
| Yearly toggle | Click | `setSelectedPlan("yearly")` |
| Checkout button (Pro) | Click | `POST /api/stripe/checkout` → redirect to Stripe |
| View Settings (if Pro) | Click | `<Link href="/settings">` |

---

## Screen: /checkout/success

**Route:** `/checkout/success` | **File:** `app/src/app/(dashboard)/checkout/success/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Verification | Auto | `GET /api/stripe/verify-session?session_id=` on mount |
| Continue button | Click | Navigate to dashboard |

---

## Screen: /reader/[id] (Dynamic Book Reader)

**Route:** `/reader/[id]` | **File:** `app/src/app/(dashboard)/reader/[id]/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Book content | Display | Loaded from `sessionStorage.getItem("currentBook")` |
| ReaderContent component | Dynamic | Loaded with `ssr: false` |

---

## Auth Screens

### /login

**Route:** `/login` | **File:** `app/src/app/(auth)/login/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Email input | Change | Form state |
| Password input | Change | Form state |
| Login button | Submit | `signIn("credentials", { email, password })` |
| Google button | Click | `signIn("google")` |
| Apple button | Click | `signIn("apple")` |
| Forgot Password link | Click | Navigate to `/forgot-password` |
| Register link | Click | Navigate to `/register` |

---

### /register

**Route:** `/register` | **File:** `app/src/app/(auth)/register/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Name input | Change | Form state |
| Email input | Change | Form state |
| Password input | Change | Form state |
| Register button | Submit | `POST /api/auth/register` → auto `signIn()` |
| Google button | Click | `signIn("google")` |
| Apple button | Click | `signIn("apple")` |
| Login link | Click | Navigate to `/login` |

---

### /forgot-password

**Route:** `/forgot-password` | **File:** `app/src/app/(auth)/forgot-password/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Email input | Change | Form state |
| Submit button | Submit | `POST /api/auth/forgot-password` |
| Back to Login link | Click | Navigate to `/login` |

---

### /reset-password

**Route:** `/reset-password` | **File:** `app/src/app/(auth)/reset-password/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| New Password input | Change | Form state |
| Confirm Password input | Change | Form state |
| Reset button | Submit | `POST /api/auth/reset-password` (with token from URL) |

---

### /verify-email

**Route:** `/verify-email` | **File:** `app/src/app/(auth)/verify-email/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Auto-verification | Auto | `GET /api/auth/verify-email?token=` on mount |
| Continue button | Click | Navigate to `/login` (on success) |

---

## Screen: /multivoice

**Route:** `/multivoice` | **File:** `app/src/app/(dashboard)/multivoice/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Voice dropdown (per character) | Change | `handleVoiceChange(characterId, voiceId)` → save to localStorage |
| Preview button (per character) | Click | `speechSynthesis.speak()` with assigned voice |
| Upgrade banner (if not premium) | Click | `router.push("/pricing")` |

Characters: Narrator, God, Jesus, Moses, David, Paul, Mary, Peter.

---

## Screen: /landscape (Split-Screen)

**Route:** `/landscape` | **File:** `app/src/app/(dashboard)/landscape/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Mode: Text + Notes | Click | `setSelectedMode("text-notes")` |
| Mode: Text + Reference | Click | `setSelectedMode("text-reference")` |
| Mode: Text + Translation | Click | `setSelectedMode("text-translation")` |
| Split Ratio slider | Change | `setSplitRatio(value)` (30-70%) |

---

## Screen: /handwriting

**Route:** `/handwriting` | **File:** `app/src/app/(dashboard)/handwriting/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Save button | Click | Canvas → PNG download |
| Canvas | Touch/Mouse | Drawing via 2D context |
| Pen tool | Click | `setTool("pen")` |
| Highlighter tool | Click | `setTool("highlighter")` |
| Eraser tool | Click | `setTool("eraser")` |
| Clear button | Click | `clearCanvas()` fills with paper color |
| Color buttons (7 pen / 5 highlight) | Click | `setPenColor(color)` or `setHighlightColor(color)` |
| Thickness slider | Change | `setThickness(1-10)` |

---

## Screen: /videos (Video Library)

**Route:** `/videos` | **File:** `app/src/app/(dashboard)/videos/page.tsx`

| Element | Action | Target |
|---------|--------|--------|
| Back button | Click | `router.back()` |
| Upgrade banner (if not premium) | Click | `router.push("/pricing")` |
| Recent video card | Click | Opens video pop-up player overlay |
| Book grid button | Click | `setSelectedBook(name)` → shows chapters |
| Chapter button (expanded) | Click | Opens video pop-up for that chapter |
| Video player: Close | Click | `setShowVideoPlayer(false)` |
| Video player overlay | Click (backdrop) | `setShowVideoPlayer(false)` |

Premium gate: `useFeatureAccess("animated_videos")`

---

## API Endpoints Referenced by UI

| Endpoint | Method | Called From | Purpose |
|----------|--------|-------------|---------|
| `/api/auth/register` | POST | Register page | Create account |
| `/api/auth/forgot-password` | POST | Forgot password | Send reset email |
| `/api/auth/reset-password` | POST | Reset password | Update password |
| `/api/auth/verify-email` | GET | Verify email | Confirm email token |
| `/api/stripe/checkout` | POST | Pricing page | Create Stripe session |
| `/api/stripe/portal` | POST | Settings | Open Stripe portal |
| `/api/stripe/verify-session` | GET | Checkout success | Verify payment |
| `/api/bible/catalog` | GET | Bible downloads | List translations |
| `/api/bible/download/{code}` | GET | Bible downloads | Download translation |
| `/api/bible/preview/{code}` | GET | Bible downloads | Preview verses |
| `/api/marketplace/voices` | GET | Marketplace | List voices |
| `/api/marketplace/purchase` | POST | Marketplace | Purchase voice |
| `/api/voice/train` | POST | Voice training | Submit recording |
| `/api/voice/train/status` | GET | Voice training | Poll progress |
| `/api/translate` | POST | Bible reader | Translate text |
| `/api/translate/detect` | POST | Bible reader | Detect language |
| `/api/access/feature` | GET | Feature gates | Check feature access |
| `/api/access/tier` | GET | License check | Check subscription tier |

---

## State Management Summary

| Store | Key | Used By | Purpose |
|-------|-----|---------|---------|
| localStorage | `biblesvoice_selected_voice` | Voices page | Active voice ID |
| localStorage | `biblesvoice_soundscape_id` | Soundscapes | Active soundscape |
| localStorage | `biblesvoice_soundscape_volume` | Soundscapes | Volume level |
| localStorage | `biblesvoice_highlight_color` | Journal | Selected highlight color |
| localStorage | `biblesvoice_recent_searches` | Search | Search history (max 10) |
| localStorage | `myspokenpages_books` | Library/Scanner | User's uploaded books |
| sessionStorage | `currentBook` | Library → Reader | Book being read |
| IndexedDB | Bible translations | Bible reader | Downloaded Bible files |
| ThemeContext | Theme vars | All pages | Cover, leather, colors |
| DashboardContext | Menu state | Layout | Hamburger menu open/close |
| NextAuth session | User data | Profile, gates | Auth state |
| LicenseContext | License tier | Feature gates | Pro/Free status |

---

## Feature Gate Map

| Feature | Gate Check | FREE Behavior | PAID Behavior |
|---------|-----------|---------------|---------------|
| Library Upload | `useFeatureAccess("library_upload")` | Lock icon + upgrade prompt | Full access |
| Voice Training | Premium check | Lock + $49 purchase button | Full access |
| OCR Scanner | Premium check | Lock icon | Full access |
| Video Library | Premium check | Lock on reader + /videos | Full access |
| Multi-Voice | Premium check | Lock icon | Full access |
| Bible Translations | Tier check | KJV, ASV, WEB, BBE only | 4000+ versions |
| Marketplace Purchase | `isPro` check | "Pro Required" disabled | Purchase enabled |
| Voice Count | Premium check | 2 voices | 50+ voices |
