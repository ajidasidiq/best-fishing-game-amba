# Last Light at Kestrel Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ajidasidiq/best-fishing-game-amba/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ajidasidiq/best-fishing-game-amba/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete little fishing game in plain canvas JavaScript — no build step,
no network, no assets. Every fish, ripple and gull is drawn in code; every
sound is synthesised with WebAudio.

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## How it fishes

- **Hold SPACE or the mouse** to charge a cast, release to throw. Aim with
  the mouse or ↑/↓. Rods and lures change how far and how the cast flies.
- **Read the bobber.** Small dips are nibbles — lies. Strike only when it
  plunges under with a splash. Too early spooks the fish; too late and the
  bait is gone.
- **Fight with tension, not mashing.** Hold to reel, but the fish gathers
  itself before a surge: ease off while it runs or the line snaps, and
  never let it go slack or the hook slips (or snags in the marsh weeds).
- **Spots and hours matter.** Four waters (Kestrel Pier, Reedmarsh Bend,
  Lantern Rocks, Deepwater Buoy), five lights of day, ten species that keep
  their own hours and depths. Lures sink, float or glow — the night shift
  only sees the Glow Grub.
- **The day has a ledger.** Every catch is counted, weighed, starred and
  priced. Sell the bucket, meet the 350-coin quota, and spend the take on
  rods, lines, lures and new water. The log book (B) tracks all ten species.

Keys: SPACE cast/strike/reel · L ledger & shop · M spots & gear ·
B log book · T wait for the next light · Esc close panel.

## Layout

`game/src/` is split by job: `config.js` (species, spots, gear, palettes),
`state.js`, `fishing.js` (cast/bite/fight mechanics), `scene.js` (the lake
painting), `fish-art.js` (parametric species art), `cast-view.js`,
`ui.js` (HUD and panels), `input.js`, `audio.js`, `shots.js` (deterministic
screenshot poses), `main.js` (glue). `main.ts` hands the game in with the
vendored make.fun dossier library.

MIT licensed.
