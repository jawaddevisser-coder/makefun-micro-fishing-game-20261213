# Local grader-style check — Lantern Tide

Run 13 Dec 2026 (WIB) by the builder before hand-off.

## Method

- Copied the entry to a read-only tree (dirs 0555, files 0444, no `.git`).
- Ran `node main.ts` as user `nobody` with `cwd=/` and
  `MAKEFUN_OUTPUT_DIR` pointing at two separate writable folders.
- Compared both output trees recursively and hashed `dossier.json`.
- Served `game/` locally and rendered `?shot=1..4` in headless Chromium at
  1280×720; converted PNG → JPEG (quality 86) with PIL.
- `node --check` on every `game/src/*.js`; headless page load with no
  console errors.

## Results

- Run 1 exit 0, run 2 exit 0.
- `dossier.json` sha256 (both runs, identical):
  `31784e921d28488314eb489af3fa7c700aaa695722848c6e20be099e7c291737`
- Output trees byte-identical (`diff -r` clean): `dossier.json`, `game/`
  (index.html + 12 modules), `screenshots/` (4 JPEGs). Nothing else written;
  the output folder itself is never deleted by `main.ts`.
- Modes in output: files 0644, folders 0755 (chmod is best-effort so a
  grader-owned output root cannot fail the run — first attempt without this
  guard exited 1 on `chmod` EPERM while still writing an identical dossier;
  fixed and re-verified).
- Screenshots (all 1280×720, each ≤ 256 KiB):
  `1-cover.jpg` 100,577 B · `2-fight.jpg` 121,220 B ·
  `3-catch.jpg` 114,685 B · `4-ledger.jpg` 133,718 B.
  Visually inspected: cover shows bite "!", line, fish at the bobber and
  coin/catch/day-value counters; fight shows fish on the line with tension
  + stamina meters; catch shows Legendary card with risen counters; ledger
  shows shop tiers beside today's ledger and day value.
- Game source total ≈ 53 KB (`game/`), well under the 160 KiB dossier text
  cap; no network references, all imports relative inside `game/`.
- Freshness root commit holds only `.makefun/freshness.json`, drand
  quicknet round 34786785, 287 bytes (286 bytes of JSON + trailing newline,
  the canonical init size).
