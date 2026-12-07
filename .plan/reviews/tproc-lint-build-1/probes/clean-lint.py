# Feature proof of #606: lint targets run alone after `just clean-build`, with nx's cache skipped, unmutated and with
# one of tproc's two overrides narrowed to `^build`. Run from the repository's root: python3 -I <this file>.
# "files changed" is `git status --porcelain` outside project.json, which the mutations edit.
import json, pathlib, re, subprocess
root = pathlib.Path.cwd()
PROJECT = root / 'packages/tproc/project.json'
saved = PROJECT.read_text()
def run(project, target):
    c = subprocess.run(['aube', 'exec', 'just', 'clean-build'], cwd=root, capture_output=True, text=True)
    assert c.returncode == 0, c.stdout[-2000:] + c.stderr[-2000:]
    r = subprocess.run(['aube', 'exec', 'nx', 'run', f'@ydinjs/{project}:{target}', '--skipNxCache', '--outputStyle=static'],
                       cwd=root, capture_output=True, text=True)
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    builds = sorted(set(re.findall(r'nx run (@ydinjs/[\w-]+):build\b', out)))
    errors = sorted(set(re.findall(r'^(\S+:\d+:\d+: error .*)$', out, re.M)))
    changed = subprocess.run(['git', 'status', '--porcelain', '--', '.', ':!packages/tproc/project.json'], cwd=root,
                             capture_output=True, text=True).stdout.strip()
    print(f'{project}:{target}: exit {r.returncode}; builds run: {", ".join(builds)}; files changed: {changed or "none"}', flush=True)
    for e in errors:
        print(f'    {e}', flush=True)
STATES = {
    'unmutated': (None, [('tproc', 'lint'), ('tproc', 'lint:fix'), ('core', 'lint'), ('drag', 'lint')]),
    "M1: tproc's lint override is [\"^build\"]": ('lint', [('tproc', 'lint')]),
    "M2: tproc's lint:fix override is [\"^build\"]": ('lint:fix', [('tproc', 'lint:fix')]),
}
try:
    for name, (target, runs) in STATES.items():
        data = json.loads(saved)
        if target:
            data['targets'][target]['dependsOn'] = ['^build']
        PROJECT.write_text(json.dumps(data, indent=2) + '\n' if target else saved)
        print(f'## {name}', flush=True)
        for p, t in runs:
            run(p, t)
        print(flush=True)
finally:
    PROJECT.write_text(saved)
