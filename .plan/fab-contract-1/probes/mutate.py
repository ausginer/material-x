# The implementer's mutations of #137's FAB visual contract. Each mutation
# edits one file, runs the FAB's spec in the engines of MX_TEST_ENGINES,
# Chromium by default, and writes the file back.
#
# Run from the repository's root: python3 .plan/fab-contract-1/probes/mutate.py
# [name…]
import os
import re
import subprocess
import sys

MX = 'packages/material-x'
DEFAULT_CSS = f'{MX}/src/fab/styles/default/main.styles.css'
EXTENDED_CSS = f'{MX}/src/fab/styles/extended/main.styles.css'
REGISTRY = f'{MX}/tests/support/visual-contracts.node.ts'
SPEC = 'tests/fab/fab.spec.browser.test.ts'


def replace(old, new):
    def edit(text):
        assert text.count(old) == 1, f'not found once: {old[:60]!r}'
        return text.replace(old, new)

    return edit


# name: (file, edit, the rows that it should fail)
MUTATIONS = {
    'container-colour-unread': (
        DEFAULT_CSS,
        replace(
            '  background-color: var(--_container-color);\n',
            '  background-color: var(--md-sys-color-tertiary);\n',
        ),
        'the container colours',
    ),
    'icon-colour-unread': (
        DEFAULT_CSS,
        replace('  color: var(--_icon-color);\n', '  color: inherit;\n'),
        'the icon colours',
    ),
    'hovered-level-unread': (
        DEFAULT_CSS,
        replace(
            '  --_level: var(--md-fab-hover-level, var(--_elevation-hovered));',
            '  --_level: var(--md-fab-hover-level, var(--_elevation-default));',
        ),
        'the hovered levels',
    ),
    'shape-unread': (
        DEFAULT_CSS,
        replace(
            '  border-radius: var(--_container-shape);\n',
            '  border-radius: 16px;\n',
        ),
        "the medium and large shapes, at rest and extended",
    ),
    'icon-size-fixed': (
        DEFAULT_CSS,
        replace(
            '  font-size: var(--md-fab-icon-size, var(--_icon-size));\n',
            '  font-size: 24px;\n',
        ),
        'the medium and large icon sizes, and the sizes that they give',
    ),
    'label-colour-unread': (
        EXTENDED_CSS,
        replace('    color: var(--_label-text-color);\n', ''),
        'the extended label colours',
    ),
    'label-font-size-unread': (
        EXTENDED_CSS,
        replace('    font-size: var(--_label-text-font-size);\n', ''),
        'the extended typography',
    ),
    'icon-label-space-unread': (
        EXTENDED_CSS,
        replace(
            '    gap: var(--md-fab-icon-label-space, var(--_icon-label-space));',
            '    gap: 8px;',
        ),
        'the medium and large icon-to-label spaces and the medium extended '
        'width',
    ),
    # The inline padding read from a 56px width: the medium and large FABs'
    # spaces are then no longer Material's leading and trailing space.
    'inline-padding-fixed': (
        DEFAULT_CSS,
        replace(
            '          var(--md-fab-container-width, var(--_container-width)) -',
            '          56px -',
        ),
        'the medium and large container sizes and the medium extended width',
    ),
    # The large row declared a plain row, to read why it fails: the spaces
    # are 30px where Material's are 28px (#706).
    'large-width-row-plain': (
        f'{MX}/{SPEC}',
        replace("testCase.name === 'large' ? it.fails : it", 'it'),
        'the large extended width row, on the spaces alone',
    ),
    # The review's mutation: the large extended FAB's inline padding at
    # Material's leading and trailing space, as #706 repairs it.
    'material-padding-large': (
        EXTENDED_CSS,
        lambda text: text
        + "\n:host([size='large'][extended='open']) .host {\n"
        + '  padding-inline: 28px;\n}\n',
        'the large extended width row, which then passes and is reported '
        'as failed',
    ),
    'primary-is-default-colour': (
        REGISTRY,
        replace(
            "    'fab.color.primary': fabColor.colorTokens[0]!,",
            "    'fab.color.primary': fabColor.defaultColorTokens,",
        ),
        "the primary FAB's colours",
    ),
}


for name in sys.argv[1:] or MUTATIONS:
    file, edit, expected = MUTATIONS[name]
    with open(file) as handle:
        original = handle.read()
    with open(file, 'w') as handle:
        handle.write(edit(original))
    try:
        result = subprocess.run(
            f'aube exec just test {SPEC}',
            cwd=MX,
            shell=True,
            capture_output=True,
            text=True,
        )
        lines = [
            line.rstrip()
            for line in (result.stdout + result.stderr).splitlines()
            if line.lstrip().startswith('×')
            or 'Tests ' in line
            or 'AssertionError' in line
            or re.match(r'^\s*[-+] {2,}\S', line)
        ]
        engines = os.environ.get('MX_TEST_ENGINES', 'chromium')
        print(f'## {name} [{engines}]: should fail {expected}')
        print('\n'.join(lines) or '(no output)')
    finally:
        with open(file, 'w') as handle:
            handle.write(original)
