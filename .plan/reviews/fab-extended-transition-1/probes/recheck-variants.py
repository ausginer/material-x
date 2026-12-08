# Recheck of #604: property 3's rows in Firefox, three runs each, in variants of the committed test file at df144ed8e.
# Run from the repository's root: python3 -I <this file>. The file is restored afterwards.
import os, re, subprocess, pathlib
root = pathlib.Path.cwd()
T = root / 'packages/material-x/tests/fab/fab-extended-transition.browser.test.ts'
src = T.read_text()
BEFORE_OPEN = "      await nextFrame();\n      applyStyle(element);\n      element.setAttribute('extended', 'open');"
BEFORE_CLOSE = "      await nextFrame();\n      applyStyle(element);\n      element.setAttribute('extended', 'closed');"
READ = "function readTransitions(element: HTMLElement): string[] {\n  applyStyle(element);\n"
def no_before(s): return s.replace(BEFORE_OPEN, BEFORE_OPEN.replace('      applyStyle(element);\n', '')).replace(BEFORE_CLOSE, BEFORE_CLOSE.replace('      applyStyle(element);\n', ''))
V = {
  'as committed': lambda s: s,
  'before the read only (transitionProperty)': no_before,
  'before the read only (gridTemplateColumns, as the feature-proof probe)': lambda s: no_before(s).replace(
      "  applyStyle(element);\n\n  return element", "  void getComputedStyle(getAnchor(element)).gridTemplateColumns;\n\n  return element"),
  'before the change only': lambda s: s.replace(READ, "function readTransitions(element: HTMLElement): string[] {\n"),
}
try:
    for name, f in V.items():
        s = f(src)
        assert name == 'as committed' or s != src, name
        T.write_text(s)
        res = []
        for _ in range(3):
            r = subprocess.run(['timeout', '600', 'aube', 'exec', 'just', 'test', str(T.relative_to(root / 'packages/material-x'))],
                               cwd=root / 'packages/material-x', capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': 'firefox'})
            out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
            summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
            res.append(re.sub(r'\s+', ' ', summ[-1]) if summ else 'no summary')
        print(f'{name}: ' + '; '.join(res), flush=True)
finally:
    T.write_text(src)
