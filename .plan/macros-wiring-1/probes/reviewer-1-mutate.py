# reviewer-1: the witness that the shared Node test projects expand @bind,
# unmutated and with the projects' macros() removed. Run from the repository's
# root: python3 -I <this file>
import pathlib, re, subprocess
root = pathlib.Path.cwd()
CONFIG = root / '.scripts/vitest-config.ts'
OLD = 'return mergeConfig(createTestBaseConfig(root), { plugins: [macros()] });'
NEW = 'return createTestBaseConfig(root);'

def run(label):
    r = subprocess.run(['aube', 'exec', 'vitest', 'run', '--project', 'repo', '.scripts/macros.node.test.ts'],
                       cwd=root, capture_output=True, text=True)
    out = r.stdout + r.stderr
    keep = [l.strip() for l in out.splitlines()
            if re.match(r'^\s*(Tests|Test Files)\s+\d', l) or 'SyntaxError' in l or re.match(r'^\s+[×✓]\s', l)]
    print(f'## {label}\nexit {r.returncode}', flush=True)
    for line in dict.fromkeys(keep):
        print(f'    {line}', flush=True)
    print(flush=True)

src = CONFIG.read_text()
assert src.count(OLD) == 1
run('unmutated')
CONFIG.write_text(src.replace(OLD, NEW))
try:
    run("the Node projects' macros() removed")
finally:
    CONFIG.write_text(src)
