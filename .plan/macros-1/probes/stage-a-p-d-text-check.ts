// P-d: does a module with no decorator cost nothing more than a text check?
// Runs the plugin's text check, `mayHaveDecorator`, over every `.ts` and
// `.tsx` source of the repository's packages, and parses each one to compare:
//
// - a module the check passes over must hold no decorator (a miss would leave
//   a macro unexpanded);
// - a module the check lets through is parsed; it counts as a false alarm when
//   it holds no decorator;
// - the time of the check against the time of a parse, over all modules.
//
// Run from the repository root:
//   node .plan/macros-1/probes/stage-a-p-d-text-check.ts
import { glob, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseSync } from 'oxc-parser';
import { mayHaveDecorator } from '../../../packages/macros/src/expand.ts';

const ROOT = join(import.meta.dirname, '../../..');

function hasDecorator(program: unknown): boolean {
  const stack: unknown[] = [program];
  while (stack.length > 0) {
    const current = stack.pop();
    if (Array.isArray(current)) {
      stack.push(...current);
    } else if (current && typeof current === 'object') {
      if ((current as { type?: unknown }).type === 'Decorator') {
        return true;
      }
      stack.push(...Object.values(current));
    }
  }

  return false;
}

const sources: Array<Readonly<{ file: string; code: string }>> = [];
for await (const file of glob('packages/*/src/**/*.{ts,tsx}', { cwd: ROOT })) {
  sources.push({ file, code: await readFile(join(ROOT, file), 'utf8') });
}

let passed = 0;
let decorated = 0;
let misses = 0;
let falseAlarms = 0;
const alarms: string[] = [];
for (const { file, code } of sources) {
  const check = mayHaveDecorator(code);
  const actual = hasDecorator(parseSync(file, code).program);
  if (check) {
    passed += 1;
  }
  if (actual) {
    decorated += 1;
  }
  if (actual && !check) {
    misses += 1;
    console.log(`miss: ${file}`);
  }
  if (check && !actual) {
    falseAlarms += 1;
    alarms.push(file);
  }
}

const ROUNDS = 20;
let started = performance.now();
for (let round = 0; round < ROUNDS; round += 1) {
  for (const { code } of sources) {
    mayHaveDecorator(code);
  }
}
const checkMs = (performance.now() - started) / ROUNDS;
started = performance.now();
for (let round = 0; round < ROUNDS; round += 1) {
  for (const { file, code } of sources) {
    parseSync(file, code);
  }
}
const parseMs = (performance.now() - started) / ROUNDS;

console.log(`modules: ${sources.length}`);
console.log(`with a decorator (parsed): ${decorated}`);
console.log(`let through by the text check: ${passed}`);
console.log(`misses (a decorator the check passes over): ${misses}`);
console.log(`false alarms (let through, no decorator): ${falseAlarms}`);
for (const file of alarms) {
  console.log(`  ${file}`);
}
console.log(
  `all modules, mean of ${ROUNDS} rounds: text check ${checkMs.toFixed(2)} ms, parse ${parseMs.toFixed(2)} ms`,
);
