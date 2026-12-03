// Adulthood, Reviewed in One Sentence — entry for make.fun.
// The entry is one single-sentence product review of being an adult:
// a buyer who got no instructions, no refund, and bills that keep renewing
// themselves like a subscription nobody ordered. Store-review voice
// ("Would not recommend"), one specific adult truth (the bills), one breath,
// and the punchline lands on the last words.
//
// This program validates the line against the sealed gate (1..160 UTF-8
// characters, not only whitespace) plus the brief's own rules (at most 25
// words; one sentence, one line, no links), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then reads it
// back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "Would not recommend: adulthood ships with no instructions, no refund, and bills that renew themselves monthly like a subscription I never ordered.";

// The sealed gate from the competition kit: 1 to 160 characters.
const MAX_CHARS = 160;
const MAX_WORDS = 25;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words.length}`);
  }
  if (/https?:\/\/|www\./i.test(text)) {
    throw new Error("entry must not contain a link");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  const words = ENTRY.split(/\s+/).length;
  console.log(
    `wrote ${[...ENTRY].length} characters, ${words} words to ${outPath}`,
  );
}

main();
