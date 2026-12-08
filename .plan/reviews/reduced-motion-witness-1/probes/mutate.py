# Feature proof of #643 (#630 r0): mutations, each run in the engines given.
# Run from the repository's root after `aube install`:
#   python3 -I <this file> <engine,...> <state,...> [-t <pattern>]
# Each state runs the three files of the unit in material-x's browser project. The files are restored at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
USECORE = MX / 'src/core/utils/useCore.ts'
SELECT = MX / 'tests/select/select-motion.browser.test.ts'
FILES = ['tests/select/select-motion.browser.test.ts', 'tests/navigation/navigation-item-reduced-motion.browser.test.ts',
         'tests/navigation/navigation-rail-reduced-motion.browser.test.ts']
orig = {p: p.read_text() for p in (USECORE, SELECT)}
REPAIR = "    hostSheet.insertRule(':host{}');\n    hostSheet.deleteRule(0);\n"
def main_order(s):
    # The two plain rows moved back before the #401 rows, as on main.
    start = s.index("  it('should open with no duration', async () => {")
    end = s.rindex('});\n')
    plain, s = s[start:end], s[:start].rstrip('\n') + '\n' + s[end:]
    head = "describe('mx-select reduced motion', () => {\n"
    assert s.count(head) == 1
    return s.replace(head, head + plain.rstrip('\n') + '\n\n')
def norepair(s):
    assert s.count(REPAIR) == 1
    return s.replace(REPAIR, '')
MUTS = {
  'unmutated': {},
  # #401's repair removed: useCore.ts without the rule that it inserts into the host sheet and deletes.
  'NOREPAIR': {USECORE: norepair},
  # The same, with the select's rows in main's order: the two plain rows first.
  'NOREPAIR+ORDER': {USECORE: norepair, SELECT: main_order},
}
args = sys.argv[1:]
engines, states, extra = args[0].split(','), args[1].split(','), args[2:]
def test(engine):
    r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', '--project', 'browser*', '--reporter=verbose', *FILES, *extra],
                       cwd=MX, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    print(f'  {engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
    for l in out.splitlines():
        m = re.match(r'^\s+([✓×↓])\s\|[^|]*\|\s(\S+?)\.browser\.test\.ts:\d+ > [^>]*> (.*?)(?: \d+ms)?$', l)
        if m: print(f'    {m.group(1)} {m.group(2).split("/")[-1]}: {m.group(3)}', flush=True)
    for l in out.splitlines():
        if re.match(r'^[+-]\s+"(arrow|menu)', l) or re.match(r'^AssertionError', l):
            print(f'      {l.strip()}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
try:
    for name in states:
        for p in orig: p.write_text(orig[p])
        for p, f in MUTS[name].items(): p.write_text(f(orig[p]))
        print(f'## {name}{" " + " ".join(extra) if extra else ""}', flush=True)
        for engine in engines:
            test(engine)
        print(flush=True)
finally:
    for p in orig: p.write_text(orig[p])
