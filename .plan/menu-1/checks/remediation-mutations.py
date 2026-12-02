# The remediation's mutations of #429's feature proof, fp-1, 3, 4 and 5.
# Each mutation is applied, its rows run in one engine, and the file restored.
# Run from packages/material-x: python3 <this> <engine>. Each runs through
# `aube exec just test <file>`, every project of the file in that engine.
import subprocess, sys, re
engine = sys.argv[1]
M = [
  ('fp-1 selected disabled rule removed', 'src/select/styles/option/main.styles.css',
   ':host(:state(selected)[disabled])', ':host(:state(selected)[data-never])',
   ['tests/select/select.spec.browser.test.ts', '-t', 'selected disabled']),
  ('fp-1 selected.disabled tokens undrawn', 'src/menu/styles/utils.ts',
   "const UNDRAWN_ITEM_PREFIXES = ['menu-item.active.', 'menu-item.container.'];", "const UNDRAWN_ITEM_PREFIXES = ['menu-item.active.', 'menu-item.container.', 'menu-item.selected.disabled.'];",
   ['tests/select/select.spec.browser.test.ts', '-t', 'selected disabled']),
  ('fp-3 focusout counts light children and items only', 'src/menu/menu.ts',
   '!isInFlatTree(relatedTarget as Node, this)',
   '!this.contains(relatedTarget as Node) && !this.#items.includes(relatedTarget as MenuItem)',
   ['tests/menu/menu.browser.test.ts']),
  ('fp-2 the window listener bubbles', 'src/menu/menu.ts',
   'capture: true,\n            signal: this.#presses.signal,', 'capture: false,\n            signal: this.#presses.signal,',
   ['tests/menu/menu.browser.test.ts']),
  ('fp-2 the decision is a microtask', 'src/menu/menu.ts',
   '    setTimeout(() => {\n      if (!event.defaultPrevented', '    queueMicrotask(() => {\n      if (!event.defaultPrevented',
   ['tests/menu/menu.browser.test.ts']),
  ('fp-4 m-7.5-overflow: the slot without overflow-y', 'src/menu/styles/default/main.styles.css',
   '  min-block-size: 0;\n  overflow-y: auto;', '  min-block-size: 0;',
   ['tests/menu/menu.browser.test.ts']),
  ('fp-5 m-7.5-shrink: slotted children shrink', 'src/menu/styles/default/main.styles.css',
   '::slotted(*) {\n  flex-shrink: 0;', '::slotted(*) {\n  flex-shrink: 1;',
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
