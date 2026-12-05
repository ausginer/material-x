# The mutations of #429's third recheck, at 199322259.
# Each mutation edits one file, runs tests/select/select.spec.browser.test.ts in
# one engine through `aube exec just test`, and restores the file. "unmutated"
# runs the file as it is.
# Run from packages/material-x: python3 <this> <engine>
import os, re, subprocess, sys
engine = sys.argv[1]
OPTION = 'src/select/styles/option/main.styles.css'
ITEM = 'src/menu/styles/item/main.styles.css'
FILES = ['tests/select/select.spec.browser.test.ts']
M = [
  ('unmutated', None, None, None),
  ('r3-active', OPTION, ':host(:state(active):where(:not([disabled]))) {', ':host(:state(active)) {'),
  ('r3-specificity', OPTION, ':host(:state(active):where(:not([disabled]))) {', ':host(:state(active):not([disabled])) {'),
  ('r3-icons', ITEM,
   '  --_item-lead-color: color-mix(\n    in srgb,\n    var(--_menu-item-disabled-leading-icon-color)',
   '  --_item-lead-color-off: color-mix(\n    in srgb,\n    var(--_menu-item-disabled-leading-icon-color)'),
]
for name, path, old, new in M:
  src = None
  if path:
    src = open(path).read()
    assert src.count(old) == 1, (name, 'anchor')
    open(path, 'w').write(src.replace(old, new))
  try:
    out = subprocess.run(['aube', 'exec', 'just', 'test', *FILES],
      env={**os.environ, 'MX_TEST_ENGINES': engine}, stdout=subprocess.PIPE,
      stderr=subprocess.STDOUT, text=True, timeout=1200).stdout
  finally:
    if path:
      open(path, 'w').write(src)
  out = re.sub(r'\x1b\[[0-9;]*m', '', out)
  tests = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
  failed = sorted({re.sub(r'\s+\d+ms$', '', l.strip()) for l in out.splitlines() if l.strip().startswith('×')})
  print(f'{name}\t{engine}\t{tests[-1] if tests else "no summary"}', flush=True)
  for f in failed:
    print(f'    {f}', flush=True)
