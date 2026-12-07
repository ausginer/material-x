# Recheck of #596's reviewer-2: each project's target run alone after every package's build is cleaned, nx's cache
# skipped. Run from the repository's root: python3 -I <this file>
import json, pathlib, re, subprocess
root = pathlib.Path.cwd()
ENTRY = {'projects': ['@ydinjs/vite-custom-element-assets', '@ydinjs/vite-traits-plugin', '@ydinjs/macros'], 'target': 'build'}
FILES = [root / 'nx.json', root / 'packages/macros/project.json', root / 'packages/tproc/project.json']
ALL = ['@ydinjs/box-quad', '@ydinjs/core', '@ydinjs/drag', '@ydinjs/macros', '@ydinjs/material-x', '@ydinjs/mutator',
       '@ydinjs/site', '@ydinjs/tproc', '@ydinjs/vite-traits-plugin', '@ydinjs/vite-custom-element-assets',
       'size-limit-preset-rolldown']
RUNS = [('typecheck', p, False) for p in ALL] + [
    ('typecheck', '@ydinjs/vite-traits-plugin', True), ('typecheck', '@ydinjs/mutator', True),
    ('lint', '@ydinjs/tproc', False), ('lint', '@ydinjs/drag', False)]

def strip(node):
    if isinstance(node, dict):
        return {k: strip(v) for k, v in node.items()}
    if isinstance(node, list):
        return [strip(v) for v in node if v != ENTRY]
    return node

saved = {f: f.read_text() for f in FILES}
try:
    for target, project, unfixed in RUNS:
        for f in FILES:
            f.write_text(json.dumps(strip(json.loads(saved[f])), indent=2) + '\n' if unfixed else saved[f])
        c = subprocess.run(['aube', 'exec', 'just', 'clean-build'], cwd=root, capture_output=True, text=True)
        assert c.returncode == 0, c.stdout[-2000:] + c.stderr[-2000:]
        r = subprocess.run(['aube', 'exec', 'nx', 'run', f'{project}:{target}', '--skipNxCache', '--outputStyle=static'],
                           cwd=root, capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        tasks = sorted(set(re.findall(r'nx run ((?:@ydinjs/)?[\w-]+:[\w:-]+)', out)))
        errors = sorted(set(re.findall(r'error\s+(TS\d+: .*|\S+\s+.*no-unsafe.*)', out)))
        lintErr = sorted(set(re.findall(r'^\s+\d+:\d+\s+error\s+(.*)$', out, re.M)))
        print(f'{target} {project}{" without the entry" if unfixed else ""}: exit {r.returncode}; tasks {", ".join(tasks)}', flush=True)
        for e in (errors + lintErr)[:4]:
            print(f'    {e.strip()}', flush=True)
finally:
    for f, text in saved.items():
        f.write_text(text)
