# UI Phase 3-4: Screen Components & CSS

> Read this file when working on Phase 3 (individual screens) and Phase 4 (global CSS polish).

---

## Icon Mapping (Phase 3 Components)

### Handwriting Toolbar (5 tools)
| Tool | Icon Filename |
|------|--------------|
| Pen | `ChatGPT Image Jan 15, 2026, 02_40_10 PM.png` |
| Highlighter | `ChatGPT Image Jan 15, 2026, 02_32_55 PM.png` |
| Circle/Cross-ref | `ChatGPT Image Jan 15, 2026, 02_35_01 PM.png` |
| Eraser | `ChatGPT Image Jan 15, 2026, 02_40_14 PM.png` |
| Text Box/Export | `ChatGPT Image Jan 15, 2026, 02_35_58 PM.png` |

### Miscellaneous Icons
| Function | Icon Filename |
|----------|--------------|
| App Logo | `ChatGPT Image Jan 15, 2026, 12_56_49 PM.png` |
| Lock/Paid Content | `ChatGPT Image Jan 15, 2026, 01_11_43 PM.png` |
| Checkmark/Success | `ChatGPT Image Jan 15, 2026, 02_23_09 PM.png` |
| Bookmark | `ChatGPT Image Jan 15, 2026, 09_05_13 AM.png` |
| Fireplace Soundscape | `ChatGPT Image Jan 13, 2026, 10_20_33 AM.png` |
| Sacred/Church | `ChatGPT Image Jan 15, 2026, 12_42_32 PM.png` |
| Browse More | `ChatGPT Image Jan 15, 2026, 09_14_01 AM.png` |
| Warning | `ChatGPT Image Jan 15, 2026, 02_28_25 PM.png` |
| Email | `ChatGPT Image Jan 15, 2026, 02_20_37 PM.png` |
| Phone | `ChatGPT Image Jan 15, 2026, 02_23_26 PM.png` |
| Handwriting/Pen Alt | `ChatGPT Image Jan 15, 2026, 01_57_03 AM.png` |

---

## CSS: Component Styles

### Cards
```css
.card {
    background: linear-gradient(145deg, #3a3a4a, #2a2a3a);
    margin: 8px 12px;
    border-radius: 12px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    border: 1px solid rgba(192,168,96,0.1);
    transition: all 0.2s;
}
.card:hover { border-color: rgba(192,168,96,0.3); }
.card.selected { border-color: #C0A860; background: linear-gradient(145deg, #4a4a5a, #3a3a4a); }
.card-icon {
    width: 45px; height: 45px;
    border-radius: 50%;
    background: linear-gradient(135deg, #5a4a3a, #3a2a1a);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.card-icon img { width: 28px; height: 28px; }
.card-info { flex: 1; }
.card-title { color: #fff; font-size: 15px; margin-bottom: 3px; }
.card-desc { color: #888; font-size: 12px; }
.card-price { color: #C0A860; font-size: 13px; font-weight: 600; }
.card-rating { color: #D4AF37; font-size: 11px; }
.card-action {
    width: 36px; height: 36px;
    background: rgba(192,168,96,0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.card-action img { width: 18px; height: 18px; }
```

### Grid Layout
```css
.grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 0 12px 12px;
}
.grid-item {
    background: linear-gradient(145deg, #3a3a4a, #2a2a3a);
    border-radius: 10px;
    padding: 10px 6px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid rgba(192,168,96,0.1);
}
.grid-item:hover { transform: translateY(-2px); border-color: rgba(192,168,96,0.3); }
.grid-item img { width: 36px; height: 36px; margin-bottom: 6px; }
.grid-item span { color: #ddd; font-size: 11px; display: block; }
```

### Buttons
```css
.btn-primary {
    background: linear-gradient(135deg, #C0A860 0%, #8B7355 100%);
    color: #1a1a1a;
    padding: 12px 24px;
    border: none;
    border-radius: 10px;
    font-size: 15px;
    font-family: 'Cinzel', serif;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s;
}
.btn-primary:hover { transform: scale(1.02); }
.btn-secondary {
    background: rgba(255,255,255,0.05);
    color: #C0A860;
    padding: 10px 20px;
    border: 1px solid rgba(192,168,96,0.3);
    border-radius: 8px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;
}
.btn-secondary:hover { background: rgba(192,168,96,0.1); }
```

