// Monday Ate My Alarm — one funny excuse line, <=160 chars.
// Zero dependencies: Node.js standard library only.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Step 1: The excuse itself. Triple escalation — alarm eaten, keys hidden,
// coffee in a custody battle — then the turn: "running late, not running."
const LINE =
  "Monday ate my alarm, hid my keys in yesterday's jeans, and is negotiating with my coffee for custody of my brain — I'm running late, not running.";

// Step 2: Validate against the gate before writing anything: the sealed
// scorer wants UTF-8 text of 1..160 characters, not only whitespace.
function validate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 160) {
    throw new Error(`excuse line is ${chars} chars, must be 1..160`);
  }
  if (line.trim().length === 0) {
    throw new Error("excuse line must not be only whitespace");
  }
  if (line.includes("\n")) {
    throw new Error("excuse must be exactly one line");
  }
  if (line !== line.trim()) {
    throw new Error("excuse must not have leading/trailing whitespace");
  }
}

// Step 3: Resolve the output directory. The grader mounts a writable dir
// and points MAKEFUN_OUTPUT_DIR at it; locally we fall back to ./output
// next to this file so a plain `node main.ts` still works.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  // Step 4: Create the output directory if needed (recursive, idempotent).
  // Never remove or chmod the directory itself — in the grader it is a
  // mounted volume we do not own.
  mkdirSync(dir, { recursive: true });
  // Step 5: Write entry.txt (overwrite, so repeat runs are idempotent and
  // byte-identical), then make the file world-readable for the scorer.
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE + "\n", "utf8");
  chmodSync(target, 0o644);
  // Step 6: Report what was written so logs show the entry and its length.
  console.log(`wrote ${target} (${[...LINE].length} chars): ${LINE}`);
}

main();
