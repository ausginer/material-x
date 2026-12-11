# #702 recheck: the width rows of the ruling under the review's mutations, one
# engine at a time. Each edits the extended FAB's styles in slot d, runs the
# FAB spec, and restores the file.
# Usage: python3 recheck-mutations.py <engine>[,<engine>...] [<key>...]
import os
import re
import subprocess
import sys

MX = '/workspaces/worktrees/d/packages/material-x'
os.chdir(MX)
X = 'src/fab/styles/extended/main.styles.css'
SPEC = 'tests/fab/fab.spec.browser.test.ts'
ANCHOR = ':host(:state(open)) {'


def before_open(rule):
    return (ANCHOR, rule + '\n\n' + ANCHOR)


M = [
    ('unmutated', 'no mutation', None),
    (
        'material-padding-large',
        "the large extended FAB's inline padding at Material's 28px",
        before_open(
            ':host(:state(extended):state(large)) .host {\n'
            '  padding-inline: 28px;\n}'
        ),
    ),
    (
        'small-trailing-space',
        "the small extended FAB's trailing space at 20px, its leading space kept",
        before_open(
            ':host(:state(extended):not(:state(medium)):not(:state(large))) .host {\n'
            '  padding-inline-end: 20px;\n}'
        ),
    ),
    (
        'medium-leading-space',
        "the medium extended FAB's leading space at 22px, its trailing space kept",
        before_open(
            ':host(:state(extended):state(medium)) .host {\n'
            '  padding-inline-start: 22px;\n}'
        ),
    ),
]

engines = sys.argv[1].split(',')
keys = sys.argv[2:]
for key, name, edit in M:
    if keys and key not in keys:
        continue
    for engine in engines:
        s = open(X).read()
        try:
            if edit:
                assert s.count(edit[0]) == 1, (key, edit[0])
                open(X, 'w').write(s.replace(edit[0], edit[1]))
            out = subprocess.run(
                ['aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts',
                 '--project', 'spec' if engine == 'chromium' else f'spec/{engine}',
                 SPEC],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                env=dict(os.environ, MX_TEST_ENGINES=engine),
            ).stdout
            out = re.sub(r'\x1b\[[0-9;]*m', '', out)
            fails = sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
            errors = sorted(set(
                line.strip() for line in out.splitlines()
                if 'AssertionError' in line or 'Expect test to fail' in line
            ))
            tot = re.findall(r'Tests .*', out)
            print(f'## {key}: {name} [{engine}] '
                  f'{tot[-1] if tot else "? " + out[-600:]}', flush=True)
            for x in fails:
                print('  -', x, flush=True)
            for x in errors:
                print('    ', x, flush=True)
        finally:
            open(X, 'w').write(s)
