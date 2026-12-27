# 🌻 Bloom Merge · حديقة الدمج

**Play now:** https://engkhkh.github.io/bloom-merge/ · **Download:** [Releases](https://github.com/engkhkh/bloom-merge/releases) (Windows, Android) · [Changelog](CHANGELOG.md)

A calm merge-and-grow garden puzzle for the whole family. Drag two matching plants together to grow them:

🌰 Seed → 🌱 Sprout → 🌷 Tulip → 🌻 Sunflower → 🌳 Tree → 🍎 Apple Tree

One codebase runs on the **web**, **Android**, **iPhone** and **Windows/Mac**.

## Features
- 100 levels in ten worlds: Sunny Meadow, Rocky Garden (rocks block cells), Frozen Pond (frozen plants thaw when you merge next to them), Weedy Orchard (spreading weeds you pull out by merging next to them), Busy Burrow (hopping hamsters you box in for a sprout) Windy Hills (gusts slide every plant one way, and matching plants that bump together merge) Golden Terrace (when the sun shines, plants on golden patches grow a stage) Moonlit Garden (plants on dark squares stay hidden until a merge next to them lights the square) Mushroom Woods (fairy rings come in pairs: a merge on one grows the plant on its twin) and River Valley (plants in the river drift downstream after every move, and twins that bump together merge)
- 🏆 26 trophies, each with a 💧 reward
- ∞ Zen Garden: endless mode with a best score (harvest Apple Trees to make room)
- 📅 Daily Challenge: the same puzzle for everyone each day, with best score and 🔥 streak
- 📜 Daily Quests that reward 💧 Magic Water (grow any plant one size), and merge combos
- 👪 Family Garden: 2–4 players take turns on one device
- 📖 Garden Album: 23 animal visitors to collect
- 🏡 My Garden: decorate your own garden with the plants you grew, while your animals wander around
- 🌸 ☀️ 🍂 ❄️ 🌙 🎉 Seasonal gardens: spring, summer, autumn, winter, Ramadan and Eid, chosen by date
- ✏️ Level Editor: make your own puzzle and share it with a short code
- 🧸 Kid Mode: no move limit, no pressure
- English and Arabic (right-to-left)
- ♿ Accessibility: colour-blind markers, reduce motion, vibration and sound switches
- Works offline, no ads, no tracking, no personal data ([privacy policy](game/public/privacy.html))

## Project layout
| Folder | What's inside |
|---|---|
| `game/` | The game (Phaser 3 + TypeScript + Vite), plus the Android (`android/`), iOS (`ios/`) and desktop (`electron/`) apps |
| `marketing/` | Store listing text (English + Arabic), screenshots, feature graphic |
| `PLAN.md` | The original game plan |
| `.github/workflows/build.yml` | Automatic builds |

## Run it
```
cd game
npm install
npm run dev          # web, at http://localhost:5173
npm test             # automated tests (rules + every level winnable)
npm run desktop      # desktop window
npm run android      # opens Android Studio
```
More detail is in [game/README.md](game/README.md).

## Automatic builds
Every push to `main` runs GitHub Actions, which:
- publishes the web game to **GitHub Pages**
- builds the **Windows** installer and portable `.exe`
- builds an **Android** `.apk`

Download the Windows and Android files from the workflow run's **Artifacts**. Push a tag such as `v1.0.0` to create a **Release** with the files attached.

To turn on the website the first time: **Settings → Pages → Source: GitHub Actions**.
