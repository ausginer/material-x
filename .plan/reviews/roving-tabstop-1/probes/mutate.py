# Feature proof of #595: mutations, each in Chromium, Firefox and WebKit.
# Run from the repository's root: python3 -I <this file> [names...]
import re, subprocess, sys, pathlib
root = pathlib.Path.cwd()
CORE = 'packages/core/src/controllers/useRovingTabindex.ts'
GROUP = 'packages/material-x/src/button-group/connected-button-group.ts'
BUTTON = 'packages/material-x/src/button/ButtonCore.ts'
CORE_ROWS = ('packages/core', ['tests/controllers/useRovingTabindex.browser.test.ts'])
MX_ROWS = ('packages/material-x', ['tests/button-group', 'tests/slotted-content.browser.test.ts', 'tests/parent-child.browser.test.ts'])
MUTS = {
  'M1': ('the group gives no applyTabStop, so the controller writes tabIndex', [(GROUP,
      '      applyTabStop(member, isTabStop) {\n        if (members.includes(member)) {\n          groupMembers.get(member)!.setTabStop!(isTabStop);\n        }\n      },\n', '')],
      [MX_ROWS]),
  'M2': ('the controller writes tabIndex as well as calling the function', [(CORE,
      '      this.#applyTabStop(item, item === target);\n',
      '      item.tabIndex = item === target ? 0 : -1;\n      this.#applyTabStop(item, item === target);\n')],
      [CORE_ROWS, MX_ROWS]),
  'M3': ('at each read, the controller calls the function with false for each element of its last read that the read no longer finds', [(CORE,
      '  set value(value: readonly T[]) {\n    this.#items = value;\n',
      '  set value(value: readonly T[]) {\n    for (const item of this.#items) {\n      if (!value.includes(item)) {\n        this.#applyTabStop(item, false);\n      }\n    }\n    this.#items = value;\n')],
      [CORE_ROWS, MX_ROWS]),
  'R1': ("the group's guard removed: it applies the tab stop to any item", [(GROUP,
      '        if (members.includes(member)) {\n          groupMembers.get(member)!.setTabStop!(isTabStop);\n        }\n',
      '        groupMembers.get(member)!.setTabStop!(isTabStop);\n')],
      [MX_ROWS]),
  'R2': ("the group's update doesn't choose the tab stop again", [(GROUP,
      '      updateTabStop();\n    });\n', '    });\n')],
      [MX_ROWS]),
  'R3': ("a member's leave doesn't put it back in the tab order", [(BUTTON,
      '      setTabStop?.(true);\n', '')],
      [MX_ROWS]),
}
names = sys.argv[1:] or list(MUTS)
for name in names:
    desc, edits, suites = MUTS[name]
    saved = {}
    for path, old, new in edits:
        p = root / path
        saved.setdefault(p, p.read_text())
        src = p.read_text()
        assert src.count(old) == 1, (name, path)
        p.write_text(src.replace(old, new))
    try:
        if any('packages/core/src' in e[0] for e in edits):
            b = subprocess.run(['aube', 'exec', 'nx', 'run', '@ydinjs/core:build', '--skipNxCache'], cwd=root, capture_output=True, text=True)
            assert b.returncode == 0, b.stdout[-2000:]
        print(f'## {name}: {desc}', flush=True)
        for engine in ['chromium', 'firefox', 'webkit']:
            for pkg, files in suites:
                r = subprocess.run(['timeout', '900', 'aube', 'exec', 'just', 'test', *files], cwd=root / pkg,
                                   capture_output=True, text=True, env={**__import__('os').environ, 'MX_TEST_ENGINES': engine})
                out = r.stdout + r.stderr
                summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
                fails = sorted(set(l.strip() for l in out.splitlines() if re.match(r'^\s+×\s', l)))
                print(f'{engine} {pkg.split("/")[1]}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
                for f in fails:
                    print(f'    {re.sub(r" [0-9]+ms$", "", f)}', flush=True)
                if r.returncode and not summ:
                    print('\n'.join(out.splitlines()[-15:]), flush=True)
        print(flush=True)
    finally:
        for p, src in saved.items():
            p.write_text(src)
        if any('packages/core/src' in e[0] for e in edits):
            subprocess.run(['aube', 'exec', 'nx', 'run', '@ydinjs/core:build', '--skipNxCache'], cwd=root, capture_output=True, text=True)
