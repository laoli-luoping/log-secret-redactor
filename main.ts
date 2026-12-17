// Log secret redactor: mask API keys, emails and card numbers in
// the brief's order and leave every other byte unchanged. The three
// replacements run sequentially, exactly as specified, so a match
// created or destroyed by an earlier replacement is treated the
// same way the reference implementation treats it.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const KEYS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAILS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARDS = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function solve(text) {
  const noKeys = text.replace(KEYS, "[KEY]");
  const noEmails = noKeys.replace(EMAILS, "[EMAIL]");
  return noEmails.replace(CARDS, "[CARD]");
}

const args = process.argv.slice(2);
if (args.length >= 2) {
  writeFileSync(args[1], solve(readFileSync(args[0], "utf8")));
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  if (existsSync(inDir)) {
    mkdirSync(outDir, { recursive: true });
    for (const name of readdirSync(inDir).sort()) {
      if (name.endsWith(".in")) {
        writeFileSync(join(outDir, name.slice(0, -3) + ".out"), solve(readFileSync(join(inDir, name), "utf8")));
      }
    }
  } else {
    process.stdout.write(solve(readFileSync(0, "utf8")));
  }
}
