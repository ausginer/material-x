// Prints a JSON file's shape: every key path with its value's type, once,
// and the paths whose string values look like an email address, a person
// field or a Google account id. Prints counts and key paths, never a value.
// Run: node .plan/spec-copy-1/probes/json-shape.mjs <file.json>
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const shape = new Map();
const hits = new Map();
const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const person =
  /author|email|user|owner|editor|creator|gaia|account|person|name/i;
const walk = (v, path) => {
  const t = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
  const key = path.replace(/\[\d+\]/g, '[]');
  shape.set(key, (shape.get(key) ?? new Set()).add(t));
  if (typeof v === 'string' && email.test(v))
    hits.set(`email in ${key}`, (hits.get(`email in ${key}`) ?? 0) + 1);
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) {
      if (person.test(k))
        hits.set(`key ${key}.${k}`, (hits.get(`key ${key}.${k}`) ?? 0) + 1);
      walk(x, `${path}.${k}`);
    }
};
walk(data, '$');
const mode = process.argv[3] ?? 'all';
if (mode !== 'hits')
  for (const [k, t] of shape) console.log(k, [...t].join('|'));
console.log('--- person-like keys and email-like values (counts)');
for (const [k, c] of hits) console.log(c, k);
