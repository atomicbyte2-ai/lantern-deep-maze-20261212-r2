// LANTERN DEEP hand-in (Node 22, standard library only): copies game/ and
// screenshots/ from beside this file to the output directory and writes
// dossier.json there with the vendored make.fun library. Paths resolve from
// this script's own directory (import.meta.url), never the working directory,
// and nothing is ever written next to this file.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function countEntries(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += 1;
    if (entry.isDirectory()) n += countEntries(join(dir, entry.name));
  }
  return n;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
const dossierBytes = statSync(join(out, 'dossier.json')).size;
const DOSSIER_LIMIT = Math.floor(1.5 * 1024 * 1024);
if (dossierBytes > DOSSIER_LIMIT) {
  console.error(`LANTERN DEEP: dossier.json is ${dossierBytes} bytes, over the ${DOSSIER_LIMIT}-byte limit - shrink screenshots or source`);
  process.exitCode = 1;
} else {
  console.log(
    `LANTERN DEEP: game/ ${countEntries(join(out, 'game'))} entries, ` +
    `dossier.json ${dossierBytes}/${DOSSIER_LIMIT} bytes -> ${out}`,
  );
}
