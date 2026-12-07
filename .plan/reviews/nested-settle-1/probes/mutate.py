# Feature proof of #613: mutations of tests/browser.ts's settleAnimations, each run in the engines and on the files
# given. Run from the repository's root: python3 -I <this file> <engine,...> <state,...> <file> [file ...]
# The files are relative to packages/material-x. The helper is restored after each state, and at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
HELPER = MX / 'tests/browser.ts'
UNREPAIRED = subprocess.run(['git', 'show', 'c249c062a:packages/material-x/tests/browser.ts'],
                            cwd=root, capture_output=True, text=True, check=True).stdout
MUTS = {
  'unmutated': [],
  # Property 2's whole mechanism: the helper as at c249c062a, which is the helper of cf5dba3fa.
  'U': 'unrepaired',
  # The first task, after which the fixture's microtasks have run (animation and timers).
  'T': [("  await new Promise<void>((resolve) => {\n    setTimeout(resolve);\n  });\n", "")],
  # The walk of nested shadow roots: the element's own shadow root only, as the implementer's own-root.
  'O': [("const running = [element, ...shadowRootsUnder(element)]", "const running = [element.shadowRoot!]")],
  # Reading again until none is left: one pass.
  'S': [("    if (running.length === 0) {\n      return;\n    }", "    if (running.length === 0) {\n      return;\n    }\n    // one pass")
        , ("      running.map(async (animation) => await animation.finished),\n    );\n  }", "      running.map(async (animation) => await animation.finished),\n    );\n    return;\n  }")],
  # The element's own animations and those of its light subtree.
  'L': [(": target.getAnimations({ subtree: true }),", ": [],")],
  # The skip of finished animations that a forwards fill keeps in the list.
  'F': [("          animation.playState !== 'finished' &&\n", "")],
}
engines, states, files = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:]
orig = HELPER.read_text()
def test(engine):
    r = subprocess.run(['timeout', os.environ.get('MUT_TIMEOUT', '1800'), 'aube', 'exec', 'just', 'test', *files], cwd=MX, capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    print(f'{engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    for l in out.splitlines():
        if re.match(r'^(AssertionError|Error|TimeoutError|Test timed out)', l.strip()):
            print(f'      {l.strip()[:200]}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
try:
    for name in states:
        edits = MUTS[name]
        HELPER.write_text(orig)
        if edits == 'unrepaired':
            HELPER.write_text(UNREPAIRED)
        else:
            for a, b in edits:
                s = HELPER.read_text(); assert s.count(a) == 1, (name, a); HELPER.write_text(s.replace(a, b))
        print(f'## {name}, {len(files)} file(s): {" ".join(files) if len(files) < 4 else "the affected files"}', flush=True)
        for engine in engines:
            test(engine)
        print(flush=True)
finally:
    HELPER.write_text(orig)
