# #592's rows under the feature proof's mutations of place() (#608): the
# plugin's whole suite, unmutated and under m1, m2 and m3, as
# .plan/reviews/part-error-place-1/probes/run.sh writes them. Run from the
# repository's root: python3 -I <this file>
import pathlib, re, subprocess
root = pathlib.Path.cwd()
pkg = root / 'packages/vite-traits-plugin'
SRC = pkg / 'src/plugin.ts'
EDITS = {
  'unmutated': None,
  'm1: no mapping': ('  if (magic) {\n    // Each segment', '  if (false as boolean) {\n    // Each segment'),
  "m2: the line is mapped and the column isn't": ('      column = segment[3]! + column - segment[0]!;\n', ''),
  "m3: the line's first segment": ('.mappings[line]?.findLast(([start]) => start! <= column);', '.mappings[line]?.[0];'),
}
src = SRC.read_text()
try:
    for label, edit in EDITS.items():
        if edit:
            assert src.count(edit[0]) == 1, label
            SRC.write_text(src.replace(*edit))
        else:
            SRC.write_text(src)
        r = subprocess.run(['aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', '--reporter=verbose'], cwd=pkg, capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
        print(f'== {label}: {summ[-1] if summ else "no summary"}', flush=True)
        for l in sorted(set(re.sub(r' [0-9]+ms$', '', l.strip()).split(' > ')[-1] for l in out.splitlines() if re.match(r'^\s+×\s', l))):
            print(f'    {l}', flush=True)
finally:
    SRC.write_text(src)
