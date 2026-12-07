# #601's witness: tproc's lint and lint:fix, each run alone after every
# package's build is cleaned, with nx's cache skipped, with tproc's own build
# among their dependencies and without it. Run from the repository's root:
# python3 -I <this file>. "files changed" leaves out project.json, which the probe edits.
import json, pathlib, re, subprocess
root = pathlib.Path.cwd()
PROJECT = root / 'packages/tproc/project.json'
saved = PROJECT.read_text()

def run(label):
    print(f'## {label}', flush=True)
    for target in ['lint', 'lint:fix']:
        c = subprocess.run(['aube', 'exec', 'just', 'clean-build'], cwd=root, capture_output=True, text=True)
        assert c.returncode == 0, c.stdout[-2000:] + c.stderr[-2000:]
        r = subprocess.run(['aube', 'exec', 'nx', 'run', f'@ydinjs/tproc:{target}', '--skipNxCache', '--outputStyle=static'],
                           cwd=root, capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        tasks = sorted(set(re.findall(r'nx run (@ydinjs/[\w-]+:[\w:-]+)', out)))
        errors = sorted(set(re.findall(r'^(\S+:\d+:\d+: error .*)$', out, re.M)))
        changed = subprocess.run(['git', 'status', '--porcelain', '--', 'packages/tproc', ':!packages/tproc/project.json'], cwd=root,
                                 capture_output=True, text=True).stdout.strip()
        print(f'{target}: exit {r.returncode}; tasks {", ".join(tasks)}; files changed: {changed or "none"}', flush=True)
        for e in errors:
            print(f'    {e}', flush=True)
    print(flush=True)

try:
    data = json.loads(saved)
    # Only the lint overrides go: #596's typecheck target stays.
    for target in ['lint', 'lint:fix']:
        data['targets'].pop(target)
    PROJECT.write_text(json.dumps(data, indent=2) + '\n')
    run("without tproc's own build")
    PROJECT.write_text(saved)
    run("with tproc's own build")
finally:
    PROJECT.write_text(saved)
