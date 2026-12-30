/**
 * Counts what `.scripts/records/next-id.ts` reads on the branches for `repo:RD`
 * and `drag:DRD`, and finds how many arguments one `Math.max` call takes. It
 * reserves nothing.
 *
 *     node .plan/next-id-stack-1/probes/headings.ts
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const git = async (args: readonly string[]): Promise<string> =>
  (
    await promisify(execFile)('git', [...args], {
      cwd: import.meta.dirname,
      maxBuffer: Infinity,
    })
  ).stdout;

const refs = (
  await git([
    'for-each-ref',
    '--format=%(refname)',
    'refs/heads',
    'refs/remotes/origin',
  ])
)
  .split('\n')
  .filter(Boolean);

const paths = {
  RD: ['.plan/00-index.md', '.plan/decisions'],
  DRD: ['00-index.md', 'contract.md', 'decisions'].map(
    (name) => `packages/drag/.plan/${name}`,
  ),
};

for (const [family, documents] of Object.entries(paths)) {
  const output = await git([
    'grep',
    '-h',
    '-E',
    `^#### ${family}-[0-9]+`,
    ...refs,
    '--',
    ...documents.map((path) => `:/${path}`),
  ]);

  console.log(
    `${family}: ${output.split('\n').length - 1} headings on ${refs.length} branches, ${Buffer.byteLength(output)} bytes`,
  );
}

for (let count = 100_000; ; count += 1000) {
  try {
    Math.max(...Array<number>(count).fill(1));
  } catch (error) {
    console.log(`Math.max with ${count} arguments: ${String(error)}`);
    break;
  }
}
