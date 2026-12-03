# The witness of #435 on #429's branch. In both variants, `press` holds the
# select's entry animations at their first keyframe. "with the wait" then
# settles them before it reads the option's point, as the fix does. "without
# the wait" reads the point at the first keyframe, then finishes the
# animations before the press. The row is "should fire them at the option
# chosen by a press", which presses "Cherry".
# Run from packages/material-x: python3 <this> <engine>
import os, re, subprocess, sys
engine = sys.argv[1]
path = 'tests/select/select.browser.test.ts'
HOLD = """  const held = select ? select.shadowRoot!.getAnimations() : [];

  for (const animation of held) {
    animation.pause();
    animation.currentTime = 0;
  }

"""
FIXED = """  const select = element.closest('mx-select');

  if (select) {
    await settleAnimations(select);
  }

  const [x, y] = centerOf(element);
"""
VARIANTS = {
  'with the wait': FIXED.replace("  if (select) {", HOLD + "  if (select) {", 1),
  'without the wait': """  const select = element.closest('mx-select');
""" + HOLD + """  const [x, y] = centerOf(element);

  for (const animation of held) {
    animation.finish();
  }
""",
}
src = open(path).read()
assert src.count(FIXED) == 1
for name, body in VARIANTS.items():
  open(path, 'w').write(src.replace(FIXED, body))
  try:
    out = subprocess.run(['aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', path, '-t', 'should fire them at the option chosen by a press'],
      env={**os.environ, 'MX_TEST_ENGINES': engine}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=900).stdout
  finally:
    open(path, 'w').write(src)
  out = re.sub(r'\x1b\[[0-9;]*m', '', out)
  tests = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
  received = sorted({m for m in re.findall(r'^\+\s+(Apple|Banana|Cherry)\s*$', out, re.M)})
  fired = ', '.join(received) if received else 'Cherry (passed)'
  print(f'{engine} | {name} | {tests[-1] if tests else "no summary"} | fired at: {fired}')
