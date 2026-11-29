/**
 * Mutations of `.scripts/next-id.ts`, for the feature proof of #366 at
 * 2be5cc151. The rows are `.scripts/next-id.node.test.ts`. A node test reads
 * no engine, so the file runs in one. `i1` to `i7` repeat the implementer's
 * `probes/mutate.py` with its edits; `r1` to `r6` are the reviewer's.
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
      name: 'i1 no-lock the ledger is read and appended without the lock',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: 'const release = await lock(`${ledgerPath}.lock`);',
          replacement: 'const release = async (): Promise<void> => {};',
        },
      ],
      expect: { fails: [row('should give ten runs started at once')] },
    },
    {
      name: 'i2 no-ledger the ledger is not read',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "  ledger = await readFile(ledgerPath, 'utf8');",
          replacement: "  ledger = '';",
        },
      ],
      expect: {
        fails: [
          row('should read a number that is only in the ledger'),
          row('should not hand out a reserved number again'),
          row('should give ten runs started at once'),
        ],
      },
    },
    {
      name: 'i3 no-fetch origin is not fetched',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "  const args = ['fetch', '--quiet', '--no-write-fetch-head', 'origin'];\n",
          replacement:
            "  return;\n  const args = ['fetch', '--quiet', '--no-write-fetch-head', 'origin'];\n",
        },
      ],
      expect: {
        fails: [
          row('should read a number that is only on origin'),
          row('should reserve nothing when the fetch fails twice'),
        ],
      },
    },
    {
      name: 'i4 no-refs no ref is read',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: '  if (refs.length === 0) {\n    return [];\n  }',
          replacement: '  if (refs.length >= 0) {\n    return [];\n  }',
        },
      ],
      expect: {
        fails: [
          row('should read a number that is only on origin'),
          row('should read a number that is only on a local branch'),
          row('should read a number in an index on a branch from before'),
        ],
      },
    },
    {
      name: "i5 no-worktrees no worktree's files are read",
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: '      return (await documents(path)).flatMap',
          replacement: '      return [].flatMap',
        },
      ],
      expect: {
        fails: [row("only in another worktree's untracked file")],
      },
    },
    {
      name: 'i6 missing-throws a missing worktree stops the run',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {\n          process.stderr.write(",
          replacement:
            "        if ((error as NodeJS.ErrnoException).code === 'NOPE') {\n          process.stderr.write(",
        },
      ],
      expect: { fails: [row('should skip and name a worktree')] },
    },
    {
      name: 'i7 rf-handed-out the frozen RF family is handed out',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: 'if (!scope?.minted?.includes(family!)) {',
          replacement:
            "if (!scope?.minted?.includes(family!) && family !== 'RF') {",
        },
      ],
      expect: {
        fails: [row('should refuse a frozen family of the repository')],
      },
    },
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
        survives:
          'every row runs the script in the main worktree, whose git dir is the common dir; no row runs it from a second worktree',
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
        survives:
          'every row ends its runs normally, which release the lock; no row ends a run while it holds the lock',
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
        survives:
          'the implementer records no row for a fetch that fails once and then succeeds',
      },
    },
    {
      name: 'r4 ledger-before-lock the ledger is read before the lock is taken',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "const release = await lock(`${ledgerPath}.lock`);\n\nlet ledger = '';\n\ntry {\n  ledger = await readFile(ledgerPath, 'utf8');\n} catch (error) {\n  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {\n    throw error;\n  }\n}\n",
          replacement:
            "let ledger = '';\n\ntry {\n  ledger = await readFile(ledgerPath, 'utf8');\n} catch (error) {\n  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {\n    throw error;\n  }\n}\n\nconst release = await lock(`${ledgerPath}.lock`);\n",
        },
      ],
      expect: { fails: [row('should give ten runs started at once')] },
    },
    {
      name: "r5 no-origin-refs origin's branches are not read",
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "      'refs/heads',\n      'refs/remotes/origin',\n",
          replacement: "      'refs/heads',\n",
        },
      ],
      expect: { fails: [row('should read a number that is only on origin')] },
    },
    {
      name: 'r6 no-index the index is not read on refs',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: 'const pathspecs = scope!.currentState.map((entry) =>',
          replacement:
            "const pathspecs = scope!.currentState.filter((entry) => entry !== '.plan/00-index.md').map((entry) =>",
        },
      ],
      expect: {
        fails: [
          row('should read a number in an index on a branch from before'),
        ],
      },
    },
  ],
} satisfies MutationFile;
