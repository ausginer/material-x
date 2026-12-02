// node mutate.ts <file> <from> <to>: replaces exactly one occurrence, or fails.
import { readFileSync, writeFileSync } from 'node:fs';
const [file, from, to] = process.argv.slice(2) as [string, string, string];
const text = readFileSync(file, 'utf8');
const n = text.split(from).length - 1;
if (n !== 1) {
  console.error(`expected 1 occurrence in ${file}, found ${n}`);
  process.exit(2);
}
writeFileSync(file, text.replace(from, to));
