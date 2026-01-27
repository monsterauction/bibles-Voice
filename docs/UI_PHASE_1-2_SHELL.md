# UI Phase 1-2: Shell, Layout, Navigation, Cover

> Read this file when working on Phase 1-2 (Dashboard layout, Header, TabBar, HamburgerMenu, AudioPlayer, Cover screen).

---

## Asset Inventory

### Icons (119 PNG files)
**Location:** `E:\MySpokenPages\app\public\images\icons\`

**Friendly-named icons:**
app-icon.png, back.png, bible.png, book.png, bookmark.png, camera.png, cart.png, checkmark.png, clock.png, close.png, document.png, download.png, edit.png, envelope.png, font.png, gallery.png, gears-3.png, headphones.png, headphones-steampunk.png, heart.png, highlighter.png, hourglass.png, icon-grid.png, info.png, journal.png, journal-thick.png, key.png, lamp.png, leather-frame.png, library.png, lock.png, magnifying-glass-alt.png, mail.png, menu.png, microphone.png, misc-1.png, nail-cross.png, next.png, offline.png, oil-lamp.png, pages.png, palette.png, paper.png, pause.png, phone.png, play.png, pocket-watch.png, pocket-watch-subdial.png, prev.png, profile.png, repeat.png, save.png, search.png, settings.png, share.png, shield.png, sleep-timer.png, soundscape.png, speed.png, speed-alt.png, star.png, stop.png, sync.png, translate.png, trash.png, trophy.png, unlock.png, upload.png, volume.png, warning.png

**ChatGPT-generated brass icons (used in mockup):**
- ChatGPT Image Jan 13, 2026, 09_32_04 AM.png
- ChatGPT Image Jan 13, 2026, 09_32_27 AM.png
- ChatGPT Image Jan 13, 2026, 09_34_44 AM.png
- ChatGPT Image Jan 13, 2026, 10_08_43 AM.png
- ChatGPT Image Jan 13, 2026, 10_10_59 AM.png
- ChatGPT Image Jan 13, 2026, 10_13_02 AM.png
- ChatGPT Image Jan 13, 2026, 10_16_13 AM.png
- ChatGPT Image Jan 13, 2026, 10_20_33 AM.png
- ChatGPT Image Jan 14, 2026, 11_42_25 PM.png
- ChatGPT Image Jan 14, 2026, 11_46_17 PM.png
- ChatGPT Image Jan 14, 2026, 11_48_40 PM.png
- ChatGPT Image Jan 14, 2026, 11_59_48 PM.png
- ChatGPT Image Jan 15, 2026, 01_07_09 PM.png
- ChatGPT Image Jan 15, 2026, 01_10_08 AM.png
- ChatGPT Image Jan 15, 2026, 01_11_32 AM.png
- ChatGPT Image Jan 15, 2026, 01_11_43 PM.png
- ChatGPT Image Jan 15, 2026, 01_17_19 PM.png
- ChatGPT Image Jan 15, 2026, 01_38_31 AM.png
- ChatGPT Image Jan 15, 2026, 01_41_28 AM.png
- ChatGPT Image Jan 15, 2026, 01_47_05 AM.png
- ChatGPT Image Jan 15, 2026, 01_57_03 AM.png
- ChatGPT Image Jan 15, 2026, 01_58_02 AM.png
- ChatGPT Image Jan 15, 2026, 02_03_19 AM.png
- ChatGPT Image Jan 15, 2026, 02_05_51 AM.png
- ChatGPT Image Jan 15, 2026, 02_23_09 PM.png
- ChatGPT Image Jan 15, 2026, 02_23_26 PM.png
- ChatGPT Image Jan 15, 2026, 02_24_04 PM.png
- ChatGPT Image Jan 15, 2026, 02_28_21 PM.png
- ChatGPT Image Jan 15, 2026, 02_28_25 PM.png
- ChatGPT Image Jan 15, 2026, 02_32_55 PM.png
- ChatGPT Image Jan 15, 2026, 02_35_01 PM.png
- ChatGPT Image Jan 15, 2026, 02_35_58 PM.png
- ChatGPT Image Jan 15, 2026, 02_40_10 PM.png
- ChatGPT Image Jan 15, 2026, 02_40_14 PM.png
- ChatGPT Image Jan 15, 2026, 09_05_13 AM.png
- ChatGPT Image Jan 15, 2026, 09_14_01 AM.png
- ChatGPT Image Jan 15, 2026, 12_02_47 AM.png
- ChatGPT Image Jan 15, 2026, 12_04_05 AM.png
- ChatGPT Image Jan 15, 2026, 12_05_39 AM.png
- ChatGPT Image Jan 15, 2026, 12_15_11 AM.png
- ChatGPT Image Jan 15, 2026, 12_42_32 PM.png
- ChatGPT Image Jan 15, 2026, 12_54_09 AM.png
- ChatGPT Image Jan 15, 2026, 12_56_49 PM.png
- ChatGPT Image Jan 15, 2026, 12_57_45 AM.png
- (plus additional ChatGPT image files)

### Cover Images (33 PNG files)
**Location:** `E:\MySpokenPages\app\public\images\covers\`

**Pattern:** `{color}_{cross}.png`

| Color | Rusty | Shiny |
|-------|-------|-------|
| black | yes | yes |
| brown | yes | - |
| burgundy | yes | yes |
| caramel | yes | yes |
| charcoal | yes | yes |
| chocolate | yes | yes |
| cream | yes | yes |
| crimson | yes | yes |
| darkbrown | yes | yes |
| forest | yes | yes |
| gray | - | yes |
| maroon | yes | yes |
| navy | yes | yes |
| purple | yes | yes |
| teal | yes | yes |
| white | yes | yes |
| wine | yes | yes |

### Paper Textures
**Location:** `E:\MySpokenPages\app\public\images\papers\`
- Default: `paper_default.jpg`
- Multiple texture options (20 defined in config)

### Other Asset Directories
- `app/public/images/avatars/` - User profile avatars
- `app/public/images/backgrounds/` - App backgrounds
- `app/public/images/badges/` - Achievement badges
- `app/public/images/bible-books/` - Book-specific images
- `app/public/images/empty-states/` - Empty state illustrations
- `app/public/images/nail-cross/` - Cross variations
- `app/public/images/numbers/` - Number graphics
- `app/public/images/onboarding/` - Onboarding screens
- `app/public/images/soundscapes/` - Soundscape thumbnails
- `app/public/images/splash/` - Splash screens

---

## Icon Mapping (Phase 1-2 Components)

### Tab Bar (4 icons)
| Function | Mockup Filename | Alt Text |
|----------|----------------|----------|
| Read | `ChatGPT Image Jan 14, 2026, 11_42_25 PM.png` | Read |
| Library | `ChatGPT Image Jan 14, 2026, 11_46_17 PM.png` | Library |
| Voices | `ChatGPT Image Jan 14, 2026, 11_48_40 PM.png` | Voices |
| Profile | `ChatGPT Image Jan 14, 2026, 11_59_48 PM.png` | Profile |

### Header Controls
| Function | Mockup Filename | Alt Text |
|----------|----------------|----------|
| Hamburger Menu | `ChatGPT Image Jan 15, 2026, 01_10_08 AM.png` | Menu |
| Close/X | `ChatGPT Image Jan 15, 2026, 02_24_04 PM.png` | Close |
| Writing/Pen | `ChatGPT Image Jan 15, 2026, 02_40_10 PM.png` | Write |
| Search | `ChatGPT Image Jan 15, 2026, 12_15_11 AM.png` | Search |
| Back Arrow | `ChatGPT Image Jan 15, 2026, 01_41_28 AM.png` | Back |

### Audio Player (8 icons)
| Function | Mockup Filename | Size | Notes |
|----------|----------------|------|-------|
| Play | `ChatGPT Image Jan 15, 2026, 01_11_32 AM.png` | 44px (in gold circle) | Default state |
| Pause | `ChatGPT Image Jan 15, 2026, 01_38_31 AM.png` | 44px (in gold circle) | Playing state |
| Previous | `ChatGPT Image Jan 15, 2026, 01_41_28 AM.png` | 32px | Regular btn |
| Next | `ChatGPT Image Jan 15, 2026, 01_47_05 AM.png` | 32px | Regular btn |
| Sleep Timer | `ChatGPT Image Jan 15, 2026, 02_05_51 AM.png` | 26px | Small btn |
| Repeat | `ChatGPT Image Jan 15, 2026, 01_58_02 AM.png` | 26px | Small btn |
| Speed | `ChatGPT Image Jan 15, 2026, 02_03_19 AM.png` | 26px | Small btn |
| Volume | `ChatGPT Image Jan 15, 2026, 01_57_03 AM.png` | 26px | Small btn |

### Hamburger Menu (13 items)
| # | Label | Icon Filename | Navigation Target |
|---|-------|--------------|-------------------|
| 1 | Train Your Voice | `ChatGPT Image Jan 15, 2026, 01_17_19 PM.png` | voicetraining |
| 2 | Soundscapes | `ChatGPT Image Jan 15, 2026, 12_57_45 AM.png` | soundscapes |
| 3 | Journal & Notes | `ChatGPT Image Jan 15, 2026, 12_04_05 AM.png` | journal |
| 4 | Handwriting Tools | `ChatGPT Image Jan 15, 2026, 02_40_10 PM.png` | handwriting |
| 5 | Achievements | `ChatGPT Image Jan 15, 2026, 12_05_39 AM.png` | achievements |
| 6 | Search | `ChatGPT Image Jan 15, 2026, 12_15_11 AM.png` | search |
| 7 | Reading Stats | `ChatGPT Image Jan 13, 2026, 10_13_02 AM.png` | stats |
| 8 | Multi-Voice | `ChatGPT Image Jan 14, 2026, 11_48_40 PM.png` | multivoice |
| 9 | OCR Scanner | `ChatGPT Image Jan 15, 2026, 12_15_11 AM.png` | scanner |
| 10 | Split-Screen Mode | `ChatGPT Image Jan 15, 2026, 02_35_58 PM.png` | landscape |
| 11 | Settings | `ChatGPT Image Jan 15, 2026, 12_54_09 AM.png` | settings |
| 12 | Video Library | `play.png` (needs brass video icon) | videos |
| 13 | Help & Support | `ChatGPT Image Jan 15, 2026, 02_28_21 PM.png` | help |
| 14 | Close Book | `ChatGPT Image Jan 15, 2026, 02_24_04 PM.png` | cover (close) |

---

## CSS: Core Layout Components

### Global Reset & Body
```css
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
    font-family: 'EB Garamond', Georgia, serif;
    background: #1a1a2e;
    min-height: 100vh;
}
```

### Color Palette
```css
/* Primary Gold */
--gold-accent: #C0A860;
--gold-highlight: #D4AF37;
--gold-dark: #8B7355;

