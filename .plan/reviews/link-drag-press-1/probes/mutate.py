"""#726 review mutations of press.ts: `mutate.py list`, `mutate.py <name>`."""
import subprocess, sys
from pathlib import Path
ROOT = Path('/workspaces/worktrees/d')
P = ROOT / 'packages/material-x/src/core/animations/press/press.ts'
LISTENER_HEAD = "  target.addEventListener('dragstart', (event) => {"
M = {
 # The module at #721's head: no dragstart listener.
 'M0-base': None,
 'M1-end-at-dragend': [(LISTENER_HEAD, "  target.addEventListener('dragend', (event) => {")],
 'M2-every-dragstart': [("      if (!event.defaultPrevented && pointerId === id) {\n        forget();\n        stop('pointer');\n      }\n    });",
                          "    });\n    forget();\n    stop('pointer');")],
 'M3-on-document': [(LISTENER_HEAD, "  host.ownerDocument.addEventListener('dragstart', (event) => {")],
 'M4-listeners-left': [("      if (!event.defaultPrevented && pointerId === id) {\n        forget();", "      if (!event.defaultPrevented && pointerId === id) {\n        pointerId = undefined;")],
 'M5-touch-delay-kept': [("      if (!event.defaultPrevented && pointerId === id) {\n        forget();", "      if (!event.defaultPrevented && pointerId === id) {\n        releasePointer();")],
}
name = sys.argv[1]
if name == 'list':
    print(' '.join(M)); sys.exit()
if M[name] is None:
    subprocess.run(['git', '-C', str(ROOT), 'checkout', '49256110c', '--', str(P)], check=True)
    subprocess.run(['git', '-C', str(ROOT), 'reset', '-q', '--', str(P)], check=True)
    print('applied', name); sys.exit()
s = P.read_text()
for a, b in M[name]:
    if s.count(a) != 1:
        sys.exit(f'{name}: count {s.count(a)}')
    s = s.replace(a, b)
P.write_text(s)
print('applied', name)
