# Feature proof of #649 (#648 r1): mutations of .scripts/exact-versions.ts, each run on its node test.
# Run from the repository's root after `aube install`: python3 -I <this file> <state,...>
# The script is restored at the end.
import re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
CHECK = root / '.scripts/exact-versions.ts'
MUTS = {
  'unmutated': [],
  # A `catalog:` reference passes whatever the catalog holds.
  'CATALOG': [("? !Object.hasOwn(catalog, name) || !isExact(catalog[name]!)", "? false")],
  # optionalDependencies aren't read.
  'NOOPTIONAL': [("  'optionalDependencies',\n] as const;", "] as const;")],
  # The root's overrides aren't read.
  'NOOVERRIDES': [("    ...refuse('package.json', 'overrides', rootManifest.overrides),\n", "")],
  # The root's catalog entries aren't read.
  'NOCATALOG': [("    ...refuse('package.json', 'aube.catalog', catalog),\n", "")],
  # Only the root manifest is read.
  'ROOTONLY': [("    ...[['package.json', rootManifest] as const, ...workspaceManifests].flatMap(",
                "    ...[['package.json', rootManifest] as const].flatMap(")],
  # peerDependencies are read too.
  'PEERS': [("  'optionalDependencies',\n] as const;", "  'optionalDependencies',\n  'peerDependencies',\n] as const;")],
  # An npm alias is read whole, as a version.
  'ALIAS': [("      specifier.startsWith(NPM_ALIAS)\n        ? specifier.slice(specifier.lastIndexOf('@') + 1)\n        : specifier,",
             "      specifier,")],
  # Every package.json under the workspaces' directories is read, a fixture's included.
  'DEEP': [("posix.join(pattern, 'package.json')", "posix.join(pattern, '**', 'package.json')")],
}
orig = CHECK.read_text()
try:
    for name in sys.argv[1].split(','):
        s = orig
        for a, b in MUTS[name]:
            assert s.count(a) == 1, (name, a); s = s.replace(a, b)
        CHECK.write_text(s)
        r = subprocess.run(['timeout', '300', 'aube', 'exec', 'vitest', 'run', '--project', 'repo', '--reporter=verbose',
                            '.scripts/exact-versions.node.test.ts'], cwd=root, capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
        print(f'## {name}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
        for l in out.splitlines():
            m = re.match(r'^\s+×\s.*> (should .*?)(?: \d+ms)?$', l)
            if m: print(f'    × {m.group(1)}', flush=True)
        if not summ: print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
finally:
    CHECK.write_text(orig)
