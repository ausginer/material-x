"""The witnesses' changes: `mutate.py list` names them, `mutate.py <name>` applies one."""
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
MX = 'packages/material-x/'
PRESS = MX + 'src/core/animations/press/press.ts'
SWITCH = MX + 'src/switch/switch.ts'
CSS = MX + 'src/switch/styles/default/main.styles.css'
TOK = MX + 'src/switch/styles/default/tokens.ts'
RT = MX + 'src/switch/press.runtime.ts'
CORE = MX + 'src/core/elements/CheckableCore.ts'
# Built files, which `git checkout` doesn't restore: run-witnesses.sh rebuilds them.
SPRING = 'packages/core/utils/spring.js'
VCEA = sorted(str(p.relative_to(REPO)) for p in (REPO / 'packages/vite-custom-element-assets').glob('transform-*.js'))


def rest_names():
    renames = json.loads((REPO / 'node_modules/.cache/css/css-private-props.json').read_text())
    names = ['--_rest-inline-size', '--_rest-block-size']
    return json.dumps(names + [renames[n] for n in names])


PRESSED_KEYED = """
:host(:active:not(:disabled)) .handle::before,
:host(:state(pressed):not(:disabled)) .handle::before {
  --_rest-inline-size: var(--_pressed-handle-width);
  --_rest-block-size: var(--_pressed-handle-height);
}
"""

M = {
    'W1-pressed-keyed-on-active': [(CSS, "slot {\n  display: none;\n}", PRESSED_KEYED + "\nslot {\n  display: none;\n}", 1)],
    'W2a-linear-press': [(PRESS, "    if (sources.size === 0) {\n      spring.to(1);", "    if (sources.size === 0) {\n      host.animate([{ '--_press': 0 }, { '--_press': 1 }], { duration: 348, fill: 'forwards' });", 1)],
    'W2b-size-transition-kept': [(CSS, "transition-property: --_rest-inline-size, --_rest-block-size;", "transition-property: --_rest-inline-size, --_rest-block-size, inline-size, block-size;", 1)],
    'W3-release-by-set': [(PRESS, "      spring.to(0);\n", "      spring.set(0);\n", 1)],
    'W4-end-at-pointerleave': [(PRESS, "  if (target instanceof HTMLButtonElement) {", "  target.addEventListener('pointerleave', () => {\n    end();\n  });\n\n  if (target instanceof HTMLButtonElement) {", 1)],
    'W5-no-caller-key-source': [(SWITCH, "      space: press.key,\n", "", 1)],
    'W6-touch-at-pointerdown': [(PRESS, "    if (event.pointerType === 'touch') {", "    if (event.pointerType === 'never') {", 1)],
    'W7a-ignores-disabled': [(SWITCH, "usePress(this, activator, () => activator.disabled)", "usePress(this, activator, () => false)", 1), (SWITCH, "        if (disabled) {\n          press.end();", "        if (disabled && Math.random() > 2) {\n          press.end();", 1)],
    'W7b-ignores-fieldset': [(SWITCH, "usePress(this, activator, () => activator.disabled)", "usePress(this, activator, () => this.disabled)", 1), (SWITCH, "        if (disabled) {\n          press.end();", "        if (disabled && this.disabled) {\n          press.end();", 1)],
    'W8-stops-in-forced-colors': [(PRESS, "      pointerId !== undefined ||", "      pointerId !== undefined ||\n      matchMedia('(forced-colors: active)').matches ||", 1)],
    'W10-other-spring-token': [(TOK, "'md.sys.motion.spring.fast.spatial.stiffness'", "'md.sys.motion.spring.default.spatial.stiffness'", 1)],
    'W11-place-without-transition': [(CSS, "  transition: inset-inline-start var(--_handle-duration) var(--_handle-easing);\n", "", 1)],
    'W12a-spring-ignores-preference': [(SPRING, "if (matchMedia(REDUCED_MOTION).matches) {", "if (false && matchMedia(REDUCED_MOTION).matches) {", 1)],
    'W12b-rest-size-not-multiplied': [(f, "function isMotion(property) {\n", "function isMotion(property) {\n\tif (REST_NAMES.includes(property)) return false;\n", 1) for f in VCEA],
    'W13a-second-press-registration': [(RT, "for (const name of", "CSS.registerProperty({ inherits: true, initialValue: '0', name: '--_press', syntax: '<number>' });\n\nfor (const name of", 1)],
    'W13b-press-for-every-checkable': [(CORE, "import { useCore } from '../utils/useCore.ts';", "import { useCore } from '../utils/useCore.ts';\nimport { usePress } from '../animations/press/press.ts';", 1), (CORE, "  const innards = internals(host);\n", "  const innards = internals(host);\n  usePress(host, activator, () => activator.disabled);\n", 1)],
}

name = sys.argv[1]
if name == 'list':
    print(' '.join(M))
    sys.exit()
for f, a, b, n in M[name]:
    p = REPO / f
    s = p.read_text()
    c = s.count(a)
    if c != n:
        sys.exit(f'{name}: {f} count {c} != {n}')
    b = b.replace('REST_NAMES', rest_names()) if 'REST_NAMES' in b else b
    p.write_text(s.replace(a, b))
print('applied', name)
