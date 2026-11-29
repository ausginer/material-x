/**
 * The reviewer's mutations r1 to r3 of `.scripts/next-id.ts`, from the feature
 * proof of #366 at 276f62dc0, with their edits unchanged. Each one is predicted
 * to fail the row that the remediation adds for it.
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
        fails: [row('should give a run in another worktree')],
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
        fails: [row('should not keep the next run waiting')],
      },
    },
    {
      name: 'r3 no-retry a fetch that fails once reserves nothing',
      group: 'mechanism',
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
