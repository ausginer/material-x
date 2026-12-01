# The reviewer's mutations for RD-80's feature proof. Run from the repository root of slot d:
#   python3 -I mutate.py <name>...   (MX_TEST_ENGINES selects the browser engine)
# Each mutation edits one file, runs the named tests, and reverts the file with git checkout.
import subprocess, sys
MX = 'packages/material-x'
PL = 'packages/vite-traits-plugin'
BUTTON_TESTS = ['tests/button/button.browser.test.ts', 'tests/button/split-button.browser.test.ts',
  'tests/button/SwitchCore.browser.test.ts', 'tests/button-group/button-group.browser.test.ts',
  'tests/button-group/button-group-order.browser.test.ts', 'tests/button-group/button-group-late-switch.browser.test.ts',
  'tests/button-group/button-group-switch-order.browser.test.ts', 'tests/button-group/button-group-rtl.browser.test.ts']
W = {
  # A button's context table loses Disableable's converter.
  'M1-button-core': (MX, 'src/button/ButtonCore.ts',
    '{ ...converters(ButtonLike), ...converters(Disableable) }', '{ ...converters(ButtonLike) }', BUTTON_TESTS),
  # A group forwards no Valuable attribute.
  'M2-group-names': (MX, 'src/button-group/ButtonGroupCore.ts',
    '      ...converters(Valuable),\n', '', BUTTON_TESTS),
  # A split button transfers no Disableable attribute.
  'M3-split-names': (MX, 'src/button/split-button.ts',
    '          ...converters(Disableable),\n', '', BUTTON_TESTS),
  # A switch's context table is empty.
  'M4-switch-core': (MX, 'src/button/SwitchCore.ts',
    '    converters(Valuable),\n', '    {},\n', BUTTON_TESTS),
  # The generated table's entries in reverse order.
  'P1-table-order': (PL, 'src/attributes/lower.ts',
    '    const entries = accessors\n', '    const entries = [...accessors].reverse()\n', []),
  # The generated table drops its last entry.
  'P2-table-last': (PL, 'src/attributes/lower.ts',
    '    const entries = accessors\n', '    const entries = accessors.slice(0, -1)\n', []),
  # A trait's import that only the calls read is kept.
  'P3-keep-import': (PL, 'src/composition/converters.ts',
    '    if (uses === read && ctx.imports.has(trait)) {', '    if (false) {', []),
}
for name in sys.argv[1:]:
    pkg, rel, old, new, tests = W[name]
    path = f'{pkg}/{rel}'
    src = open(path).read()
    assert src.count(old) == 1, (name, old)
    open(path, 'w').write(src.replace(old, new))
    try:
        r = subprocess.run(['aube', 'exec', 'just', 'test', *tests], cwd=pkg, capture_output=True, text=True)
    finally:
        subprocess.run(['git', 'checkout', '--', path], check=True)
    out = r.stdout + r.stderr
    tot = [l.strip() for l in out.splitlines() if l.strip().startswith(('Tests ', 'Test Files '))]
    fails = sorted(set(l.split(' > ', 1)[1].strip() for l in out.splitlines() if l.lstrip().startswith(('FAIL', '×')) and ' > ' in l))
    print(f'== {name}: {path}: {old.strip()!r} -> {new.strip()!r}; {tot}')
    for f in fails: print('   failed:', f)
    if not tot: print(out[-1500:])
    sys.stdout.flush()
