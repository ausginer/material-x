import sys
SRC = '/workspaces/worktrees/h/packages/material-x/src/badge/'
M = {
 'M1': ('badge.ts', "    new MutationObserver(updateVariant).observe(this, TEXT_OBSERVER_OPTIONS);\n", ""),
 'M2': ('badge.ts', "  characterData: true,\n", ""),
 'M3': ('badge.ts', "    // An element that upgrades after its markup already has its text.\n    updateVariant();\n", ""),
 'M4': ('badge.ts', "        slot.ariaHidden = newValue == null ? null : 'true';\n", ""),
 'M5': ('styles/main.styles.css', "slot {\n  display: inline;\n", "slot {\n"),
 'M14': ('styles/main.styles.css', "  text-box: trim-both cap alphabetic;\n", ""),
 'M6': ('styles/main.styles.css', "    outline: 1px solid CanvasText;\n    outline-offset: -1px;\n", ""),
 'M7': ('styles/main.styles.css', "  letter-spacing: var(--_large-label-text-tracking);\n  white-space: nowrap;\n", "  letter-spacing: var(--_large-label-text-tracking);\n"),
 'M8': ('styles/main.styles.css', "  inline-size: var(--_size);\n  block-size: var(--_size);\n", ""),
 'M9': ('styles/main.styles.css', "  vertical-align: middle;\n}\n", "  vertical-align: middle;\n  position: relative;\n  inset-block-start: -4px;\n}\n"),
 'M10': ('styles/main.styles.css', "  padding-inline: 4px;\n", ""),
 'M11': ('styles/main.styles.css', "var(--md-badge-color, var(--_color))", "var(--_color)"),
 'M13': ('styles/main.styles.css', "  font-family: var(--_large-label-text-font);\n", ""),
 'M12': ('badge.ts', "        label.textContent = newValue;\n", ""),
}
f, old, new = M[sys.argv[1]]
p = SRC + f
s = open(p).read()
assert s.count(old) == 1, (sys.argv[1], s.count(old))
open(p, 'w').write(s.replace(old, new))
