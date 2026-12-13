// Lantern Tide hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output folder
// ($MAKEFUN_OUTPUT_DIR outside the grader, /output inside it) and writes
// dossier.json there with the vendored make.fun library. The output folder
// itself is never deleted; files land with plain 0644 / 0755 modes so two
// runs over the same repository produce byte-identical results.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text, screenshot count/size,
// and the game tree limits that share the platform output budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function tryChmod(path: string, mode: number): void {
  try { chmodSync(path, mode); } catch { /* output root may belong to the grader */ }
}

function normaliseModes(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { tryChmod(path, 0o755); normaliseModes(path); }
    else if (entry.isFile()) tryChmod(path, 0o644);
  }
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoDir, 'game'), join(outDir, 'game'));
if (existsSync(join(repoDir, 'screenshots'))) {
  copyTree(join(repoDir, 'screenshots'), join(outDir, 'screenshots'));
} else {
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (statSync(outDir).isDirectory()) normaliseModes(outDir);