### Form Inputs
```css
.form-input {
    width: 100%;
    padding: 12px 15px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(192,168,96,0.2);
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    font-family: 'EB Garamond', serif;
    margin-bottom: 10px;
}
.form-input::placeholder { color: #666; }
.form-input:focus { outline: none; border-color: #C0A860; }
```

### Toggle Controls
```css
.toggle {
    width: 46px; height: 26px;
    background: #3a3a4a;
    border-radius: 13px;
    position: relative;
    cursor: pointer;
    transition: background 0.3s;
}
.toggle.on { background: #C0A860; }
.toggle::after {
    content: '';
    position: absolute;
    width: 20px; height: 20px;
    background: #fff;
    border-radius: 50%;
    top: 3px; left: 3px;
    transition: transform 0.3s;
}
.toggle.on::after { transform: translateX(20px); }

.toggle-group { display: flex; gap: 8px; margin: 8px 12px; }
.toggle-btn {
    flex: 1;
    padding: 10px 8px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(192,168,96,0.2);
    border-radius: 8px;
    color: #888;
    font-size: 12px;
    cursor: pointer;
    text-align: center;
}
.toggle-btn.active {
    background: rgba(192,168,96,0.2);
    border-color: #C0A860;
    color: #C0A860;
}
```

### Setting Rows
```css
.setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 15px;
}
.setting-label { color: #ddd; font-size: 14px; }
```

### Section Title
```css
.section-title {
    color: #C0A860;
    font-family: 'Cinzel', serif;
    font-size: 14px;
    padding: 15px 15px 8px;
}
```

### Badges
```css
.badge-free { background: #4CAF50; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 600; }
.badge-premium { background: #C0A860; color: #1a1a1a; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 600; }
.badge-downloaded { background: #2196F3; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 600; }
```

### Reader Styles
```css
.reader-content {
    padding: 20px 15px;
    background: url('images/papers/paper_default.jpg') center/cover;
    background-color: #F5EBD7;
    min-height: 100%;
}
.reader-reference {
    font-family: 'Cinzel', serif;
    color: #6B3513;
    font-size: 13px;
    margin-bottom: 12px;
    text-align: center;
}
.reader-title {
    font-family: 'Great Vibes', cursive;
    color: #4A3520;
    font-size: 32px;
    text-align: center;
    margin-bottom: 15px;
}
.reader-text {
    color: #3a2a1a;
    font-size: 16px;
    line-height: 1.8;
    text-align: justify;
}
.verse-num {
    color: #8B5A2B;
    font-size: 11px;
    vertical-align: super;
    margin-right: 2px;
    font-weight: 600;
}
.karaoke-word {
    background: rgba(192,168,96,0.3);
    padding: 1px 2px;
    border-radius: 3px;
}
.emotion-indicator {
    position: absolute;
    top: 70px;
    right: 10px;
    background: rgba(0,0,0,0.7);
    padding: 6px 10px;
    border-radius: 15px;
    display: flex;
    align-items: center;
    gap: 6px;
}
.emotion-dot { width: 8px; height: 8px; border-radius: 50%; background: #4CAF50; }
.emotion-text { color: #C0A860; font-size: 11px; }
```

### Handwriting Toolbar
```css
.handwriting-toolbar {
    position: absolute;
    bottom: 180px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(30,30,40,0.95);
    padding: 8px 12px;
    border-radius: 25px;
    display: flex;
    gap: 8px;
    border: 1px solid rgba(192,168,96,0.3);
}
.tool-btn {
    width: 36px; height: 36px;
    background: rgba(255,255,255,0.1);
    border: none;
    border-radius: 50%;
    cursor: pointer;
    padding: 8px;
}
.tool-btn:hover { background: rgba(192,168,96,0.3); }
.tool-btn.active { background: #C0A860; }
```

### Profile
```css
.profile-header {
    text-align: center;
    padding: 25px 15px;
    background: linear-gradient(180deg, rgba(192,168,96,0.1) 0%, transparent 100%);
}
.profile-avatar {
    width: 80px; height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #5a4a3a, #3a2a1a);
    margin: 0 auto 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px solid rgba(192,168,96,0.3);
}
.profile-name { color: #fff; font-size: 20px; margin-bottom: 4px; }
.profile-email { color: #888; font-size: 13px; }
.profile-tier {
    display: inline-block;
    background: linear-gradient(135deg, #C0A860, #D4AF37);
    color: #1a1a1a;
    padding: 3px 10px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 600;
    margin-top: 8px;
}
```

