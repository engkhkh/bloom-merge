# Bloom Merge – Starter Game

Put this folder at `C:\Claude projects\Bloom-Merge\game`.

## Run it on your PC
1. Install **Node.js LTS** from nodejs.org.
2. Open a terminal in this folder (in File Explorer, click the address bar, type `cmd`, and press Enter).
3. Run:
   ```
   npm install
   npm run dev
   ```
4. Open the link it shows (http://localhost:5173) in your browser.
   The **Network** link opens the game on your phone if it's on the same Wi-Fi.

## Build for the web
```
npm run build
```
Upload the `dist` folder to Netlify, Vercel or GitHub Pages.

## What's done (Week 1–4 of PLAN.md)
- Menu with 5 levels, stars and locked levels
- 5×5 board with drag-and-drop for mouse and touch
- Merge chain: 🌰 → 🌱 → 🌷 → 🌻 → 🌳 → 🍎
- Goals, move limits, score, win and lose screens
- Kid Mode (no move limit)
- Progress saved on the device

### Added in version 0.2 (Weeks 5–7)
- Garden artwork: sky, sun, moving clouds, hills, a wooden garden bed and coloured plant badges
- Sounds and gentle background music, made in code (no sound files), with on/off buttons
- Merge effects: petals, butterflies, floating points, screen shake for big merges
- 10 levels
- Installable app (PWA): icons, manifest and offline support

## Install on a phone
After you upload `dist` to Netlify or GitHub Pages, open the link on the phone:
- **Android (Chrome):** menu ⋮ → **Add to Home screen** / **Install app**
- **iPhone (Safari):** Share → **Add to Home Screen**

It then opens full-screen like a normal app and works offline.

### Added in version 0.3 (Weeks 8–9)
- The last plant is now 🍎 **Apple Tree** (it replaces the rainbow)
- **Android app** project in `android/`, with icons, splash screen and portrait lock
- **iPhone app** project in `ios/`
- **Windows/Mac desktop app** using Electron (`electron/main.cjs`)

### Added in version 0.4 (Week 10: polish and launch)
- **Arabic language** with right-to-left text. Tap 🌐 on the menu to switch.
- **Rounded game font** (Baloo Bhaijaan 2) that covers both English and Arabic
- **📅 Daily Challenge:** one puzzle per day, the same for every player, with a best score and a 🔥 day streak
- **Store kit** in `../marketing/`: listing text in English and Arabic, 5 phone screenshots, a feature graphic and an icon

### Added in version 0.5 (Version 2 and 3 features)
- **📖 Garden Album:** 12 animal visitors (🐞 🐝 🐦 🐰 🐛 🐌 🐜 🐸 🐢 🐤 🐱 🐶) arrive as you play. A banner pops up when a new one visits.
- **👪 Family Garden:** 2–4 players take turns on one device, one move each, 10 turns per player. Merges score points, and the winner gets a 🏆.
- **Privacy policy** page at `public/privacy.html` (English + Arabic)

### Added in version 0.6
- **Seasonal gardens** chosen by date: 🌸 spring petals, ☀️ summer, 🍂 autumn leaves, ❄️ winter snow, 🌙 Ramadan night with lanterns, 🎉 Eid confetti and balloons. Tap the season badge on the menu to preview the others.
- **Font bundled inside the game**, so text looks right offline too (no Google Fonts download)
- **Windows app** tested: `npm run desktop:build` makes it, or download it from GitHub Actions
- **GitHub Actions** workflow that builds the web, Windows and Android versions automatically

### Added in version 0.7
- **✏️ Level Editor:** pick the plant to grow, how many, moves and starting seeds. It shows the difficulty and a share code like `BM-3-2-40-8-1036`. Friends type the code under "Enter a friend's code" and get the exact same board.

## Build the Android app (Windows PC)
1. Install **Android Studio** from developer.android.com and open it once so it finishes setup.
2. In this folder run:
   ```
   npm install
   npm run android
   ```
3. Android Studio opens the project. Plug in your phone (with USB debugging on) and press ▶ Run.
4. For a file to share or upload to Google Play: **Build → Generate Signed App Bundle / APK**.

### Added in version 0.8 (launch polish)
- **First-game tutorial:** a hand shows how to drag a seed onto another seed. It shows once, then never again.
- **Hints:** after 7 seconds without a move, two plants that can merge gently wiggle
- **Android back button:** goes back to the menu, or closes the app from the menu
- **Vibration** on merges (stronger for big plants). It follows the Sound setting.
- **Music pauses** when the phone locks or you switch apps, and resumes when you come back

### Added in version 1.10
- 6 new Album visitors. `Visitor.check(stats, save)` can now use the whole save (worlds finished, Zen best, trophies, `trophyStats.trapped` / `shared`); `checkVisitors()` re-checks after games, shares and trapping.

### Added in version 1.9
- **Music themes** (`src/music.ts`): `THEMES` holds each tune's notes, bass, tempo and voice; `themeFor()` picks one by world, Zen or season (Ramadan/Eid = Hijaz). `setMusicTheme()` in `audio.ts` switches without restarting.

### Added in version 1.8
- **What's new** (`src/whatsnew.ts`): add an entry at the top of `NEWS` for every new version. A test fails if it doesn't match `package.json`.
- World star totals on the menu; Arabic Android app name in `android/app/src/main/res/values-ar/strings.xml`

### Added in version 1.7
- **📤 Share results** (`src/share.ts`): `dailyText()` / `zenText()` build the message; `shareText()` uses the native share sheet (`@capacitor/share`) in the apps, `navigator.share` in browsers that have it, otherwise the clipboard.

### Added in version 1.6
- **World 5: Busy Burrow** (levels 41–50). `critters` in `levels.ts` places hamsters. After each move `Board.moveCritters()` hops each one to a random free neighbour; a hamster with no free neighbour is trapped and turns into a sprout (+100). Undo restores hamsters.
- **World 6: Windy Hills** (levels 51–60, v1.12). `windEvery` and `windDirs` in `levels.ts` set how often a gust blows and which way (`r`, `l`, `u`, `d` in turn; `windDir()` picks the next one). `Board.blow(dir)` slides every plant as far as it can, like 2048: equal plants that bump together merge once per gust; rocks, ice, weeds and hamsters stop the slide. The gust comes after the new seed appears, and a banner above the board shows the next direction and how many moves are left. Undo restores the board. Butterfly visitor and a Windy Hills trophy.
  - The **Level Editor** has a Wind row (Off, or a gust every 2–6 moves); tap the arrows under it to cycle the directions (`WIND_PATTERNS` in `custom.ts`). Share codes add `-W<every><dirs>` at the end, e.g. `BM-3-2-40-8-4821-W3RL`; codes without it still work (v1.13).
- **World 7: Golden Terrace** (levels 61–70, v1.14). `sun` (patch cells) and `sunEvery` in `levels.ts`. `Board.shine()` grows every unfrozen plant on a sunny patch by one stage (Apple Trees stay). The sun shines after the new seed appears and before any wind gust; a countdown sits above the board, next to the wind one when a level has both (level 68). Lizard visitor and a Golden Terrace trophy.
  - The **Level Editor** obstacle painter has a fifth tile, a sunny patch (`S` in the code's 25-character map); custom levels with sun shine every 3 moves. Sunny patches do not raise the difficulty and count as open squares (v1.15).
- **World 8: Moonlit Garden** (levels 71–80, v1.18). `dark` cells in `levels.ts`. Plants on a dark square are drawn as a ❔ bud (they still move and merge normally); `Board.lightAround(i)` lights the merge square and its neighbours for good (player merges and Magic Water). Night overlays are kept in `darkSprites` and redrawn on undo. Moves are about 1.4× the bot's because the bot sees everything. Owl visitor and a Moonlit Garden trophy.
  - The **Level Editor** painter has a sixth tile, a dark square (`D` in the code map). Dark squares count as open squares and add a little to the difficulty. The **Weekly Garden Show** adds a `night` twist (7 dark squares, +12 moves) from 2027; 2026 weeks keep their old four-way rotation (v1.19).
- **World 9: Mushroom Woods** (levels 81–90, v1.21). `rings` pairs in `levels.ts`; `Board.setRings()` and `Board.echo(i)`: a player merge (or Magic Water) on a ring grows the unfrozen plant on its twin one stage (not past the Apple Tree). `drawFairyRing` in art.ts with `RING_COLORS` per pair, plus a corner marker above the plants; sparkles fly to the twin. Hedgehog visitor and a Mushroom Woods trophy.
  - The **Level Editor** painter has a seventh tile, a fairy ring (`F` in the code map). `ringPairs()` in `custom.ts` pairs rings in reading order (1st with 2nd, 3rd with 4th); a ring left over has no twin and shows grey with ❔. At most `MAX_RINGS` = 6. Rings count as open squares and don't add difficulty (v1.22).
- **World 10: River Valley** (levels 91–100, v1.23). `river` in `levels.ts` lists squares in flow order (upstream first, each next to the one before). `Board.flow()` runs after every move (after the new seed, before sun and wind): each plant moves one square downstream if it can, a plant that bumps into an equal one merges with it (once per flow), and plants stay at the river's end. `drawRiver` in art.ts draws water with an arrow towards the next square (◎ at the end). Wind and river share `animateSlides()`. Most river levels aim for an Apple Tree so the river can't overshoot the goal. Duck visitor, River Valley trophy, and the end of Granny Salma's story.
- **Weekly Garden Show** (v1.16, `src/weekly.ts`): one seeded puzzle per ISO week (`weekKey()`, e.g. 2026-W51), the same for everyone. The week number picks a twist from `WEEKLY_THEMES` (rocks and ice, weeds, wind, sun; sunny weeks always aim for an Apple Tree). No undo or Magic Water, like the Daily Challenge. The first win each week gives a ribbon 🎀 (`ribbons` in the save) and 3 Magic Water; a 🎀 trophy for 3 ribbons. The button sits beside Play with a red "!" until this week is won. A test checks that every week of 2027 is winnable.
- **My Stats** (v1.17, `src/scenes/StatsScene.ts`): 18 numbers from the save (stars, levels, merges, best combo, plants grown, daily wins and streak, ribbons, quests, Zen, harvests, hamsters, family games, trophies, animals, Magic Water, shares), opened with the 📊 button on the Trophies page. The Trophies page scrolls (drag or mouse wheel) when the cards don't fit, with a fixed bar behind the top buttons.
- **World Map** (v1.20, `src/scenes/WorldMapScene.ts`): tap the world name on the menu (🗺️) to see all worlds as cards with stars and a progress bar; tapping an unlocked world calls `setMenuPage()` and opens the menu on that world.

### Added in version 1.5
- **🧱 Editor obstacles:** an optional 25-character map in the share code (`.` empty, `R` rock, `W` weed, `I` frozen sprout), e.g. `BM-3-2-40-8-9613-R...R.I.....W.....I.R...W`. `toLevel()` turns it into `rocks` / `weeds` / `ice`.

### Added in version 1.4
- **🏆 Trophies** (`src/trophies.ts`, `TrophiesScene`): 26 goals computed from your save. `checkTrophies()` runs on the menu and at the end of every game, quest or planting; each new trophy gives +1 💧. Extra counters live in `save.trophyStats` (harvests, quests, bestCombo).

### Added in version 1.3
- **🔁 Transfer progress** (Settings → Transfer): a `BLOOM1.…` code holds all your progress (`src/transfer.ts`). Copy it on one device and paste it on another; loading replaces that device's progress. It works across the website, Android and Windows without accounts.

### Added in version 1.2
- **∞ Zen Garden:** an endless mode with no goal and no move limit; the game ends when the board is full and nothing can merge. Two Apple Trees can be **harvested** (+2000) to make room (`Board.harvest`). Extra seeds become more likely the longer you play. The best score is saved (`save.zenBest`). Undo and 💧 work here.

### Added in version 1.1
- **World 4: Weedy Orchard** (levels 31–40). Weeds 🌿 take up cells and spread to an empty neighbouring cell every few moves (`weedEvery` in `levels.ts`). A merge right next to a weed pulls it out. Undo restores weeds too.

### Added in version 0.15
- **📖 Story with Granny Salma** (the "story" gap from the competitor comparison, kept short and gentle). She introduces each world before levels 1, 11 and 21, and celebrates after levels 10, 20 and 30. Each chapter shows once, and you can replay them with **📖 Story** on the Album screen. It's in English and Arabic.
- 56 tests (adds: every story page has both languages, and every world has a start and an end)

### Added in version 0.14 (ideas from similar games)
The game was compared with Triple Town, Merge Dragons, Merge Magic, Merge Gardens and Merge Mansion; see `marketing/competitor-comparison.md`.
- **Combos** (from the Merge Dragons/Magic merge-5 bonus): 3 merges in a row score double, and every 5 merges in a row earn +1 💧
- **💧 Magic Water** (like Triple Town's crystal wild card): in a level, tap 💧 then tap any plant to grow it one size without using a move. Everyone starts with 2. It's not available in the Daily Challenge or Family Garden.
- **📜 Daily Quests** (like the order boards in Merge Mansion/Gardens): 3 quests a day, the same for everyone, such as "Merge 20 times" or "Plant 3 things in My Garden". Rewards are 💧 drops. There are no energy timers or purchases, on purpose.
- 53 tests

### Added in version 0.13 (accessibility)
- **⚙️ Settings screen** (replaces the Sound/Music buttons on the menu), with switches for:
  - Sound effects
  - Music
  - **Vibration**
  - **Reduce motion:** no falling leaves, swaying, bouncing or screen shake. It also turns on automatically when the device asks for less motion.
  - **Colour-blind markers:** dots under each plant show its size, from 1 dot for a seed to 6 for an apple tree (from the original plan, Week 6)
  - **Bigger text** (1.11): labels, tips and hints grow by up to 20% so they are easier to read; big titles stay the same
- The language switch is also in Settings
- **Reset progress** with a second tap to confirm. It clears levels, stars, album and garden, and keeps your settings.
- 49 tests

### Added in version 0.12
- **🏡 My Garden** (garden decorating from the original plan). Every tulip, sunflower, tree and apple tree you grow in the levels goes into a basket. Pick one and tap the grass to plant it, drag plants to rearrange them, or drag them back to the basket. Your Album animals wander around the garden; tap one to see its name. The layout is saved (up to 60 plants).
- 3 more tests (48 in total)

### Added in version 0.11
- **↶ Undo:** take back a move, 3 times per level (unlimited in Kid Mode). It's not available in the Daily Challenge or Family Garden, to keep them fair.
- **Automated tests** (`npm test`, 45 tests): board rules, rocks, ice, Level Editor codes, Daily seeds, seasons and Ramadan/Eid dates, Arabic/English translation completeness, and a simulated player that must win every level at least 90% of the time. GitHub runs them on every push.

### Added in version 0.10
- **World 3: Frozen Pond.** In levels 21–30, some plants start frozen in ice. They can't be moved or merged until you merge something right next to them (up, down, left or right), which cracks the ice with a sound and flying shards. The later levels mix ice with rocks.
- Move limits were tuned with the simulated player: all 30 levels are winnable
- World 3 level buttons are icy blue

### Added in version 0.9
- **World 2: Rocky Garden.** Levels 11–20 have rocks that block cells, so there's less room to work with. Use ◀ ▶ on the menu to switch worlds.
- Every level was checked with a simulated player (300+ games each): all 20 are winnable, and in World 2 three stars need near-perfect play
- Privacy policy contact email: khilel208@gmail.com

## Publish on Google Play (signed release)
Google Play needs the app signed with **your own key**. Make it once and keep it safe: if you lose it you can't update the app.

**Easiest: run the setup script** from the repo folder in PowerShell. It creates the key and adds the 4 GitHub secrets for you (automatically if the GitHub CLI `gh` is installed, otherwise it tells you what to paste):
```
powershell -ExecutionPolicy Bypass -File scripts\setup-play-signing.ps1
```
Or do it by hand:

1. Create the key (needs Java, which comes with Android Studio). In a terminal:
   ```
   keytool -genkeypair -v -keystore bloom-merge.jks -alias bloom -keyalg RSA -keysize 2048 -validity 10000
   ```
   Choose a password and answer the questions. **Back up `bloom-merge.jks` and the password somewhere safe, and never put them in the repo.**
2. Turn the key into text (PowerShell):
   ```
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("bloom-merge.jks")) | Set-Clipboard
   ```
3. On GitHub open **Settings → Secrets and variables → Actions → New repository secret** and add:
   | Name | Value |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | paste from step 2 |
   | `ANDROID_KEYSTORE_PASSWORD` | your keystore password |
   | `ANDROID_KEY_ALIAS` | `bloom` |
   | `ANDROID_KEY_PASSWORD` | your key password (same as above if you pressed Enter) |
4. The next build adds **bloom-merge-play.aab** (upload this to Google Play) and a signed **bloom-merge-android-release.apk**.

## Make a release
```
git tag v0.7.0
git push origin v0.7.0
```
GitHub builds everything and creates a **Release** page with the Windows installer, the Windows portable .exe and the Android app attached. Update `"version"` in `package.json` first for each new release.

## Build the iPhone app
This needs a **Mac** with **Xcode**. Run `npm install` then `npm run ios`, and press ▶ in Xcode.

## Windows desktop app
```
npm install
npm run desktop          ← opens the game in its own window
npm run desktop:build    ← makes an installer .exe in the "release" folder
```

## Files
- `src/art.ts` – garden drawings and buttons
- `src/audio.ts` – sound effects and music
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/` – phone install
- `src/objects/MergeLogic.ts` – game rules
- `src/levels.ts` – add or edit levels here
- `src/scenes/MenuScene.ts` – main menu
- `src/scenes/GameScene.ts` – the board and gameplay
- `src/save.ts` – saving progress

## Next steps
Week 5: art and sound. Week 7: PWA and web release. Week 8: Capacitor mobile apps. Week 9: Tauri desktop app.
- `src/i18n.ts` – English and Arabic text (add more languages here)
- `src/daily.ts` – Daily Challenge rules and streak
- `src/album.ts` – Garden Album visitors and how to unlock them
- `src/scenes/AlbumScene.ts` – the Album screen
- `src/season.ts` – seasons, Ramadan and Eid dates, colours
- `src/custom.ts`, `src/scenes/EditorScene.ts` – Level Editor and share codes
- `src/garden.ts`, `src/scenes/GardenScene.ts` – My Garden
- `src/settings.ts`, `src/scenes/SettingsScene.ts` – Settings and accessibility
- `src/quests.ts`, `src/scenes/QuestsScene.ts` – Daily Quests and Magic Water
- `src/story.ts` – Granny Salma's story (edit the text here)
