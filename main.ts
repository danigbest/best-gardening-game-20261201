// Sprout & Seasons — the entry program. It hands the game in: copies game/
// and screenshots/ from beside itself to the output directory and writes
// output dossier.json with buildDossier from ./vendor/makefun-game.ts.
// Two runs write byte-identical output. Node 22, standard library only.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function main(): void {
  // Start from a clean output directory so stale files never leak in.
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) {
    console.error('main.ts: no game/ directory beside main.ts');
    process.exit(1);
  }
  if (!existsSync(shotsSrc)) {
    console.error('main.ts: no screenshots/ directory beside main.ts');
    process.exit(1);
  }
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('main.ts: dossier refused:');
    for (const line of message.split('\n')) console.error(`  ${line}`);
    process.exit(1);
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
}

main();