### Streak Display
```css
.streak-display {
    text-align: center;
    padding: 15px;
    background: linear-gradient(180deg, rgba(192,168,96,0.15) 0%, transparent 100%);
    margin: 12px;
    border-radius: 12px;
}
.streak-number { color: #C0A860; font-size: 40px; font-weight: 700; }
.streak-label { color: #888; font-size: 13px; }
```

### Subscription Plan Cards
```css
.plan-card {
    background: linear-gradient(145deg, #3a3a4a, #2a2a3a);
    margin: 12px;
    border-radius: 15px;
    padding: 20px;
    border: 2px solid rgba(192,168,96,0.1);
}
.plan-card.featured {
    border-color: #C0A860;
    background: linear-gradient(145deg, #4a4a5a, #3a3a4a);
}
.plan-badge {
    background: linear-gradient(135deg, #C0A860, #D4AF37);
    color: #1a1a1a;
    padding: 3px 10px;
    border-radius: 10px;
    font-size: 10px;
    font-weight: 600;
}
.plan-name { color: #fff; font-size: 20px; }
.plan-price { color: #C0A860; font-size: 28px; font-weight: 700; }
.plan-period { color: #888; font-size: 13px; }
```

### Auth Screens
```css
.auth-screen {
    background: linear-gradient(180deg, #2a2a35 0%, #1e1e28 100%);
    padding: 30px 20px;
    justify-content: center;
}
.auth-logo { text-align: center; margin-bottom: 30px; }
.auth-logo img { width: 80px; height: 80px; }
.auth-logo h1 {
    color: #C0A860;
    font-family: 'Cinzel', serif;
    font-size: 22px;
    margin-top: 12px;
}
.auth-btn {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #C0A860 0%, #8B7355 100%);
    border: none;
    border-radius: 10px;
    color: #1a1a1a;
    font-size: 16px;
    font-family: 'Cinzel', serif;
    font-weight: 600;
}
.social-btn {
    flex: 1;
    padding: 10px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(192,168,96,0.2);
    border-radius: 10px;
    color: #ddd;
    font-size: 13px;
}
```

### Cover Settings Grid
```css
.cover-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    padding: 10px;
    max-height: 200px;
    overflow-y: auto;
}
.cover-option {
    aspect-ratio: 1/2.5;
    border-radius: 5px;
    overflow: hidden;
    cursor: pointer;
    border: 2px solid transparent;
}
.cover-option:hover { transform: scale(1.03); border-color: rgba(192,168,96,0.5); }
.cover-option.selected { border-color: #C0A860; box-shadow: 0 0 10px rgba(192,168,96,0.5); }
```

### Highlight Colors
```css
.highlight-yellow { background: rgba(255, 235, 59, 0.5); }
.highlight-green { background: rgba(76, 175, 80, 0.5); }
.highlight-blue { background: rgba(33, 150, 243, 0.5); }
.highlight-pink { background: rgba(233, 30, 99, 0.5); }
.highlight-orange { background: rgba(255, 152, 0, 0.5); }
.highlight-purple { background: rgba(156, 39, 176, 0.5); }
```

### Pen Colors
```css
.pen-black { background: #1a1a1a; }
.pen-blue { background: #2196F3; }
.pen-red { background: #F44336; }
.pen-green { background: #4CAF50; }
.pen-purple { background: #9C27B0; }
.pen-brown { background: #795548; }
.pen-orange { background: #FF9800; }
```

### Bookshelf (Library)
```css
.bookshelf {
    background: linear-gradient(180deg, #4a3a2a 0%, #3a2a1a 100%);
    padding: 12px;
    margin: 10px 12px;
    border-radius: 10px;
}
.shelf-row {
    display: flex;
    gap: 6px;
    padding-bottom: 8px;
    border-bottom: 3px solid #2a1a0a;
    margin-bottom: 8px;
}
.book-spine {
    width: 22px;
    height: 70px;
    border-radius: 2px;
    cursor: pointer;
}
.book-spine:hover { transform: translateY(-4px); }
```

