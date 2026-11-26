// One Line, One Laugh — make.fun entry
// Reads the single funny line from entry.txt in this repo and writes it
// to /output/entry.txt for the judge. Standard library only (Node 22+).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Read the entry line from the repo. Try the script's directory first,
// then the current working directory, so the program works wherever the
// grader invokes it from.
let line = "";
for (const candidate of [join(here, "entry.txt"), join(process.cwd(), "entry.txt")]) {
  try {
    line = readFileSync(candidate, "utf8");
    break;
  } catch {
    // Try the next candidate.
  }
}
if (!line) {
  throw new Error("entry.txt not found next to main.ts or in the working directory");
}

// Strip only trailing line breaks; the joke itself is one line.
line = line.replace(/\r?\n+$/, "");
if (line.length < 1 || line.length > 140) {
  throw new Error(`entry must be 1-140 characters, got ${line.length}`);
}
if (line.includes("\n")) {
  throw new Error("entry must be a single line");
}

// Output directory: try MAKEFUN_OUTPUT_DIR first (the grader's /bot is
// read-only, so MAKEFUN_BOT_DIR-first would die with EACCES), then
// MAKEFUN_BOT_DIR, then /output. Each candidate is tried in turn so a
// read-only or otherwise unusable directory falls through to the next
// instead of failing the run.
const outCandidates = [
  process.env.MAKEFUN_OUTPUT_DIR,
  process.env.MAKEFUN_BOT_DIR,
  "/output",
].filter((d): d is string => Boolean(d));
let wroteTo = "";
let lastError: unknown = null;
for (const outDir of outCandidates) {
  try {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "entry.txt"), line, "utf8");
    wroteTo = join(outDir, "entry.txt");
    break;
  } catch (err) {
    lastError = err;
  }
}
if (!wroteTo) {
  throw new Error(`could not write entry.txt to any output directory: ${lastError}`);
}
console.log(`Wrote ${line.length}-character entry to ${wroteTo}`);
