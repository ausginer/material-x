// The witness of #827's property 1. Makes each change alone, runs the two dry-check
// tests, restores the file, and prints the change and the run. It edits the working
// tree, so it refuses to start when one of the files has an uncommitted change.
//
//   node .plan/dry-checks-1/probes/witness.mjs    (from packages/drag)
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const MUTATIONS = [
  {
    name: "MOVE_SITE's text in move() is written differently, with the same behavior",
    file: 'src/sortable/operation.ts',
    find: `  move(): void {
    this.#lift.translate(
      this.#drag.x - this.#drag.originX,
      this.#drag.y - this.#drag.originY,
    );`,
    replace: `  move(): void {
    const left = this.#drag.x - this.#drag.originX;
    const top = this.#drag.y - this.#drag.originY;

    this.#lift.translate(left, top);`,
  },
  {
    name: "the quiet injection's text in requestStep is written differently, with the same behavior",
    file: 'src/kernel/gesture.ts',
    find: `      this.enter(step, this.#session ? this.#session.stepTarget() : null);`,
    replace: `      const target = this.#session ? this.#session.stepTarget() : null;

      this.enter(step, target);`,
  },
  {
    name: "the bundle's alias of @ydinjs/macros/bind.js is removed",
    file: 'bench/compare.ts',
    find: `{ '@ydinjs/box-quad': BOX_QUAD, '@ydinjs/macros/bind.js': BIND }`,
    replace: `{ '@ydinjs/box-quad': BOX_QUAD }`,
  },
];

function runTests() {
  const { status, stdout, stderr } = spawnSync(
    'aube',
    ['exec', 'just', 'test', '--project', 'node', 'tests/compare.node.test.ts'],
    { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } },
  );

  console.log(`${stdout}${stderr}\nexit ${status}\n`);
}

const files = MUTATIONS.map(({ file }) => file);

if (execFileSync('git', ['status', '--porcelain', '--', ...files]).length > 0) {
  throw new Error('commit or discard the changes of the mutated files first');
}

console.log('=== no change');
runTests();

for (const { name, file, find, replace } of MUTATIONS) {
  const text = await readFile(file, 'utf8');

  if (text.split(find).length !== 2) {
    throw new Error(`the text does not occur exactly once in ${file}`);
  }

  await writeFile(
    file,
    text.replace(find, () => replace),
  );

  try {
    console.log(`=== ${name}`);
    console.log(
      execFileSync('git', ['diff', '--', file], { encoding: 'utf8' }),
    );
    runTests();
  } finally {
    await writeFile(file, text);
  }
}
