// Gobble Breakout — the hand-in program (Node 22, standard library only).
// It gathers the game and its screenshots from beside this file into the
// output directory and writes the dossier the judge reads, using the kit's
// vendored library. Run it as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used instead.
// The run refuses to write a dossier unless the game and all four
// screenshots are present, so a broken hand-in fails loudly here instead
// of reaching the judge with a missing picture.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const EXPECTED_SHOTS = ['1-play.jpg', '2-title.jpg', '3-kitchen.jpg', '4-end.jpg'];

const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error(`game/index.html not found beside main.ts (${gameDir})`);
}
const shotDir = join(here, 'screenshots');
for (const shot of EXPECTED_SHOTS) {
  if (!existsSync(join(shotDir, shot))) {
    throw new Error(`missing screenshot: screenshots/${shot} — retake it before handing in`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// A short audit line, so the run's result is visible without opening files.
const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
const shotBytes = EXPECTED_SHOTS.reduce(
  (sum, shot) => sum + statSync(join(out, 'screenshots', shot)).size,
  0,
);
console.log(
  `gobble-breakout: ${gameFiles} game entries, ${EXPECTED_SHOTS.length} screenshots ` +
    `(${shotBytes} bytes), dossier ${dossier.length} bytes -> ${out}`,
);
