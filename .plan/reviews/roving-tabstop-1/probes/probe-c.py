# Probe C (guard.browser.test.ts) unmutated, under R1 and under R2, in the three engines.
# Run from the repository's root: python3 -I <this file> <probe file>
import os, re, subprocess, sys, pathlib
root = pathlib.Path.cwd()
GROUP = root / 'packages/material-x/src/button-group/connected-button-group.ts'
MUTS = {
  'unmutated': None,
  'R1': ('        if (members.includes(member)) {\n          groupMembers.get(member)!.setTabStop!(isTabStop);\n        }\n',
         '        groupMembers.get(member)!.setTabStop!(isTabStop);\n'),
  'R2': ('      updateTabStop();\n    });\n', '    });\n'),
}
probe = root / 'packages/material-x/tests/button-group/zz-probe-guard.browser.test.ts'
probe.write_text(pathlib.Path(sys.argv[1]).read_text())
try:
    for name, edit in MUTS.items():
        src = GROUP.read_text()
        if edit:
            assert src.count(edit[0]) == 1
            GROUP.write_text(src.replace(edit[0], edit[1]))
        try:
            for engine in ['chromium', 'firefox', 'webkit']:
                r = subprocess.run(['timeout', '300', 'aube', 'exec', 'just', 'test', str(probe.relative_to(root / 'packages/material-x'))],
                                   cwd=root / 'packages/material-x', capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
                out = r.stdout + r.stderr
                lines = re.findall(r'^\s+"((?:initial|A first|B first)[^"]*)",?$', out, re.M)
                print(f'## {name}, {engine}', flush=True)
                for l in lines: print('  ' + l, flush=True)
                if not lines: print('\n'.join(out.splitlines()[-20:]), flush=True)
        finally:
            GROUP.write_text(src)
finally:
    probe.unlink()