/* Backgrounds */
--bg-dark: #2a2a35;
--bg-deeper: #1e1e28;
--bg-darkest: #1a1a2e;
--bg-card: linear-gradient(145deg, #3a3a4a, #2a2a3a);
--bg-card-selected: linear-gradient(145deg, #4a4a5a, #3a3a4a);

/* Text */
--text-primary: #fff;
--text-body: #ddd;
--text-muted: #888;
--text-dark: #666;

/* Reader */
--reader-paper: #F5EBD7;
--reader-text: #3a2a1a;
--reader-title: #4A3520;
--reader-verse: #8B5A2B;
--reader-reference: #6B3513;

/* Status */
--green: #4CAF50;
--blue: #2196F3;
--red: #F44336;
--orange: #FF9800;
--purple: #9C27B0;
```

### Typography
```css
/* Body text */
font-family: 'EB Garamond', Georgia, serif;
font-size: 14-16px;

/* Headers & Titles */
font-family: 'Cinzel', serif;
font-size: 14-22px;
font-weight: 600;
color: #C0A860;

/* Decorative (chapter titles) */
font-family: 'Great Vibes', cursive;
font-size: 32px;
color: #4A3520;

/* Tab labels */
font-size: 10px;
color: #888; /* inactive */
color: #C0A860; /* active */

/* Section titles */
font-family: 'Cinzel', serif;
font-size: 14px;
color: #C0A860;
padding: 15px 15px 8px;
```

### App Header (60px)
```css
.app-header {
    height: 60px;
    background: linear-gradient(180deg, rgba(30,30,40,0.98) 0%, rgba(30,30,40,0.95) 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 15px;
    border-bottom: 1px solid rgba(192,168,96,0.2);
    flex-shrink: 0;
}
.header-title {
    color: #C0A860;
    font-family: 'Cinzel', serif;
    font-size: 17px;
    font-weight: 600;
}
.menu-btn {
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
}
.menu-btn img { width: 100%; height: 100%; object-fit: contain; }
```

### Content Area
```css
.app-content {
    flex: 1;
    overflow-y: auto;
    background: linear-gradient(180deg, #2a2a35 0%, #1e1e28 100%);
}
```

### Tab Bar (70px)
```css
.tab-bar {
    height: 70px;
    background: linear-gradient(180deg, rgba(35,35,45,0.98) 0%, rgba(25,25,35,0.98) 100%);
    display: flex;
    justify-content: space-around;
    align-items: center;
    border-top: 1px solid rgba(192,168,96,0.2);
    padding-bottom: 10px;
    flex-shrink: 0;
}
.tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 12px;
    transition: all 0.2s;
}
.tab-item:hover { background: rgba(192,168,96,0.1); }
.tab-item.active { background: rgba(192,168,96,0.15); }
.tab-item.active .tab-label { color: #C0A860; }
.tab-icon { width: 26px; height: 26px; object-fit: contain; }
.tab-label { font-size: 10px; color: #888; transition: color 0.2s; }
```

### Audio Player
```css
.audio-player {
    position: absolute;
    bottom: 70px;
    left: 0;
    right: 0;
    background: linear-gradient(180deg, rgba(40,35,30,0.95) 0%, rgba(30,25,20,0.98) 100%);
    padding: 10px 12px;
    border-top: 1px solid rgba(192,168,96,0.3);
}
.player-row-1 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}
.player-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
}
.player-btn {
    width: 32px;
    height: 32px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    opacity: 0.9;
    transition: all 0.2s;
}
.player-btn:hover { opacity: 1; transform: scale(1.1); }
.player-btn img { width: 100%; height: 100%; object-fit: contain; }
.play-btn {
    width: 44px;
    height: 44px;
    background: linear-gradient(135deg, #C0A860 0%, #8B7355 100%);
    border-radius: 50%;
    padding: 10px;
}
.player-btn-small { width: 26px; height: 26px; }
.player-extra { display: flex; gap: 8px; }
.progress-bar {
    height: 4px;
    background: rgba(255,255,255,0.2);
    border-radius: 2px;
    overflow: hidden;
}
.progress-fill {
    height: 100%;
    width: 35%;
    background: linear-gradient(90deg, #C0A860, #D4AF37);
    border-radius: 2px;
}
.player-time {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #888;
    margin-top: 4px;
}
```

### Hamburger Menu
```css
.hamburger-menu {
    position: absolute;
    top: 0;
    left: 0;
    width: 80%;
    height: 100%;
    background: linear-gradient(180deg, #2a2a35 0%, #1e1e28 100%);
    z-index: 100;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    border-right: 1px solid rgba(192,168,96,0.2);
}
.hamburger-menu.open { transform: translateX(0); }
.menu-header {
    padding: 35px 15px 15px;
    border-bottom: 1px solid rgba(192,168,96,0.2);
}
.menu-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 28px;
    height: 28px;
    background: none;
    border: none;
    cursor: pointer;
}
.menu-list { padding: 8px 0; }
.menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 15px;
    cursor: pointer;
    transition: background 0.2s;
}
.menu-item:hover { background: rgba(255,255,255,0.05); }
.menu-icon { width: 26px; height: 26px; flex-shrink: 0; }
.menu-icon img { width: 100%; height: 100%; object-fit: contain; }
.menu-text { color: #ddd; font-size: 14px; flex: 1; }
.menu-arrow { color: #666; font-size: 16px; }
.menu-overlay {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: rgba(0,0,0,0.5);
    z-index: 99;
    display: none;
}
.menu-overlay.open { display: block; }
```

### Animations & Cover
```css
@keyframes pulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
}

/* Cover opening */
#cover-screen {
    transform-origin: left center;
    transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
}
#cover-screen.opening {
    transform: perspective(2000px) rotateY(-170deg);
}
```

---

## JavaScript Navigation Logic

```javascript
// State
let currentColor = 'burgundy';
let currentCross = 'rusty';
let isBookOpen = false;
let isPlaying = false;

// Cover management
function updateCover() {
    const coverPath = `images/covers/${currentColor}_${currentCross}.png`;
    document.getElementById('cover-screen').style.backgroundImage = `url('${coverPath}')`;
}

function openBook() {
    if (isBookOpen) return;
    document.getElementById('cover-screen').classList.add('opening');
    setTimeout(() => {
        isBookOpen = true;
        showScreen('reader');
    }, 600);
}

function closeBook() {
    document.getElementById('cover-screen').classList.remove('opening');
    isBookOpen = false;
    // Hide all screens, show cover
}

// Navigation
function showScreen(screenId) {
    if (screenId === 'cover') { closeBook(); return; }
    // Hide all non-cover screens
    // Show target screen
}

// Menu
function toggleMenu() {
    document.getElementById('hamburger-menu').classList.toggle('open');
    document.getElementById('menu-overlay').classList.toggle('open');
}

// Handwriting
function toggleHandwritingTools() {
    const toolbar = document.getElementById('handwriting-toolbar');
    toolbar.style.display = toolbar.style.display === 'none' ? 'flex' : 'none';
}

// Audio
function togglePlay() {
    isPlaying = !isPlaying;
    // Swap play/pause icon
}

// Settings subsections
function toggleSubsection(id) {
    const el = document.getElementById(id);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

// Theme
function setColor(color) { currentColor = color; updateCover(); }
function setCross(cross) { currentCross = cross; updateCover(); }
```

---

## Cover System

### Behavior
1. Cover is the app entry point (root `/` route)
2. Full viewport with `background-size: cover`
3. Shows "TAP TO OPEN" with pulsing animation
4. On tap: 3D perspective flip animation (0.8s)
5. After 600ms: transitions to reader screen
6. Browser: fits height (touch top/bottom), centered horizontally with room on sides
7. Mobile: fills entire screen naturally
8. On flip open: browser goes fullscreen (optional)
9. "Close Book" menu item returns to cover

### Cover Image Naming
Pattern: `/images/covers/{color}_{cross}.png`
- 17 colors x 2 cross styles = 33 images available (gray only has shiny)
- Default: `burgundy_rusty.png`

---

## Audio Player Specification

### Layout
```
+------------------------------------------+
| [Sleep][Repeat] [Prev][PLAY][Next] [Speed][Vol] |
| ================*======================  |
| 2:34                              8:12   |
+------------------------------------------+
```

### Position
- Positioned absolutely at `bottom: 70px` (above tab bar)
- Only visible on reader screen

### Buttons
- Left extras (26px): Sleep Timer, Repeat
- Center controls (32px + 44px + 32px): Prev, Play/Pause, Next
- Right extras (26px): Speed, Volume
- Play button has gold gradient circle background

### Progress Bar
- 4px height
- Background: `rgba(255,255,255,0.2)`
- Fill: `linear-gradient(90deg, #C0A860, #D4AF37)`

---

## Hamburger Menu Specification

### Position & Animation
- Fixed to left side, width 80% of screen
- Hidden: `transform: translateX(-100%)`
- Shown: `transform: translateX(0)`
- Transition: 0.3s ease
- Z-index: 100 (above everything)
- Overlay: z-index 99, `rgba(0,0,0,0.5)`

### Structure
- Close button (28px, top-right)
- Header: "Menu" title
- 14 menu items (icon 26px + text + arrow >)

---

## Tab Bar Specification

### Position
- Bottom of screen, height 70px
- 10px bottom padding (for safe area)
- Present on: Reader, Library, Voices, Profile screens ONLY

### Tabs
| Tab | Icon | Route | Active Indicator |
|-----|------|-------|-----------------|
| Read | bible brass icon | /read | gold background + gold label |
| Library | library brass icon | /library | gold background + gold label |
| Voices | microphone brass icon | /voices | gold background + gold label |
| Profile | profile brass icon | /profile | gold background + gold label |

---

## Navigation Architecture

```
/ (Cover Screen - entry point)
|
+-- TAP TO OPEN -> /(dashboard)/read
|
+-- (dashboard) layout wraps all below:
    |
    +-- Tab Bar Routes (show tab bar):
    |   +-- /read       -> Reader (Bible reading + audio player)
    |   +-- /library    -> Library (books + translations)
    |   +-- /voices     -> Voices (TTS voice selection)
    |   +-- /profile    -> Profile (stats + achievements)
    |
    +-- Hamburger Menu Routes (show back arrow, no tab bar):
    |   +-- /voicetraining  -> Train Your Voice
    |   +-- /soundscapes    -> Ambient sounds
    |   +-- /journal        -> Journal & Notes
    |   +-- /handwriting    -> Handwriting/annotation tools
    |   +-- /achievements   -> Badges & XP
    |   +-- /search         -> Text/Semantic/AI search
    |   +-- /stats          -> Reading statistics
    |   +-- /multivoice     -> Multi-character narration
    |   +-- /scanner        -> OCR document scanning
    |   +-- /landscape      -> Split-screen reading
    |   +-- /videos         -> Video Library (PAID, browse Bible videos)
    |   +-- /settings       -> App settings (theme, paper, font, etc.)
    |   +-- /help           -> Help & support
    |
    +-- Auth Routes (no header, no tab bar):
    |   +-- /login          -> Sign in
    |   +-- /register       -> Create account
    |
    +-- Other Routes:
        +-- /subscription   -> Plan selection
```

---

## HTML Structure: Cover + Reader

### Cover Screen
```html
<div id="cover-screen" class="screen active" onclick="openBook()">
    <!-- Background set via JS: images/covers/{color}_{cross}.png -->
    <div class="tap-hint">TAP TO OPEN</div>
</div>
```

### Reader Screen
```html
<div id="reader-screen" class="screen">
    <div class="app-header">
        <button class="menu-btn" onclick="toggleMenu()">
            <img src="[menu-icon]" alt="Menu">
        </button>
        <span class="header-title">Genesis 1</span>
        <button class="menu-btn" onclick="toggleHandwritingTools()">
            <img src="[pen-icon]" alt="Write">
        </button>
    </div>
    <div class="emotion-indicator">
        <div class="emotion-dot"></div>
        <span class="emotion-text">Peaceful</span>
    </div>
    <div class="app-content">
        <div class="reader-content">
            <div class="reader-reference">King James Version</div>
            <div class="reader-title">The Beginning</div>
            <div class="reader-text">
                <span class="verse-num">1</span><span class="karaoke-word">In</span> the beginning...
            </div>
        </div>
    </div>
    <div class="handwriting-toolbar" style="display:none;">
        <!-- 5 tool buttons -->
    </div>
    <div class="audio-player">
        <!-- Player controls -->
    </div>
    <div class="tab-bar">
        <!-- 4 tabs -->
    </div>
    <!-- Hamburger menu + overlay -->
</div>
```

---

> NEXT: When Phase 1-2 is complete, read **`docs/UI_PHASE_3-4_SCREENS.md`** for screen components and CSS.
