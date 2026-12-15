# Pasar Malam — The Night Market Ledger

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qolbyadha14/pasar-malam-ledger/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qolbyadha14/pasar-malam-ledger/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for [make.fun](https://make.fun/c/best-spot-the-difference-game-20261215-0400) —
"Make the best spot the difference game".

Two pictures of the same Indonesian night market hang side by side: the
sate stall smoking under its sign, kopi under a striped umbrella, balloons
and a kite at the toy stall, a clock tower, a ferris wheel, a cat asleep
on its crate. But the right-hand picture has been tampered with — a lantern
gone, the clock jumped, the cat moved crates — and the night-market ledger
must be balanced before closing.

Three scenes raise the hunt: **Gerbang Senja** hides 5 differences,
**Lapak Tengah** 7, and **Bianglala & Jam** 9. Click either picture; a
find rings both panels with a check badge and climbs a gamelan chime with
your streak (×2, ×3). Wrong clicks dock 25 and shake the frame. You get
three hints for the whole night (−50 each, a pulsing lantern-keeper ring),
a clock counting down per scene, and a time bonus folded into the final
ledger card with your accuracy and best streak.

Every difference is data: one render function draws both panels and each
flag changes exactly one element — a shape as well as a colour, a count, a
letter, a clock hand — so the pictures can never drift apart by accident,
and no difference is a pixel-hunt.

## Play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step, no dependencies — every sound
is synthesised WebAudio and every lantern is drawn in canvas paths.

- **Click** a difference in either picture
- **H** hint · **R** restart scene · **M** mute · **1–3** choose scene
- **Enter** start / next scene / play again

## Layout

- `game/src/config.js` — scenes and the difference tables (single source of truth)
- `game/src/world.js` — pure game state: hit-tests, score, streaks, hints
- `game/src/render.js` — all canvas art: market, stalls, cat, HUD, ledger
- `game/src/audio.js` — synthesised gamelan chimes and thuds
- `game/src/shots.js` — staged screenshot states (`?shot=cover|hint|complete|ledger`)
- `game/src/main.js` — input and the frame loop
- `main.ts` — hands the game in: copies `game/` + `screenshots/`, writes the dossier
- `serve.ts` — tiny local static server for play-testing and screenshots
