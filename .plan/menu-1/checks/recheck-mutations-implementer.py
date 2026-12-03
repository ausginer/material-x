# The mutations of #429's recheck fixes, recheck-1, 2 and 3.
# Each mutation is applied, its rows run in one engine, and the file restored.
# Run from packages/material-x: python3 <this> <engine>. Each runs through
# `aube exec just test <file>`, every project of the file in that engine.
import subprocess, sys, re
engine = sys.argv[1]
M = [
  ('recheck-1 the selected disabled option draws its state layer', 'src/select/styles/option/main.styles.css',
   '  &::before {\n    opacity: 0;\n  }\n}\n', '}\n',
   ['tests/select/select.spec.browser.test.ts', '-t', 'selected disabled']),
  ('recheck-2 r-abort-toggle: beforetoggle ends no listener', 'src/menu/menu.ts',
   "      beforetoggle: (event) => {\n        this.#presses?.abort();\n", "      beforetoggle: (event) => {\n",
   ['tests/menu/menu.browser.test.ts']),
  ('recheck-2 r-abort-disconnect: disconnecting ends no listener', 'src/menu/menu.ts',
   '      disconnected: () => this.#presses?.abort(),', '      disconnected: () => undefined,',
   ['tests/menu/menu.browser.test.ts']),
  ('recheck-3 a cancelled opening keeps its listener', 'src/menu/menu.ts',
   "            if (!this.matches(':popover-open')) {\n              presses.abort();", "            if (!this.matches(':popover-open')) {\n              void presses;",
   ['tests/menu/menu.browser.test.ts']),
]
for name, path, old, new, args in M:
  src = open(path).read()
  assert src.count(old) == 1, (name, 'anchor')
  open(path, 'w').write(src.replace(old, new))
  try:
    out = subprocess.run(['aube', 'exec', 'just', 'test', *args],
      env={**__import__('os').environ, 'MX_TEST_ENGINES': engine}, capture_output=True, text=True, timeout=900).stdout
  finally:
    open(path, 'w').write(src)
  out = re.sub(r'\x1b\[[0-9;]*m', '', out)
  failed = sorted({l.strip() for l in out.splitlines() if l.strip().startswith('×')})
  tests = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
  print(f'{engine} | {name} | {tests[-1] if tests else "no summary"}')
  for f in failed: print(f'    {f}')
