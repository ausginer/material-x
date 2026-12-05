# Recheck mutation runner for #538 at 46b52fc30, from the feature proof's mutate.py (roving focus, RD-111, RD-116, RD-117).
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
  'M0-controller-at-caba955d0': (CTRL, None, 'caba955d0', [CORE_T]),
  'M4-signal-ignored': (CTRL, '  return update;\n}', '  return () => {};\n}', [CORE_T, GROUP_T]),
  'M16-nested-late-not-awaited': (CTRL, '    for (const node of candidates) {\n      // A customized',
    '    for (const node of assigned) {\n      // A customized', [CORE_T]),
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
            if old is None:
                src = subprocess.run(['git', 'show', f'{new}:{path}'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
                open(full, 'w').write(src)
                old = new = ''
            src = open(full).read()
            if old and src.count(old) != 1:
                sys.exit(f'{name}: pattern found {src.count(old)} times')
            if old:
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
