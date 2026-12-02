"""Runs `.scripts/finding.node.test.ts` against the finding tool at the base
commit and under each mutation of the remediation, and prints the failing rows.

Run from the worktree's root: `python3 .plan/finding-quote-edit-1/checks/remediation-mutations.py`.
Each case rewrites `.scripts/finding.ts` and restores it afterward.
"""

import pathlib
import re
import subprocess

TOOL = pathlib.Path('.scripts/finding.ts')
BASE = 'bc9ca554a'

MUTATIONS = {
    # The remediation's five.
    'only the newest edit is checked': (
        """versions.nodes.slice(0, -1).reverse()""",
        """versions.nodes.slice(0, Math.min(1, versions.nodes.length - 1))""",
    ),
    "the record's posting time isn't compared": (
        """          after.createdAt >= editedAt &&\n""",
        "",
    ),
    "a lastEditedAt that isn't listed passes": (
        """  if (edited !== null && !edits.some(({ editedAt }) => editedAt === edited)) {""",
        """  if (edited === undefined) {""",
    ),
    'no limit of versions': (
        """  if (versions.totalCount > VERSIONS_LIMIT) {""",
        """  if (versions.totalCount < 0) {""",
    ),
    'the oldest version counts as an edit': (
        """versions.nodes.slice(0, -1).reverse()""",
        """versions.nodes.slice().reverse()""",
    ),
    # The four of the plan's Witnesses, run again.
    'time match: any time of Amendment N is accepted': (
        """          after.text.split('\\n').includes(record),""",
        """          after.text.split('\\n').some((line) => line.startsWith(`Edited: Amendment ${n} at `)),""",
    ),
    'order: a record in any amendment is accepted': (
        """  const later = amendments.slice(index + 1);""",
        """  const later = amendments;""",
    ),
    'amendment-only source: a record in any comment is accepted': (
        """  const later = amendments.slice(index + 1);""",
        """  const later = comments.nodes.map((node) => ({ createdAt: node.createdAt, text: normalize(node.body) }));""",
    ),
    'editor: any editor is accepted': (
        """    if (editor?.login !== ACCOUNT) {""",
        """    if (index < 0 && editor?.login !== ACCOUNT) {""",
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
