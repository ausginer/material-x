# Feature proof of #631 (#553 r2, RD-147): mutations of packages/material-x/src/menu/menu.ts, each run in the
# engines and on the files given. Run from the repository's root: python3 -I <this file> <engine,...> <state,...> <file> ...
# The files are relative to packages/material-x. menu.ts is restored after each state, and at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
MENU = MX / 'src/menu/menu.ts'
BEFORE = subprocess.run(['git', 'show', '614c22266:packages/material-x/src/menu/menu.ts'], cwd=root,
                        capture_output=True, text=True, check=True).stdout
MUTS = {
  'unmutated': [],
  # Properties 1 and 2: menu.ts as at 614c22266, with the window's capturing listener and the walk.
  'MAIN': 'before',
  # Property 3: no focusin listener, so every focusout with a relatedTarget closes the menu (the implementer's (b)).
  'NOFOCUSIN': [("      focusin: () => {\n        leaving = false;\n      },\n", "")],
  # Property 3: focus that moves to no element closes the menu too.
  'NULLREL': [("leaving = relatedTarget !== null;", "leaving = true;")],
  # Property 2: the host's listener in the capture phase, not in bubbling.
  'CAPTURE': [("      click: onClick,\n", ""),
              ("    useEvents(this, {\n", "    this.addEventListener('click', onClick, true);\n    useEvents(this, {\n")],
  # Property 2: a cancelled click closes the menu too.
  'NODEFAULT': [("if (!event.defaultPrevented && this.matches(':popover-open')) {", "if (this.matches(':popover-open')) {")],
}
engines, states, files = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:]
orig = MENU.read_text()
def test(engine):
    r = subprocess.run(['timeout', '1200', 'aube', 'exec', 'just', 'test', *files], cwd=MX, capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    print(f'{engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
try:
    for name in states:
        MENU.write_text(orig)
        if MUTS[name] == 'before':
            MENU.write_text(BEFORE)
        else:
            for a, b in MUTS[name]:
                s = MENU.read_text(); assert s.count(a) == 1, (name, a); MENU.write_text(s.replace(a, b))
        print(f'## {name}: {" ".join(files) if len(files) < 4 else f"{len(files)} files"}', flush=True)
        for engine in engines:
            test(engine)
        print(flush=True)
finally:
    MENU.write_text(orig)
