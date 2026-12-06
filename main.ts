// Lanternwick entrypoint: stages the game and its screenshots into the
// output directory, then writes the scorer dossier for that directory.
//
// Run with Node 22, no build step: `node main.ts`
// The output directory comes from MAKEFUN_OUTPUT_DIR, or /output by default.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';

// The scorer's caps, from the kit's gate: the text budget, at most four
// screenshots of at most 256 KiB each, and the game tree limits.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  mkdirSync(outDir, { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });

  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });

  const shotsDir = join(here, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  }

  const dossier = buildDossier(outDir, CAPS);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`Wrote dossier to ${dossierPath}`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    // Name this entrypoint and, when the dossier names the cap that
    // refused, say which cap it was, so the failure is actionable.
    const limit = err.limit === null ? '' : ` [${err.limit}]`;
    console.error(`main.ts: dossier refused${limit}: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
