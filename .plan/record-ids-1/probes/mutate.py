"""Witnesses of next-id.node.test.ts: each mutation edits .scripts/next-id.ts once,
runs the test file in the repo project, and restores the file.

python3 .plan/record-ids-1/probes/mutate.py [name ...]"""
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[3]
SCRIPT = ROOT / '.scripts/next-id.ts'
TEST = '.scripts/next-id.node.test.ts'
ANSI = re.compile(r'\x1b\[[0-9;]*m')

MUTATIONS = {
    # ID-3: the ledger is read and appended without the lock.
    'no-lock': (
        "const release = await lock(`${ledgerPath}.lock`);",
        'const release = async (): Promise<void> => {};',
    ),
    # ID-2 (3): the ledger isn't read.
    'no-ledger': (
        "  ledger = await readFile(ledgerPath, 'utf8');",
        "  ledger = '';",
    ),
    # ID-2 (1): no fetch, so a number only on origin isn't in refs/remotes.
    'no-fetch': (
        "  const args = ['fetch', '--quiet', '--no-write-fetch-head', 'origin'];\n",
        "  return;\n  const args = ['fetch', '--quiet', '--no-write-fetch-head', 'origin'];\n",
    ),
    # ID-2 (1): no ref is read.
    'no-refs': (
        "  if (refs.length === 0) {\n    return [];\n  }",
        "  if (refs.length >= 0) {\n    return [];\n  }",
    ),
    # ID-2 (2): no worktree's files are read.
    'no-worktrees': (
        "      return (await documents(path)).flatMap",
        "      return [].flatMap",
    ),
    # ID-2: a worktree whose path is missing stops the run instead of being skipped.
    'missing-throws': (
        "        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {\n          process.stderr.write(",
        "        if ((error as NodeJS.ErrnoException).code === 'NOPE') {\n          process.stderr.write(",
    ),
    # ID-1: the frozen RF family is handed out, as if repo's row named it.
    'rf-handed-out': (
        "if (!scope?.minted?.includes(family!)) {",
        "if (!scope?.minted?.includes(family!) && family !== 'RF') {",
    ),
}


def run(name):
    old, new = MUTATIONS[name]
    original = SCRIPT.read_text()
    if original.count(old) != 1:
        raise SystemExit(f'{name}: the text to replace is not in {SCRIPT} once')
    SCRIPT.write_text(original.replace(old, new))
    try:
        result = subprocess.run(
            ['aube', 'exec', 'vitest', 'run', '--project', 'repo', TEST],
            cwd=ROOT, capture_output=True, text=True, env=os.environ)
    finally:
        SCRIPT.write_text(original)
    out = ANSI.sub('', result.stdout + result.stderr)
    print(f'== {name}', flush=True)
    for line in out.splitlines():
        if line.lstrip().startswith('×'):
            print('  ' + re.sub(r' \d+ms$', '', line.strip()))
        elif re.match(r'\s+Tests\s', line):
            print('  ' + line.strip(), flush=True)


for name in sys.argv[1:] or MUTATIONS:
    run(name)
