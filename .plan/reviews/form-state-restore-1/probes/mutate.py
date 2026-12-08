# Feature proof of #621 (#214 r2): mutations of the repair, each run in the engines and on the files given.
# Run from the repository's root: python3 -I <this file> <engine,...> <state,...> <package> <file> [file ...]
# <package> is material-x or core; the files are relative to it. The sources are restored after each state.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MXS = root / 'packages/material-x/src'
TF = MXS / 'text-field/TextFieldCore.ts'
SL = MXS / 'slider/slider.ts'
CC = MXS / 'core/elements/CheckableCore.ts'
SC = MXS / 'button/SwitchCore.ts'
SE = MXS / 'select/select.ts'
CORE = root / 'packages/core/src/element.ts'
FILES = (TF, SL, CC, SC, SE, CORE)
def at(rev, path):
    return subprocess.run(['git', 'show', f'{rev}:{path.relative_to(root)}'], cwd=root, capture_output=True, text=True, check=True).stdout
OWN = "if (typeof state === 'string' && state.startsWith(prefix)) {"
MUTS = {
  'unmutated': [],
  # Properties 1 and 3, the whole repair: material-x's changed sources as at e2d372ee9.
  'SRC': [(p, None, at('e2d372ee9', p)) for p in (TF, SL, CC, SC, SE)],
  # Property 2: core's element.ts as at e2d372ee9.
  'CORE': [(CORE, None, at('e2d372ee9', CORE))],
  # Property 1's owner check: any string state is restored, its tag name stripped when it has one.
  'TAG': [(TF, OWN + "\n          field.value = state.slice(prefix.length);",
           "if (typeof state === 'string') {\n          field.value = state.startsWith(prefix) ? state.slice(prefix.length) : state;"),
          (SL, OWN + "\n          this.#requested = Number(state.slice(prefix.length));",
           "if (typeof state === 'string') {\n          this.#requested = Number(state.startsWith(prefix) ? state.slice(prefix.length) : state);")],
  # Property 1, the form value written again on every restore: written only when the state is the element's own.
  'REWRITE': [(TF, "          this.#isDirty = true;\n        }\n\n        this.#sync();", "          this.#isDirty = true;\n          this.#sync();\n        }"),
              (SL, "          this.#requested = Number(state.slice(prefix.length));\n        }\n\n        this.#write();",
                   "          this.#requested = Number(state.slice(prefix.length));\n          this.#write();\n        }")],
  # Property 3: the controlled elements' controllers removed.
  'CTL': [(CC, "  use(host, { formStateRestore: writeFormValue });\n", ""),
          (SC, "  use(host, { formStateRestore: writeFormValue });\n", ""),
          (SE, "    use(this, {\n      formStateRestore: () => {\n        innards.setFormValue(selected ? selected.value : null);\n      },\n    });\n", "")],
}
engines, states, package, files = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3], sys.argv[4:]
cwd = root / 'packages' / package
orig = {p: p.read_text() for p in FILES}
def build_core():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=root / 'packages/core', capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
def test(engine):
    r = subprocess.run(['timeout', os.environ.get('MUT_TIMEOUT', '1800'), 'aube', 'exec', 'just', 'test', *files], cwd=cwd,
                       capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    print(f'{engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
core_touched = False
try:
    for name in states:
        for p in FILES: p.write_text(orig[p])
        for p, a, b in MUTS[name]:
            if a is None:
                p.write_text(b)
            else:
                s = p.read_text(); assert s.count(a) == 1, (name, a); p.write_text(s.replace(a, b))
        if package == 'material-x' and any(p == CORE for p, _, _ in MUTS[name]):
            build_core(); core_touched = True
        print(f'## {name}, {package}: {" ".join(files) if len(files) < 4 else f"{len(files)} files"}', flush=True)
        for engine in engines:
            test(engine)
        print(flush=True)
finally:
    for p in FILES: p.write_text(orig[p])
    if core_touched: build_core()
