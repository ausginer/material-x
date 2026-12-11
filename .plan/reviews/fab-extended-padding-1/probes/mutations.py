# #712 feature proof: the review's mutations, one engine at a time. Each edits
# one source file in slot e, runs the files given, and restores the file.
# Usage: python3 mutations.py <engine>[,<engine>...] <key>[,<key>...]
import os
import subprocess
import sys

MX = '/workspaces/worktrees/e/packages/material-x'
os.chdir(MX)
X = 'src/fab/styles/extended/main.styles.css'
U = 'src/fab/styles/utils.ts'
SPEC = 'tests/fab/fab.spec.browser.test.ts'
TRANS = 'tests/fab/fab-extended-transition.browser.test.ts'
PRIV = 'tests/private-properties.browser.test.ts'
PAD = '    padding-inline: var(--_leading-space) var(--_trailing-space);\n'
TP = 'grid-template-columns, gap, padding-inline-start, padding-inline-end;'

M = {
    'unmutated': ('no mutation', X, [], [SPEC, TRANS]),
    'no-open-padding': (
        "the open box's padding-inline removed",
        X, [(PAD, '')], [SPEC, TRANS],
    ),
    'padding-on-closed': (
        "the spaces' padding-inline moved from the open rule to the extended rule",
        X, [(PAD, ''), ('    gap: 0;\n', '    gap: 0;\n' + PAD)], [SPEC, TRANS],
    ),
    'no-padding-transition': (
        "transition-property back to grid-template-columns, gap",
        X, [(TP, 'grid-template-columns, gap;')], [SPEC, TRANS],
    ),
    'shorthand-transition': (
        "transition-property names the padding-inline shorthand",
        X, [(TP, 'grid-template-columns, gap, padding-inline;')], [TRANS],
    ),
    'no-token-selection': (
        "fabAllowedTokensSelector without leading-space and trailing-space",
        U, [("    'leading-space',\n    'trailing-space',\n", '')], [SPEC],
    ),
    'swapped-spaces': (
        "padding-inline: trailing then leading",
        X, [(PAD, '    padding-inline: var(--_trailing-space) var(--_leading-space);\n')],
        [SPEC],
    ),
    'no-unset': (
        "the two spaces removed from the sheet's unset layer",
        X, [('    --_leading-space: initial;\n    --_trailing-space: initial;\n', '')],
        [PRIV],
    ),
}

engines = sys.argv[1].split(',')
keys = sys.argv[2].split(',')
for engine in engines:
    for key in keys:
        title, path, edits, files = M[key]
        original = open(path).read()
        text = original
        for old, new in edits:
            assert text.count(old) == 1, (key, old)
            text = text.replace(old, new)
        open(path, 'w').write(text)
        try:
            env = dict(os.environ, MX_TEST_ENGINES=engine)
            run = subprocess.run(
                ['aube', 'exec', 'just', 'test', *files],
                env=env, capture_output=True, text=True, timeout=900,
            )
            out = run.stdout + run.stderr
            print(f'### {engine} {key}: {title}')
            for line in out.splitlines():
                s = line.strip()
                if (s.startswith(('×', 'FAIL', 'Test Files', 'Tests ', 'AssertionError'))
                        or s.startswith(('- Expected', '+ Received'))
                        or (s.startswith(('-', '+')) and len(s) < 120 and key != 'unmutated')):
                    print('   ', s)
            print(f'    exit {run.returncode}')
        finally:
            open(path, 'w').write(original)
