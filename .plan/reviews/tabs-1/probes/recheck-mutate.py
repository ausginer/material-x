# Recheck mutations for #713 at 7d4a3ce9d. Usage: recheck-mutate.py <root> <id> apply|path|files
import sys, pathlib
S = 'packages/material-x/src/tabs/'
T = 'tests/tabs/'
RM = T + 'tabs-reduced-motion.browser.test.ts'
SP = T + 'tabs.spec.browser.test.ts'
M = {
 # reviewer-1
 'R1a': (S+'TabCore.ts', "  indicator.addEventListener('animationend', endMotion);\n  indicator.addEventListener('animationcancel', endMotion);\n", "  void endMotion;\n", [RM]),
 'R1b': (S+'TabCore.ts', "  indicator.addEventListener('animationend', endMotion);\n", "", [RM]),
 'R1c': (S+'TabCore.ts', "  indicator.addEventListener('animationcancel', endMotion);\n", "", [RM]),
 # reviewer-2 / 531-Q2
 'R2a': (S+'styles/tab/main.styles.css', "  position: relative;\n  z-index: 1;\n  grid-area", "  grid-area", [SP, RM]),
 'R2b': (S+'styles/tab/main.styles.css', "  z-index: 1;\n  grid-area", "  grid-area", [SP, RM]),
 'R2c': (S+'styles/tab/main.styles.css', "  position: relative;\n  z-index: 1;\n  grid-area", "  z-index: 1;\n  grid-area", [SP, RM]),
 # reviewer-3
 'R3': (S+'styles/bar/main.styles.css', "  scrollbar-width: none;\n", "", [SP]),
}
root, mid, op = sys.argv[1], sys.argv[2], sys.argv[3]
f, old, new, files = M[mid]
if op == 'files':
    print(' '.join(files)); sys.exit()
if op == 'path':
    print(f); sys.exit()
p = pathlib.Path(root) / f
s = p.read_text()
assert s.count(old) == 1, (mid, s.count(old))
p.write_text(s.replace(old, new))
