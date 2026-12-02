"""Runs `.scripts/finding.node.test.ts` against the finding tool at the base
commit and under each mutation of the plan, and prints the failing rows.

Run from the worktree's root: `python3 .plan/finding-body-edits-1/checks/body-edits-mutations.py`.
Each case rewrites `.scripts/finding.ts` and restores it afterward.
"""

import pathlib
import re
import subprocess

TOOL = pathlib.Path('.scripts/finding.ts')
BASE = 'f5a134932'

MUTATIONS = {
    'the k test as <=': (
        """amendments.filter(({ createdAt }) => createdAt < editedAt)""",
        """amendments.filter(({ createdAt }) => createdAt <= editedAt)""",
    ),
    "the record's >= as any time": (
        """after.createdAt >= editedAt && after.text.split('\\n').includes(record),""",
        """after.text.split('\\n').includes(record),""",
    ),
    'the record from any comment': (
        """amendments.some(
      (after) =>
        after.createdAt >= editedAt && after.text.split('\\n').includes(record),""",
        """comments.nodes.some(
      (after) =>
        after.createdAt >= editedAt && normalize(after.body).split('\\n').includes(record),""",
    ),
    'the editor check removed': (
        """  if (bodyEditor?.login !== ACCOUNT) {""",
        """  if (bodyEditor === undefined) {""",
    ),
    'the versions limit removed': (
        """if (bodyVersions.totalCount > VERSIONS_LIMIT) {""",
        """if (bodyVersions.totalCount < 0) {""",
    ),
    'the earlier versions given the revision test': (
        """boundary < 0 ? [] : saved.slice(Math.max(boundary, 1))""",
        """saved.slice(1)""",
    ),
    # The ruling on fp-1 and fp-2.
    "the boundary's own edit exempt": (
        """saved.slice(Math.max(boundary, 1))""",
        """saved.slice(boundary + 1)""",
    ),
    "a null edit that doesn't place the boundary": (
        """diff === null ? index > 0 :""",
        """diff === null ? false :""",
    ),
    'a null opening text that places the boundary': (
        """diff === null ? index > 0 :""",
        """diff === null ? true :""",
    ),
    # fp-3 of the feature proof.
    "the body record's >= as >": (
        """after.createdAt >= editedAt && after.text.split('\\n').includes(record),""",
        """after.createdAt > editedAt && after.text.split('\\n').includes(record),""",
    ),
    # The ruling's row.
    'no "without a revision" wording': (
        """? 'without a revision'""",
        """? `as r${savedRevision}`""",
    ),
}


def run(label: str) -> None:
    result = subprocess.run(
        ['aube', 'exec', 'vitest', 'run', '--project', 'repo', str(TOOL.with_name('finding.node.test.ts'))],
        capture_output=True,
        text=True,
    )
    out = re.sub(r'\x1b\[[0-9;]*m', '', result.stdout + result.stderr)
    print(f'## {label}')
    for line in out.splitlines():
        if re.search(r'Tests\s+\d|^\s*×', line):
            print(line.rstrip())
    print()


source = TOOL.read_text()
try:
    TOOL.write_text(
        subprocess.run(['git', 'show', f'{BASE}:{TOOL}'], capture_output=True, text=True, check=True).stdout
    )
    run(f'the tool at {BASE}')
    for label, (old, new) in MUTATIONS.items():
        assert source.count(old) == 1, label
        TOOL.write_text(source.replace(old, new))
        run(label)
finally:
    TOOL.write_text(source)
