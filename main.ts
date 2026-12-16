// Pasar Malam v2 — hand-in program (Node 22, standard library only).
// v2: playable Scene 3 cover, filled foreground, narrative differences
// (cat paw, skewer count, empty ferris cabin, cut kite tail), ledger stamp.
// Copies the static game and its screenshots to the output directory and
// writes the dossier the judge reads, using the kit library unchanged.
// Deterministic: no clock, no randomness, no network.
// Locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('Pasar Malam v2 handed in: game, screenshots and dossier written.');