### Scanner
```css
.scanner-preview {
    aspect-ratio: 3/4;
    background: #1a1a1a;
    margin: 12px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    border: 2px dashed rgba(192,168,96,0.3);
}
```

### Speed Control
```css
.speed-control {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: rgba(0,0,0,0.2);
    border-radius: 8px;
    margin: 8px 12px;
}
.speed-slider::-webkit-slider-thumb {
    width: 14px; height: 14px;
    background: #C0A860;
    border-radius: 50%;
}
```

### Timer Grid
```css
.timer-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    padding: 10px 12px;
}
.timer-option {
    padding: 12px 8px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(192,168,96,0.2);
    border-radius: 10px;
    text-align: center;
    color: #ddd;
    font-size: 13px;
}
.timer-option.selected { background: rgba(192,168,96,0.2); border-color: #C0A860; color: #C0A860; }
```

### Video Pop-up Player
```css
.video-popup-overlay {
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: rgba(0,0,0,0.85);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
}
.video-popup {
    width: 90%;
    max-width: 500px;
    background: linear-gradient(145deg, #3a3a4a, #2a2a3a);
    border-radius: 15px;
    overflow: hidden;
    border: 1px solid rgba(192,168,96,0.3);
}
.video-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px; height: 32px;
    background: rgba(0,0,0,0.5);
    border: none;
    border-radius: 50%;
    cursor: pointer;
    z-index: 201;
}
.video-close img { width: 18px; height: 18px; }
.video-player-container {
    width: 100%;
    aspect-ratio: 16/9;
    background: #000;
}
.video-player-container video { width: 100%; height: 100%; }
.video-title {
    color: #C0A860;
    font-family: 'Cinzel', serif;
    font-size: 15px;
    padding: 12px 15px 8px;
}
.video-selection {
    max-height: 200px;
    overflow-y: auto;
    padding: 0 8px 12px;
}
.reader-video-btn {
    position: absolute;
    top: 70px;
    left: 10px;
    width: 36px; height: 36px;
    background: rgba(192,168,96,0.2);
    border: 1px solid rgba(192,168,96,0.3);
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
}
.reader-video-btn img { width: 20px; height: 20px; }
```

### Landscape/Split Screen
```css
.landscape-preview {
    background: linear-gradient(145deg, #3a3a4a, #2a2a3a);
    margin: 12px;
    border-radius: 12px;
    padding: 15px;
    aspect-ratio: 16/9;
    display: flex;
    border: 1px solid rgba(192,168,96,0.2);
}
.split-left { flex: 1; background: #F5EBD7; border-radius: 8px; padding: 10px; margin-right: 8px; }
.split-right { flex: 1; background: rgba(255,255,255,0.05); border-radius: 8px; border: 1px dashed rgba(192,168,96,0.3); }
```

---

## HTML Screen Structures

### Library Screen
```html
<div id="library-screen" class="screen">
    <div class="app-header">...</div>
    <div class="app-content">
        <div class="section-title">Bible Translations</div>
        <div class="grid-3"><!-- 6 grid items (KJV, ASV, WEB, BBE free + NIV paid + 4000+ more) --></div>
        <div class="section-title">My Books</div>
        <div class="grid-3"><!-- Scan Book, Upload, Downloads --></div>
        <div class="section-title">Supported Formats</div>
        <div class="toggle-group"><!-- EPUB, PDF, TXT --></div>
        <div class="section-title">Recent</div>
        <div class="card"><!-- Recent reading card --></div>
    </div>
    <div class="tab-bar">...</div>
</div>
```

### Voices Screen
```html
<div id="voices-screen" class="screen">
    <div class="app-header">...</div>
    <div class="app-content">
        <div class="toggle-group"><!-- My Voices / Marketplace --></div>
        <div class="section-title">Active Voice</div>
        <div class="card selected"><!-- Current voice card --></div>
        <div class="section-title">Available Voices</div>
        <!-- Multiple voice cards -->
    </div>
    <div class="tab-bar">...</div>
</div>
```

