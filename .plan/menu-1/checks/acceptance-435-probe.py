# Probe for #435's acceptance on #429's branch. `press` holds the select's
# entry animations at their first keyframe, then:
#   "with the wait": settles them before it reads the option's point (the fix);
#   "finished before the press": reads the point, finishes them, presses and releases;
#   "finished between press and release": reads the point, presses, finishes them, releases.
# The row "should fire them at the option chosen by a press" presses Cherry, and
# in a copy of it, Date.
# Run from packages/material-x: python3 <this> <engine> [<option> ...]
import os, re, subprocess, sys
engine = sys.argv[1]
path = 'tests/select/select.browser.test.ts'
FIXED = """  const select = element.closest('mx-select');

  if (select) {
    await settleAnimations(select);
  }

  const [x, y] = centerOf(element);

  await commands.pointerPress(x, y);
  await commands.pointerRelease();
"""
ROW = """    await press(optionNamed(select, 'Cherry'));

    expect(events.map(([, target]) => target)).toEqual([
      optionNamed(select, 'Cherry'),
      optionNamed(select, 'Cherry'),
    ]);"""
HOLD = """  const select = element.closest('mx-select');
  const held = select ? select.shadowRoot!.getAnimations() : [];

  for (const animation of held) {
    animation.pause();
    animation.currentTime = 0;
  }

"""
FINISH = """  for (const animation of held) {
    animation.finish();
  }
"""
VARIANTS = {
  'with the wait': HOLD + """  if (select) {
    await settleAnimations(select);
  }

  const [x, y] = centerOf(element);

  await commands.pointerPress(x, y);
  await commands.pointerRelease();
""",
  'finished before the press': HOLD + """  const [x, y] = centerOf(element);

""" + FINISH + """
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
""",
  'finished between press and release': HOLD + """  const [x, y] = centerOf(element);

  await commands.pointerPress(x, y);
""" + FINISH + """
  await commands.pointerRelease();
""",
}
src = open(path).read()
assert src.count(FIXED) == 1 and src.count(ROW) == 1
for target in (sys.argv[2:] or ['Cherry', 'Date']):
  for name, body in VARIANTS.items():
    text = src.replace(FIXED, body).replace(ROW, ROW.replace("'Cherry'", f"'{target}'"))
    open(path, 'w').write(text)
    try:
      out = subprocess.run(['aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', path, '-t', 'should fire them at the option chosen by a press'],
        env={**os.environ, 'MX_TEST_ENGINES': engine}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=900).stdout
    finally:
      open(path, 'w').write(src)
    out = re.sub(r'\x1b\[[0-9;]*m', '', out)
    tests = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
    if tests and 'failed' in tests[-1]:
      i = out.find('- Expected')
      j = out.find('❯', i)
      block = out[i:j].split('\n')[2:]
      names = [n for l in block if l.strip().startswith('+') for n in re.findall(r'\b(Apple|Banana|Cherry|Date|Elderberry)\b', l)]
      fired = ', '.join(dict.fromkeys(names)) if names else 'nothing'
    else:
      fired = target + ' (passed)'
    print(f'{engine} | presses {target} | {name} | {tests[-1] if tests else "no summary"} | fired at: {fired}', flush=True)
