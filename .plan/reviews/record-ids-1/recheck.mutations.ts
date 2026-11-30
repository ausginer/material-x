/**
 * Mutations of `.scripts/next-id.ts`, for the recheck of #366 at
 * d69faeebc. The rows are `.scripts/next-id.node.test.ts`. A node test reads
 * no engine, so the file runs in one. `r1` to `r3` are the feature proof's
 * mutations that survived at 2be5cc151, with the rows that #366 added for them.
 */
import type { MutationFile } from '@ydinjs/mutator';

const FILE = '.scripts/next-id.ts';
const TESTS = '.scripts/next-id.node.test.ts';

const row = (text: string) => ({ file: TESTS, row: text });

export default {
  runs: [{ dir: '.', tests: [TESTS] }],
  engines: ['chromium'],
  mutations: [
    {
      name: 'r1 ledger-per-worktree the ledger is in the running worktree’s own git dir',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "  gitOrFail(['rev-parse', '--path-format=absolute', '--git-common-dir']),",
          replacement:
            "  gitOrFail(['rev-parse', '--path-format=absolute', '--git-dir']),",
        },
      ],
      expect: {
        fails: [row('should give a run in another worktree the number after')],
      },
    },
    {
      name: 'r2 dead-run-holds the lock outlives a run that dies holding it',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "    ['--exclusive', path, 'sh', '-c', 'echo held && exec cat'],\n    { stdio: ['pipe', 'pipe', 'inherit'] },",
          replacement:
            "    ['--exclusive', path, 'sh', '-c', 'echo held && exec sleep 3600'],\n    { stdio: ['pipe', 'pipe', 'inherit'], detached: true },",
        },
        {
          file: FILE,
          text: '      holder.stdin.end();',
          replacement: "      process.kill(-holder.pid!, 'SIGTERM');",
        },
      ],
      expect: {
        fails: [row('should not keep the next run waiting after a run dies')],
      },
    },
    {
      name: 'r3 no-retry a fetch that fails once reserves nothing',
      group: 'doubted',
      edits: [
        {
          file: FILE,
          text: '  await delay(500);\n  const { code, stderr } = await git(args);',
          replacement: "  const { code, stderr } = { code: 1, stderr: '' };",
        },
      ],
      expect: {
        fails: [row('should reserve a number when the fetch fails once')],
      },
    },
  ],
} satisfies MutationFile;
