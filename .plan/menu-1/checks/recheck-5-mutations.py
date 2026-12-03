# The mutations of #429's fifth recheck, at a30a7f8b2: the container's block
# padding and a divider's space (RD-91 property 10's second and third amendments).
# Each mutation edits one file, runs the menu's and the select's spec files in
# one engine through `aube exec just test`, and restores the file. "unmutated"
# runs the files as they are.
# Run from packages/material-x: python3 <this> <engine>
import os, re, subprocess, sys
engine = sys.argv[1]
TOKENS = 'src/menu/styles/default/tokens.ts'
CSS = 'src/menu/styles/default/main.styles.css'
FILES = ['tests/menu/menu.spec.browser.test.ts', 'tests/select/select.spec.browser.test.ts']
MARGIN = '  margin: var(--_menu-divider-space-block) var(--_menu-divider-space-inline);'
M = [
  ('unmutated', None, None, None),
  ('m5-block-8', TOKENS, "'menu.container.padding.block': '2px',", "'menu.container.padding.block': '8px',"),
  ('m5-block-end', CSS, '  padding: var(--_menu-container-padding-block) 0;', '  padding: var(--_menu-container-padding-block) 0 0;'),
  ('m5-divider-none', TOKENS, "  'menu.divider.space.block': '2px',\n  'menu.divider.space.inline': '12px',\n", ''),
  ('m5-divider-block', TOKENS, "'menu.divider.space.block': '2px',", "'menu.divider.space.block': '0px',"),
  ('m5-divider-inline', TOKENS, "'menu.divider.space.inline': '12px',", "'menu.divider.space.inline': '0px',"),
  ('m5-divider-below', CSS, MARGIN, '  margin: var(--_menu-divider-space-block) var(--_menu-divider-space-inline) 0;'),
  ('m5-divider-end', CSS, MARGIN, '  margin: var(--_menu-divider-space-block) 0 var(--_menu-divider-space-block) var(--_menu-divider-space-inline);'),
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
