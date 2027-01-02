// Writes one copy of the fixture's build for each mutation: node .plan/reviews/tabs-scroll-2/probes/mutants.mjs
// <packages/site/tests/fixture/dist> <output directory>. Each mutation edits the built script of the page `scroll/`,
// in the text that the sources of `keepPrerenderedBar`, `readPrerenderedBar` and `useTabCore` become. The rows then read
// a copy with rows.config.mjs.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , builds, output] = process.argv;
const MUTATIONS = {
  M0: ['the unit as it is'],
  M1: ['no item reads the bar', 'return fe(e),j(', 'return j('],
  M2: ['the container reads only its own bar', 'R.get(e)??', ''],
  M3: [
    'the bar that waits is not put back',
    'i!==0&&n.scrollLeft',
    '!n&&n.scrollLeft',
  ],
  M4: ['a bar that has not moved is written to', '&&n.scrollLeft!==i', ''],
  M5: ['the position outlives its task', 'R.delete(r),', ''],
  M6: [
    'another slot is not followed',
    'for(;t?.assignedSlot;)t=t.assignedSlot;',
    '',
  ],
  R1: ['each item reads the bar', '||R.has(r)', ''],
  R2: ['a container that has upgraded is read too', ':not(:defined)`)', '`)'],
};

for (const [key, [name, from, to]] of Object.entries(MUTATIONS)) {
  const root = join(output, key);
  cpSync(join(builds, 'pass'), join(root, 'pass'), { recursive: true });
  cpSync(join(builds, 'pass-astro'), join(root, 'pass-astro'), {
    recursive: true,
  });

  if (from) {
    const assets = join(root, 'pass/_astro');
    const script = join(
      assets,
      readdirSync(assets).find((file) => file.startsWith('scroll.astro')),
    );
    const source = readFileSync(script, 'utf8');

    if (source.split(from).length !== 2)
      throw new Error('not one place: ' + name);

    writeFileSync(
      script,
      source.replace(from, () => to),
    );
  }
}
