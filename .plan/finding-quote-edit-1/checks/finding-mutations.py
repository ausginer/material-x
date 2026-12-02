"""Runs `.scripts/finding.node.test.ts` against the finding tool at the base
commit and under each mutation of the plan, and prints the failing rows.

Run from the worktree's root: `python3 .plan/finding-quote-edit-1/checks/finding-mutations.py`.
Each case rewrites `.scripts/finding.ts` and restores it afterward.
"""

import pathlib
import re
import subprocess

TOOL = pathlib.Path('.scripts/finding.ts')
BASE = '9f0d6e258'

MUTATIONS = {
    'time match: any time of Amendment N is accepted': (
        """.some((later) => later.text.split('\\n').includes(record))""",
        """.some((later) => later.text.split('\\n').some((line) => line.startsWith(`Edited: Amendment ${n} at `)))""",
    ),
    'order: a record in any amendment is accepted': (
        """      !amendments
        .slice(index + 1)""",
        """      !amendments""",
    ),
    'amendment-only source: a record in any comment is accepted': (
        """      !amendments
        .slice(index + 1)
        .some((later) => later.text.split('\\n').includes(record))""",
        """      !comments.nodes
        .some((later) => normalize(later.body).split('\\n').includes(record))""",
    ),
    'editor: any editor is accepted': (
        """    if (amender?.login !== ACCOUNT) {""",
        """    if (index < 0 && amender?.login !== ACCOUNT) {""",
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
        if re.search(r'Tests\s+\d|^\s*(×|FAIL)', line):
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
