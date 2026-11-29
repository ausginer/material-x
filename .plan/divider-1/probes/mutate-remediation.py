"""The remediation's witnesses for #343's proof ruling: each mutation edits one
source file, runs the divider's spec rows in one engine, and restores the file
from its text before the edit. Run from the repository root:
python3 .plan/divider-1/probes/mutate-remediation.py <engine> [name ...]"""
import os
import pathlib
import re
import subprocess
import sys

PKG = pathlib.Path('packages/material-x')
STYLES = PKG / 'src/divider/styles/default/main.styles.css'
CARD = PKG / 'src/card/styles/default/main.styles.css'
SPEC = 'tests/divider/divider.spec.browser.test.ts'

MUTATIONS = {
    # reviewer-1: the host shrinks in a flex container.
    'no-flex-shrink': (STYLES, '  flex-shrink: 0;\n', ''),
    # reviewer-3: the container's align-items aligns the host.
    'no-align-self': (STYLES, '  align-self: stretch;\n', ''),
    # reviewer-3: the container's justify-items aligns the host.
    'no-justify-self': (STYLES, '  justify-self: stretch;\n', ''),
    # reviewer-4, the proof's: the card's rule takes every slotted divider.
    'card-rule-all': (CARD, '::slotted(mx-divider:not(:state(vertical)))', '::slotted(mx-divider)'),
    # reviewer-7, the proof's: the host has no box-sizing of its own.
    'no-box-sizing': (STYLES, '  box-sizing: content-box !important;\n', ''),
    # reviewer-7, the proof's: the host's box-sizing isn't `!important`.
    'box-sizing-not-important': (STYLES, 'box-sizing: content-box !important;', 'box-sizing: content-box;'),
}

ANSI = re.compile(r'\x1b\[[0-9;]*m')


def run(engine, name):
    path, old, new = MUTATIONS[name]
    original = path.read_text()
    if original.count(old) != 1:
        raise SystemExit(f'{name}: the text to replace is not in {path} once')
    path.write_text(original.replace(old, new))
    try:
        result = subprocess.run(
            ['aube', 'exec', 'just', 'test', '--project',
             'spec' if engine == 'chromium' else f'spec/{engine}', SPEC],
            cwd=PKG, capture_output=True, text=True,
            env={**os.environ, 'MX_TEST_ENGINES': engine})
    finally:
        path.write_text(original)
    out = ANSI.sub('', result.stdout + result.stderr)
    print(f'== {name} [{engine}]: {path}', flush=True)
    for line in out.splitlines():
        if line.lstrip().startswith('×'):
            print('  ' + re.sub(r' \d+ms$', '', line.strip()))
        elif re.match(r'\s+Tests\s', line):
            print('  ' + line.strip(), flush=True)


engine = sys.argv[1]
for name in sys.argv[2:] or MUTATIONS:
    run(engine, name)
