# Feature-proof mutation runner for #544 (the shape library, RD-121), at ece093b16.
# Node mutations: applied to src/shape, the shape files written again, the node
# rows run once. Browser mutations: applied to src/shape, which the browser rows
# read through shapeFile(), and run in the engine given.
# Usage: python3 shape-mutate.py <engine|node> <mutation>...
import os, re, subprocess, sys
PKG = '/workspaces/worktrees/f/packages/material-x'
OUT = os.environ.get('OUT', '<scratch>/out')  # per-run logs, not kept
DEF = 'src/shape/definitions.ts'
POLY = 'src/shape/polygon.ts'
NODE_T = ['tests/shape/shape.node.test.ts', 'tests/package-entries.node.test.ts']
BROWSER_T = ['tests/shape/shape.browser.test.ts']
SHAPE_LINE = "  return `polygon(${samplePoints(shapeOutline(name))\n"
NODE = {
  'base': None,
  'N1-heart-dropped': (DEF, "  'heart',\n] as const", "] as const"),
  'N2-119-points': (POLY, 'export const POINTS = 120;', 'export const POINTS = 119;'),
  'N3-corners-not-anchored': (POLY, 'const anchors = [...new Set([0, ...corners, ...extremes])]',
                              'const anchors = [...new Set([0, ...extremes])]'),
  'N4-extremes-not-anchored': (POLY, 'const anchors = [...new Set([0, ...corners, ...extremes])]',
                               'const anchors = [...new Set([0, ...corners])]'),
  'N5-points-reversed': (POLY, '  if (area(points) < 0) {', '  if (area(points) > 0) {'),
  'N6-start-rotated-for-half': (POLY, SHAPE_LINE,
      "  const sampled = samplePoints(shapeOutline(name));\n  const k = name.length % 2 ? 60 : 0;\n  return `polygon(${[...sampled.slice(k), ...sampled.slice(0, k)]\n"),
}
BROWSER = {
  'base': None,
  'B1-specific-selector': (POLY, ':where(:root){--md-shape-', 'html:root{--md-shape-'),
  'B2-flipped-vertically': (POLY, '`${percent(p.x)} ${percent(p.y)}`', '`${percent(p.x)} ${percent(1 - p.y)}`'),
  'B3-pixel-circle-119': (POLY, SHAPE_LINE,
      "  return `polygon(${samplePoints(shapeOutline(name)).slice(0, name === 'pixel-circle' ? 119 : 120)\n"),
}

def sh(cmd, env=None):
    return subprocess.run(cmd, cwd=PKG, env=env, capture_output=True, text=True, timeout=1500)

def run(engine, name):
    table = NODE if engine == 'node' else BROWSER
    m = table[name]
    files = NODE_T if engine == 'node' else BROWSER_T
    path = None
    try:
        if m:
            path, old, new = m
            src = open(os.path.join(PKG, path)).read()
            if src.count(old) != 1:
                sys.exit(f'{name}: pattern found {src.count(old)} times')
            open(os.path.join(PKG, path), 'w').write(src.replace(old, new))
        if engine == 'node':
            subprocess.run(['rm', '-rf', os.path.join(PKG, 'shape')], check=True)
            g = sh(['node', 'src/shape/generate.ts'])
            gen = f'# generate: exit {g.returncode} {g.stderr[-300:]}\n'
        else:
            gen = ''
        env = dict(os.environ, MX_TEST_ENGINES='chromium' if engine == 'node' else engine)
        p = sh(['aube', 'exec', 'just', 'test', *files, '--reporter=verbose'], env)
        out = gen + p.stdout + p.stderr
    finally:
        if path:
            subprocess.run(['git', 'checkout', '--', path], cwd=PKG, check=True)
        if engine == 'node':
            subprocess.run(['rm', '-rf', os.path.join(PKG, 'shape')], check=True)
            sh(['node', 'src/shape/generate.ts'])
    st = sh(['git', 'status', '--porcelain']).stdout
    assert st == '', st
    os.makedirs(OUT, exist_ok=True)
    open(f'{OUT}/{name}.{engine}.txt', 'w').write(out)
    fails = [re.sub(r' \d+ms$', '', l.strip()[1:].strip()) for l in out.splitlines() if l.lstrip().startswith('×')]
    tot = [l.strip() for l in out.splitlines() if re.match(r'\s+(Tests|Test Files)\s', l)]
    print(f'## {name} [{engine}] {tot} failing rows: {len(fails)}')
    for x in fails[:40]:
        print('   x', re.sub(r'^\|[^|]*\| ', '', x)[:170])
    if len(fails) > 40:
        print(f'   … and {len(fails) - 40} more')
    sys.stdout.flush()

if __name__ == '__main__':
    engine, *names = sys.argv[1:]
    for n in names or list((NODE if engine == 'node' else BROWSER)):
        run(engine, n)