### Profile Screen
```html
<div id="profile-screen" class="screen">
    <div class="app-header">...</div>
    <div class="app-content">
        <div class="profile-header">
            <div class="profile-avatar"><img src="[profile-icon]"></div>
            <div class="profile-name">User Name</div>
            <div class="profile-email">user@email.com</div>
            <div class="profile-tier">PREMIUM</div>
        </div>
        <div class="stats-row">
            <div class="stat-item"><div class="stat-value">1,250</div><div class="stat-label">XP</div></div>
            <div class="stat-item"><div class="stat-value">12</div><div class="stat-label">Streak</div></div>
            <div class="stat-item"><div class="stat-value">3</div><div class="stat-label">Books</div></div>
        </div>
        <div class="section-title">Achievements</div>
        <!-- Badge grid -->
    </div>
    <div class="tab-bar">...</div>
</div>
```

### Settings Screen (most complex)
- Collapsible sections via toggleSubsection()
- Cover Theme grid (4-col, cover-option items)
- Cross Style toggle (Rusty Nail / Shiny)
- Paper Texture grid (4-col)
- Font selection grid (2-col)
- Font size slider
- Various toggle switches
- Accessibility options
- Account management

### Soundscapes Screen
- Cards for: Fireplace, Rain Storm, Ocean Waves, Sacred Choir, Desert Wind
- Each with play button and volume control
- Mix mode toggle

### Video Library Screen (`/videos`) - PAID ONLY
```html
<div id="videos-screen" class="screen">
    <div class="app-header">
        <button class="menu-btn"><img src="[back-icon]" alt="Back"></button>
        <span class="header-title">Video Library</span>
    </div>
    <div class="app-content">
        <div class="section-title">Browse by Book</div>
        <!-- Grid/list of Bible books with video counts -->
        <div class="section-title">Recent Videos</div>
        <!-- Card list of recently watched -->
    </div>
</div>
```

### Video Pop-up Player (Overlay Component)
```html
<div class="video-popup-overlay" style="display:none;">
    <div class="video-popup">
        <button class="video-close"><img src="[close-icon]" alt="Close"></button>
        <div class="video-player-container">
            <video controls><!-- Source from R2 --></video>
        </div>
        <div class="video-title">Genesis 1 - The Creation</div>
        <div class="video-selection">
            <!-- If multiple videos for this passage, show list -->
            <div class="card"><!-- Video option card --></div>
        </div>
    </div>
</div>
```

**Video System Notes:**
- Videos hosted on Cloudflare R2
- Mapped by book, chapter, and sometimes verse
- PAID feature only (show lock icon for FREE users)
- Pop-up triggered from play button on reader pages
- Full library browsable from `/videos` page
- If multiple videos exist for a passage, show selection list
- If only one video, auto-play it

### All Other Screens
Follow the pattern: AppHeader (back+title) -> app-content -> specific content per screen

---

## Reader Screen Specification

### Structure (top to bottom)
1. **Header** (60px): menu button | "Genesis 1" | pen button
2. **Emotion indicator** (absolute, top-right): green dot + "Peaceful"
3. **Content area** (scrollable):
   - Paper texture background
   - Reference: "King James Version" (Cinzel, centered, brown)
   - Title: "The Beginning" (Great Vibes, centered, 32px)
   - Verse text (EB Garamond, 16px, justified, line-height 1.8)
   - Verse numbers (superscript, brown, 11px)
   - Active word highlighted (karaoke style, gold background)
4. **Handwriting toolbar** (hidden, floating above player): 5 tool buttons
5. **Audio player** (above tab bar): full controls
6. **Tab bar** (bottom): 4 tabs

---

## Settings Screen Specification

### Sections (collapsible)
1. **Cover Theme** - 4-column grid of cover thumbnails, tap to select
2. **Cross Style** - Toggle: Rusty Nail / Shiny
3. **Paper Texture** - 4-column grid of paper swatches
4. **Font** - 2-column grid (EB Garamond, Cinzel, etc.)
5. **Font Size** - Slider control
6. **Reading Preferences** - Toggles (continuous scroll, chapter breaks)
7. **Audio Settings** - Auto-play, speed default, voice selection
8. **Highlighting** - Color picker (6 colors)
9. **Pen Settings** - Color picker (7 colors) + thickness
10. **Accessibility** - High contrast, larger text, reduce motion
11. **Offline** - Download management
12. **Account** - Profile, subscription, sign out

---

> NEXT: When Phase 3-4 is complete, read **`docs/MASTER_BUILD_PLAN.md`** for Phases 5-11 (backend systems).
