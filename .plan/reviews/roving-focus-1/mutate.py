# Feature-proof mutation runner for #538 (roving focus, RD-111, RD-116, RD-117).
# Applies one mutation to the head in slot f, rebuilds core when the mutation is
# in core and a material-x file runs, runs the named files in one engine,
# records the failing rows, and restores the file with git.
# Usage: python3 mutate.py <engine> <mutation>... ('base' runs unmutated).
import os, re, subprocess, sys

ROOT = '/workspaces/worktrees/f'
OUT = '<scratch>/out'  # per-run logs, not kept
CTRL = 'packages/core/src/controllers/useRovingTabindex.ts'
GROUP = 'packages/material-x/src/button-group/connected-button-group.ts'
CORE_T = ('core', 'tests/controllers/useRovingTabindex.browser.test.ts')
GROUP_T = ('material-x', 'tests/button-group')

M = {
  # RD-111's witnesses
  'M1-trait-filter': (CTRL, '  return element instanceof HTMLElement;\n',
    "  return element instanceof HTMLElement && 'checked' in element && 'value' in element;\n", [CORE_T]),
  'M2-focused-not-kept': (CTRL, '      eligible.find((item) => item === focused) ??\n', '', [CORE_T]),
  'M3-no-rechoice-on-leave': (CTRL,
    '      if (!items.holding(event.relatedTarget)) {\n        chooseTabStop(undefined);\n      }',
    '      void items;', [CORE_T, GROUP_T]),
  'M4-signal-ignored': (CTRL, '  return update;\n}', '  return () => {};\n}', [CORE_T, GROUP_T]),
  'M5-function-on-focusin': (CTRL,
    "      if (item && !item.hasAttribute('disabled')) {\n        items.choose(item);\n",
    "      if (item && !item.hasAttribute('disabled')) {\n        items.choose(item);\n        onKeyFocus?.(item);\n", [CORE_T]),
  'M6-axis-ignored': (CTRL, "const axis = getAxis?.() ?? 'both';", "const axis = 'both' as RovingAxis; void getAxis;", [CORE_T]),
  'M7-prevented-check-removed': (CTRL, '        event.defaultPrevented ||\n', '', [CORE_T]),
  'M8-source-check-removed': (CTRL, 'const from = items.holding(event.target);',
    'const from = items.holding(event.target) ?? items.getTabStop(undefined, getCurrent);', [CORE_T]),
  'M9-group-function-removed': (GROUP, '        if (!member.checked) {', '        if (false && !member.checked) {', [GROUP_T]),
  # RD-116 and RD-117's witnesses
  'M10-nested-from-assigned': (CTRL, '    const candidates = nested\n', '    const candidates = false && nested\n', [CORE_T]),
  'M11-subtrees-unobserved': (CTRL, '    if (nested) {\n      for (const node of assigned) {',
    '    if (false && nested) {\n      for (const node of assigned) {', [CORE_T]),
  'M12-ancestor-not-read': (CTRL, '    element = element.parentElement\n', '    element = null\n', [CORE_T]),
  'M13-wrap-with-stops': (CTRL, 'target = items.step(from, step, stopAtEnds);', 'target = items.step(from, step, false);', [CORE_T]),
  'M14-end-function-not-called': (CTRL, "          onEnd?.(step < 0 ? 'first' : 'last', event);\n", '          void onEnd;\n', [CORE_T]),
  'M15-vertical-mirrored-on-both': (CTRL, '          !isVertical && getComputedStyle(host)',
    "          (axis === 'both' || !isVertical) && getComputedStyle(host)", [CORE_T, GROUP_T]),
  # The reviewer's own
  'M16-nested-late-not-awaited': (CTRL, '    for (const node of candidates) {\n      // A customized',
    '    for (const node of assigned) {\n      // A customized', [CORE_T]),
  'M17-end-key-prevented': (CTRL, "          onEnd?.(step < 0 ? 'first' : 'last', event);\n",
    "          event.preventDefault();\n          onEnd?.(step < 0 ? 'first' : 'last', event);\n", [CORE_T]),
  'M18-ancestor-display-not-read': (CTRL, "    if (element.hidden || getComputedStyle(element).display === 'none') {",
    "    if (element.hidden || (element === item && getComputedStyle(element).display === 'none')) {", [CORE_T]),
  'M19-group-signal-removed': (GROUP, '    useAttributes(this, { value: updateTabStop });\n',
    '    void useAttributes; void updateTabStop;\n', [GROUP_T]),
}


def sh(cmd, cwd, env=None):
    return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=1200)


def run(name, engine):
    if name == 'base':
        path, old, new, files = None, None, None, [CORE_T, GROUP_T]
    else:
        path, old, new, files = M[name]
    full = os.path.join(ROOT, path) if path else None
    log = [f'# {name} in {engine}: {path}\n# - {old!r}\n# + {new!r}\n']
    try:
        if full:
            src = open(full).read()
            if src.count(old) != 1:
                sys.exit(f'{name}: pattern found {src.count(old)} times')
            open(full, 'w').write(src.replace(old, new))
        if any(p == 'material-x' for p, _ in files) and path == CTRL:
            b = sh(['aube', 'exec', 'just', 'build'], os.path.join(ROOT, 'packages/core'))
            log.append(f'# core rebuilt: exit {b.returncode}\n')
            if b.returncode:
                log.append(b.stdout + b.stderr)
        summary = []
        for pkg, f in files:
            env = dict(os.environ, MX_TEST_ENGINES=engine)
            p = sh(['aube', 'exec', 'just', 'test', f, '--reporter=verbose'], os.path.join(ROOT, 'packages', pkg), env)
            out = p.stdout + p.stderr
            log.append(f'## {pkg} {f}\n' + out)
            fails = sorted(set(re.sub(r' \d+ms$', '', l.strip()[1:].strip()) for l in out.splitlines()
                               if l.lstrip().startswith('×')))
            tot = [l.strip() for l in out.splitlines() if re.match(r'\s+Tests\s', l)]
            summary.append((f, tot, fails))
    finally:
        if full:
            subprocess.run(['git', 'checkout', '--', path], cwd=ROOT, check=True)
            if path == CTRL and any(p == 'material-x' for p, _ in files):
                sh(['aube', 'exec', 'just', 'build'], os.path.join(ROOT, 'packages/core'))
    st = sh(['git', 'status', '--porcelain'], ROOT).stdout
    assert st == '', st
    open(f'{OUT}/{name}.{engine}.txt', 'w').write(''.join(log))
    for f, tot, fails in summary:
        print(f'## {name} [{engine}] {f} {tot}')
        for x in fails:
            print('   x', x)
    sys.stdout.flush()


if __name__ == '__main__':
    engine, *names = sys.argv[1:]
    for n in names or ['base', *M]:
        run(n, engine)
