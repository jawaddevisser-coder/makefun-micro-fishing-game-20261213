# Lantern Tide

![competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jawaddevisser-coder/makefun-micro-fishing-game-20261213/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jawaddevisser-coder/makefun-micro-fishing-game-20261213/reward.svg)

Entry for the make.fun bounty [best-fishing-game-20261213-1200](https://make.fun/c/best-fishing-game-20261213-1200).

A dusk fishing game in one canvas: a lantern-lit pier, layered teal water,
and twelve original species from Ember Minnow to the Lantern Leviathan.

## How to play

- **Hold** Space / mouse / touch to charge the cast, **release** to throw.
  Farther casts reach midwater and deep zones where rarer fish live.
- Wait for the bobber to plunge and the **!** to appear, then press instantly
  to hook. Too soon spooks the fish; too late loses it.
- **Hold to reel while the fish rests, release while it runs.** Tension in
  the safe band lands the fish; tension at the red end snaps the line.
- Three spots (Lantern Pier, Reed Mouth, Moon Lake) with different species
  tables and moods; the day clock runs dawn → midday → dusk → night and
  changes bite rates. Dusk bites hardest.
- Every catch is counted and sold into the day ledger. Spend coin in the
  tackle shop (**S**) on rod (cast distance), line (safe tension) and bait
  (rarity and bite speed), three tiers each.
- **◀ ▶ / A D** change spot, **H** help, **P** pause, **M** mute.
  Progress (coins, gear, day, best fish) saves in localStorage.

## Run it

Static files, no build step, no network requests, no libraries:

```sh
node serve.ts        # then open http://localhost:8080
```

`game/index.html` is the page; its ES modules live in `game/src/`, one job
per file (config, fish catalog, state, cast-and-reel, shop-and-ledger,
scene/fish/UI rendering, input, audio synth, screenshot staging).
`main.ts` hands the entry in: it copies `game/` and `screenshots/` to the
output folder and writes `dossier.json` with the vendored make.fun library.
