# Probe for #435's acceptance on #429's branch: the row's menu geometry at the
# entry's first keyframe and after it, reported through a thrown error.
# Run from packages/material-x: python3 <this> <engine>
import os, re, subprocess, sys
engine = sys.argv[1]
path = 'tests/select/select.browser.test.ts'
FIXED = """  const select = element.closest('mx-select');

  if (select) {
    await settleAnimations(select);
  }

  const [x, y] = centerOf(element);
"""
PROBE = """  const select = element.closest('mx-select');
  const held = select ? select.shadowRoot!.getAnimations() : [];

  for (const animation of held) {
    animation.pause();
    animation.currentTime = 0;
  }

  if (select) {
    const menu = select.shadowRoot!.querySelector('.menu')!;
    const options = [...select.querySelectorAll('mx-option')];
    const read = () => {
      const top = menu.getBoundingClientRect().top;
      return options.map((o) => {
        const r = o.getBoundingClientRect();
        return `${o.textContent!.trim()} ${(r.top - top).toFixed(2)}-${(r.bottom - top).toFixed(2)}`;
      }).join(', ');
    };
    const lines = [];
    lines.push(`PROBE animations ${held.map((a) => (a as CSSAnimation).animationName ?? a.constructor.name).join(',')}`);
    lines.push(`PROBE held: ${read()} origin ${getComputedStyle(menu).transformOrigin}`);
    for (const animation of held) {
      animation.finish();
    }
    lines.push(`PROBE final: ${read()}`);
    throw new Error(lines.join(' || '));
  }

  const [x, y] = centerOf(element);
"""
src = open(path).read()
assert src.count(FIXED) == 1
open(path, 'w').write(src.replace(FIXED, PROBE))
try:
  out = subprocess.run(['aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', path, '-t', 'should fire them at the option chosen by a press'],
    env={**os.environ, 'MX_TEST_ENGINES': engine}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=900).stdout
finally:
  open(path, 'w').write(src)
out = re.sub(r'\x1b\[[0-9;]*m', '', out)
for l in out.splitlines():
  if ('PROBE' in l and 'Error' in l) or l.strip().startswith('Tests '):
    print(engine, '|', l.strip())
