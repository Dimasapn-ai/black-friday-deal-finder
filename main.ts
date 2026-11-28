// DealBoard hand-in program (Node 22.18+, standard library only).
//
// The site itself is the app/ folder beside this file: plain static files (HTML, CSS and ES
// modules) that any static server can host and that a browser opens at app/index.html. Its deals
// are data inside app/, so the site loads nothing over the network; the only outbound links are
// the store links a shopper chooses to tap.
//
// This program hands the site in. It copies app/ and screenshots/ into the output directory
// (/output inside the grader; MAKEFUN_OUTPUT_DIR names it everywhere else) and writes
// dossier.json there with buildDossier from the vendored make.fun library — the exact bytes the
// scorer recomputes and compares. The caps passed to buildDossier are the scorer's own: at most
// 4 screenshots of 256 KiB each, at most 993 entries and 16 MiB in app/, and a 160 KiB text cap
// for the dossier's source section.
//
// Run it with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(repoDir, "screenshots");
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`DealBoard handed in to ${outputDir} (dossier ${dossier.length} bytes)`);
