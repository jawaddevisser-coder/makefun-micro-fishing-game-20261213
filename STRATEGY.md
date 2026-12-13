# Strategy — best-fishing-game-20261213-1200

## Competitor gate

At build time the competition had **0 entries** and runs **blind rounds**:
no interim leader is visible, so there is no field to out-race directly.
The entry is therefore built against the five published judge criteria,
with screenshots treated as the primary evidence (the judge sees a contact
sheet plus a short source outline).

## Design decisions per criterion

1. **Complete fishing game in screenshots** — the four staged shots show, in
   order: water + line + bobber plunge with "!" + fish rising + HUD counters
   (coins, caught today, day value); a named fish on the line with tension
   and stamina meters; a landed Legendary with catch card and risen
   counters; the tackle shop beside today's ledger with the day's value.
2. **Fun and depth** — 3 spots with distinct species tables and palettes,
   a day clock (dawn/midday/dusk/night) that changes bite rates, cast
   distance choosing shallow/mid/deep zones, 12 species across 5 rarity
   bands, and rod/line/bait upgrades (3 tiers each) that change the cast,
   the safe tension, and rarity odds. The fight must be read: fish run or
   rest (with per-species fight styles), reeling into a run spikes tension.
3. **Feel and polish** — nibble ripple before the bite, bobber plunge with a
   pulsing "!", rod bend tied to power/tension, line colour warning near
   snap, splash particles and catch card on landing, WebAudio synth for
   cast/plop/bite/reel/splash/coin, screen shake on snap and landing.
4. **Look and originality** — one palette (dusk teal/amber, lantern glow),
   original name/species/art/sounds, layered hills, parallax wave strokes,
   sun-glitter path, shadow fish, depth-zone markers; HUD stays in panels
   at the edges, out of the water.
5. **Structure** — `game/src/` split one job per file with descriptive
   names: config, fish-catalog, game-state, cast-and-reel, shop-and-ledger,
   render-scene, render-fish, render-ui, input, audio, shots, main.
   No libraries, no network, ~55 KB of source.

## Risks

- Blind field: a strong house/entrant game with richer art could outscore
  on criterion 4; mitigated by making every screenshot dense with readable
  game state rather than empty scenery.
- Screenshot staging (`?shot=1..4`) is deterministic and uses the game's own
  renderer and state, so shots are real renders of the shipped code.
