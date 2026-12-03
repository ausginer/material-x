# The mutations of #429's second recheck, at 72b9c236a.
# Each mutation edits one file, runs the named test files in one engine through
# `aube exec just test`, and restores the file.
# Run from packages/material-x: python3 <this> <engine>
import os, re, subprocess, sys
engine = sys.argv[1]
MENU = 'src/menu/menu.ts'
OPTION = 'src/select/styles/option/main.styles.css'
M = [
  ('r2-layer', OPTION,
   '  &::before {\n    opacity: 0;\n  }\n}\n', '}\n',
   ['tests/select/select.spec.browser.test.ts']),
  ('r2-cancel', MENU,
   "            if (!this.matches(':popover-open')) {\n              presses.abort();",
   "            if (!this.matches(':popover-open')) {\n              void presses;",
   ['tests/menu/menu.browser.test.ts', 'tests/select/select.browser.test.ts']),
  ('r2-cancel-microtask', MENU,
   "          setTimeout(() => {\n            if (!this.matches(':popover-open')) {",
   "          queueMicrotask(() => {\n            if (!this.matches(':popover-open')) {",
   ['tests/menu/menu.browser.test.ts', 'tests/select/select.browser.test.ts']),
  ('r-abort-toggle', MENU,
   "      beforetoggle: (event) => {\n        this.#presses?.abort();\n",
   "      beforetoggle: (event) => {\n",
   ['tests/menu/menu.browser.test.ts', 'tests/select/select.browser.test.ts']),
  ('r-abort-disconnect', MENU,
   '      disconnected: () => this.#presses?.abort(),',
   '      disconnected: () => undefined,',
   ['tests/menu/menu.browser.test.ts', 'tests/select/select.browser.test.ts']),
]
only = sys.argv[2:]
for name, path, old, new, files in M:
  if only and name not in only:
    continue
  src = open(path).read()
  assert src.count(old) == 1, (name, 'anchor')
  open(path, 'w').write(src.replace(old, new))
  try:
    out = subprocess.run(['aube', 'exec', 'just', 'test', *files],
      env={**os.environ, 'MX_TEST_ENGINES': engine}, stdout=subprocess.PIPE,
      stderr=subprocess.STDOUT, text=True, timeout=1200).stdout
  finally:
    open(path, 'w').write(src)
  out = re.sub(r'\x1b\[[0-9;]*m', '', out)
  tests = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
  failed = sorted({re.sub(r'\s+\d+ms$', '', l.strip()) for l in out.splitlines() if l.strip().startswith('×')})
  print(f'{name}\t{engine}\t{tests[-1] if tests else "no summary"}', flush=True)
  for f in failed:
    print(f'    {f}', flush=True)
