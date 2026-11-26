// BudgetScope — hand-in program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, no build
// step, nothing loaded over the network. This program copies app/ and
// screenshots/ into the output directory and writes dossier.json there,
// using the make.fun library vendored at vendor/makefun-frontend.ts.
// Leave that vendored file untouched: the scorer rebuilds the dossier
// with its own copy and requires a byte-for-byte match.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly instead of handing in an empty site if the app folder is missing.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html not found beside main.ts; nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps from the scorer: at most 4 screenshots, each at most 256 KiB;
// app/ at most 993 files and directories and 16 MiB in all; the dossier
// text at most 160 KiB. buildDossier refuses anything past those limits.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
