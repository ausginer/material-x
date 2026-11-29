// Applies one mutation of next-id.mutations.ts to a copy: apply.ts <mutations> <name-prefix> <from-dir> <to-dir>
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
const [file, prefix, from, to] = process.argv.slice(2);
const { default: data } = await import(file!);
const m = data.mutations.find((x: { name: string }) =>
  x.name.startsWith(prefix! + ' '),
);
cpSync(from!, to!, { recursive: true });
for (const e of m.edits) {
  const p = join(to!, basename(e.file));
  const src = readFileSync(p, 'utf8');
  if (src.split(e.text).length !== 2)
    throw new Error(`${m.name}: text not once`);
  writeFileSync(
    p,
    src.replace(e.text, () => e.replacement),
  );
}
console.log(`applied ${m.name}`);
