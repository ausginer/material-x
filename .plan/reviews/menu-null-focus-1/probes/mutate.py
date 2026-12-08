# Feature proof of #644 (#636 r0): NULLREL, run in the engines given, on menu.browser and select.browser.
# Run from the repository's root after `aube install`: python3 -I <this file> <engine,...> <state,...>
# menu.ts is restored at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
MENU = MX / 'src/menu/menu.ts'
FILES = ['tests/menu/menu.browser.test.ts', 'tests/select/select.browser.test.ts']
MUTS = {
  'unmutated': [],
  # RD-147 property 3: focus that moves to no element closes the menu too, as in #631's feature proof.
  'NULLREL': [("leaving = relatedTarget !== null;", "leaving = true;")],
}
orig = MENU.read_text()
engines, states = sys.argv[1].split(','), sys.argv[2].split(',')
try:
    for name in states:
        s = orig
        for a, b in MUTS[name]:
            assert s.count(a) == 1; s = s.replace(a, b)
        MENU.write_text(s)
        print(f'## {name}', flush=True)
        for engine in engines:
            r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', '--project', 'browser*', '--reporter=verbose', *FILES],
                               cwd=MX, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
            out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
            summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
            print(f'  {engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
            for l in out.splitlines():
                m = re.match(r'^\s+×\s\|[^|]*\|\s(\S+?)\.browser\.test\.ts:\d+ > (.*?)(?: \d+ms)?$', l)
                if m: print(f'    × {m.group(1).split("/")[-1]}: {m.group(2)}', flush=True)
                if re.match(r'^AssertionError', l): print(f'      {l.strip()}', flush=True)
            for l in out.splitlines():
                m = re.match(r'^\s+✓\s\|[^|]*\|\s\S+?menu\.browser\.test\.ts:\d+ > (.*no element.*?)(?: \d+ms)?$', l)
                if m: print(f'    ✓ menu: {m.group(1)}', flush=True)
            if not summ: print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
        print(flush=True)
finally:
    MENU.write_text(orig)
