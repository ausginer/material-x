# The second recheck's mutations of #580's fix of `recheck-1` at 32173a9cf:
# each changes src/plugin.ts, runs the build rows of parts.node.test.ts, and
# restores the file. Run from a clean `src`:
# `python3 .plan/reviews/template-parts-1/probes/recheck-2-mutate.py`.
import os, re, subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[4] / 'packages/vite-traits-plugin')
P = 'src/plugin.ts'
M = [
    ("m12 again: a misuse in another module reported through the class's module's path",
     "          error.id !== undefined &&\n          error.id !== cleanId\n",
     "          false\n"),
    ("R1: the column counted from 0",
     "return `${file}:${lines.length}:${lines.at(-1)!.length + 1}`;",
     "return `${file}:${lines.length}:${lines.at(-1)!.length}`;"),
]
original = Path(P).read_text()
for name, old, new in M:
    try:
        assert original.count(old) == 1, name
        Path(P).write_text(original.replace(old, new))
        r = subprocess.run(['timeout', '600', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts',
                            'tests/parts.node.test.ts', '-t', 'in a build'], capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        failed = sorted(set(re.findall(r'^\s+×\s+(.*?)(?:\s+\d+ms)?$', out, re.M)))
        summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
        print(f"{name} -> {summary[-1].strip() if summary else 'no summary'}")
        for t in failed:
            print('   ×', t)
    finally:
        Path(P).write_text(original)
