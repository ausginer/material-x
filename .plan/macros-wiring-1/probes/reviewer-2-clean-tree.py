# reviewer-2: each project's target, run alone from a clean tree, with and
# without the typecheck entry for the three plugins' builds. Run from the
# repository's root: python3 -I <this file> <target> [unfixed]
# Every package's build is cleaned before each project, and nx's cache is
# skipped, so no build that another task made is there to read.
import json, pathlib, re, subprocess, sys
root = pathlib.Path.cwd()
target = sys.argv[1]
unfixed = 'unfixed' in sys.argv[2:]
PROJECTS = ['box-quad', 'core', 'drag', 'macros', 'material-x', 'mutator', 'site', 'tproc', 'vite-traits-plugin']
ENTRY = {'projects': ['@ydinjs/vite-custom-element-assets', '@ydinjs/vite-traits-plugin', '@ydinjs/macros'], 'target': 'build'}
FILES = [root / 'nx.json', root / 'packages/macros/project.json', root / 'packages/tproc/project.json']
saved = {f: f.read_text() for f in FILES}

def strip(node):
    if isinstance(node, dict):
        return {k: strip(v) for k, v in node.items()}
    if isinstance(node, list):
        return [strip(v) for v in node if v != ENTRY]
    return node

if unfixed:
    for f in FILES:
        f.write_text(json.dumps(strip(json.loads(saved[f])), indent=2) + '\n')
try:
    print(f'## {target}, {"without" if unfixed else "with"} the entry', flush=True)
    for name in PROJECTS:
        c = subprocess.run(['aube', 'exec', 'just', 'clean-build'], cwd=root, capture_output=True, text=True)
        assert c.returncode == 0, c.stdout[-2000:] + c.stderr[-2000:]
        r = subprocess.run(['aube', 'exec', 'nx', 'run', f'@ydinjs/{name}:{target}', '--skipNxCache', '--outputStyle=static'],
                           cwd=root, capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        tasks = sorted(set(re.findall(r'nx run (@ydinjs/[\w-]+:[\w:-]+)', out)))
        errors = sorted(set(re.findall(r'error (TS\d+): (.*)', out)))
        print(f'{name}: exit {r.returncode}; tasks {", ".join(tasks)}', flush=True)
        for code, message in errors[:5]:
            print(f'    {code}: {message}', flush=True)
    print(flush=True)
finally:
    for f, text in saved.items():
        f.write_text(text)
