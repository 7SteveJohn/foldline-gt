import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const gameSource = join(root, 'game');
const screenshotSource = join(root, 'screenshots');
const gameTarget = join(output, 'game');
const screenshotTarget = join(output, 'screenshots');

// The output mount belongs to the runner. Create its children and refresh their contents without
// removing the mount itself.
mkdirSync(output, { recursive: true });
cpSync(gameSource, gameTarget, { recursive: true, force: true });
mkdirSync(screenshotTarget, { recursive: true });
if (existsSync(screenshotSource)) cpSync(screenshotSource, screenshotTarget, { recursive: true, force: true });

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(output, 'dossier.json'), buildDossier(output, dossierCaps));
