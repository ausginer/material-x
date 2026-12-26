// A stand-in for the function that starts several springs together, made from the text of
// core's spring.ts. It is what the probes read, and not code to copy.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

export const must = (text, from, to) => {
  const parts = text.split(from);
  if (parts.length !== 2)
    throw new Error(parts.length - 1 + ' places for: ' + from);
  return parts.join(to);
};

export const read = (file) => stripTypeScriptTypes(readFileSync(file, 'utf8'));

/** The changes of the class, for its source and for the module that Vite builds from it. */
export function together(text) {
  let s = text;
  // Until the end of the callback, a spring has its new target and motion, and its
  // animation is still the replaced one.
  s = must(
    s,
    'this.#element = element;',
    'this.#element = element;\n    this.pending = false;',
  );
  s = s.replace(
    /const time = this\.#animation\?\.currentTime[^;]*;/,
    'const time = this.pending ? 0 : this.#animation?.currentTime;',
  );
  s = must(
    s,
    'if (!this.#animation)',
    'if (!this.#animation && !this.pending)',
  );
  s = s.replace(
    /#play\(target\s*, motion\s*\)\s*\{/,
    '$&\n    this.#target = target; this.#motion = motion;\n    if (batch) { batch.delete(this); batch.add(this); this.pending = true; return; }\n    this.start();\n  }\n  get animation() { return this.#animation; }\n  start() {\n    const target = this.#target, motion = this.#motion; this.pending = false;\n',
  );
  if (!s.includes('get animation()')) throw new Error('no #play');
  return (
    s +
    '\nlet batch;\nexport function startTogether(callback) {\n  if (batch) { callback(); return; }\n  batch = new Set();\n  try { callback(); } finally { const all = batch; batch = undefined; for (const spring of all) spring.start(); }\n}\n'
  );
}
