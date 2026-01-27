# UI FIX TODO - PRIORITY

## STATUS: NOT STARTED

The app UI does NOT match the user's design mockup. This must be fixed.

---

## TASK 1: Copy Assets
- [ ] Copy all icons from `C:\Users\Graphics PC\Desktop\BiblesVoice_UI_Design\images\icons\` to `E:\MySpokenPages\app\public\images\icons\`
- [ ] Copy all covers from `C:\Users\Graphics PC\Desktop\BiblesVoice_UI_Design\images\covers\` to `E:\MySpokenPages\app\public\images\covers\`
- [ ] Copy all backgrounds from `C:\Users\Graphics PC\Desktop\BiblesVoice_UI_Design\images\backgrounds\` to `E:\MySpokenPages\app\public\images\backgrounds\`
- [ ] Copy all papers from `C:\Users\Graphics PC\Desktop\BiblesVoice_UI_Design\images\papers\` to `E:\MySpokenPages\app\public\images\papers\`

## TASK 2: Create CoverScreen Component
- [ ] Create `src/components/ui/CoverScreen.tsx`
- [ ] Full-screen leather book cover image
- [ ] "Tap to Open" hint text with pulse animation
- [ ] Book-opening animation: `transform: perspective(2000px) rotateY(-170deg)`
- [ ] On complete, reveal main app

## TASK 3: Fix TabBar Icons
- [ ] Update `src/components/ui/TabBar.tsx`
- [ ] Change `bible.png` to `ChatGPT Image Jan 14, 2026, 11_42_25 PM.png`
- [ ] Change `library.png` to `ChatGPT Image Jan 14, 2026, 11_46_17 PM.png`
- [ ] Change `microphone.png` to `ChatGPT Image Jan 14, 2026, 11_48_40 PM.png`
- [ ] Change `profile.png` to `ChatGPT Image Jan 14, 2026, 11_59_48 PM.png`

## TASK 4: Fix HamburgerMenu Icons
- [ ] Update `src/components/ui/HamburgerMenu.tsx`
- [ ] Use correct icon filenames from ICON_MAPPING.md

## TASK 5: Fix AudioPlayer Icons
- [ ] Update `src/components/ui/AudioPlayer.tsx`
- [ ] Play: `ChatGPT Image Jan 15, 2026, 01_11_32 AM.png`
- [ ] Pause: `ChatGPT Image Jan 15, 2026, 01_38_31 AM.png`
- [ ] Prev: `ChatGPT Image Jan 15, 2026, 01_41_28 AM.png`
- [ ] Next: `ChatGPT Image Jan 15, 2026, 01_47_05 AM.png`
- [ ] Repeat: `ChatGPT Image Jan 15, 2026, 01_58_02 AM.png`
- [ ] Speed: `ChatGPT Image Jan 15, 2026, 02_03_19 AM.png`
- [ ] Volume: `ChatGPT Image Jan 15, 2026, 01_57_03 AM.png`

## TASK 6: Update Home Page
- [ ] Replace `src/app/page.tsx` content
- [ ] Show CoverScreen first
- [ ] On tap, animate open and show main app

## TASK 7: Match All Screens to Mockup
Reference: `BiblesVoice_App_v3_COMPLETE.html`

- [ ] ReaderScreen - paper background, verse styling, emotion indicator
- [ ] LibraryScreen - card styling, section titles
- [ ] VoicesScreen - voice cards, marketplace layout
- [ ] ProfileScreen - avatar, stats, bookshelf
- [ ] SoundscapesScreen - grid layout, ambient options
- [ ] JournalScreen - highlights, bookmarks, notes
- [ ] AchievementsScreen - badges, XP, levels
- [ ] SearchScreen - search modes, results styling
- [ ] SettingsScreen - cover grid, paper grid, font options
- [ ] Login/Register - auth forms, social buttons

## MOCKUP COLORS
- Primary Gold: #C0A860
- Dark Background: #2a2a35
- Darker Background: #1e1e28
- Body Background: #1a1a2e
- Card Background: linear-gradient(145deg, #3a3a4a, #2a2a3a)
- Border: rgba(192, 168, 96, 0.2)
- Text: #fff, #ddd, #888
- Verse Numbers: #8B5A2B

## MOCKUP FONTS
- Headers: 'Cinzel', serif
- Body: 'EB Garamond', Georgia, serif
- Titles: 'Great Vibes', cursive

---

**DO NOT mark this complete until the app visually matches the mockup.**
