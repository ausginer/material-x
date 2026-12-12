# Review mutations for #713's feature proof. Usage: mutate.py <root> <id> apply|list
import sys, pathlib
S = 'packages/material-x/src/tabs/'
T = 'tests/tabs/'
M = {
 'M1': (S+'tab.ts', "button.ariaControlsElements = panel ? [panel] : null;", "void panel;", [T+'tabs.browser.test.ts']),
 'M2': (S+'TabCore.ts', "  parts.set(host, part);", "  target.addEventListener('click', () => host.toggleAttribute('selected', true));\n  parts.set(host, part);", [T+'tabs.browser.test.ts']),
 'M3': (S+'TabsCore.ts', "  return getItems;\n}", "  host.addEventListener('focusin', (event) => {\n    const t = event.target as Element;\n    if (parts.has(t)) t.toggleAttribute('selected', true);\n  });\n  return getItems;\n}", [T+'tabs.browser.test.ts', T+'link-tabs.browser.test.ts']),
 'M4': (S+'TabsCore.ts', "getCurrent: (current) => current.find((item) => item.selected),", "getCurrent: () => undefined,", [T+'tabs.browser.test.ts', T+'link-tabs.browser.test.ts']),
 'M5': (S+'TabCore.ts', "      toggleState(innards, 'indicator-motion', !motion);\n      toggleState(innards, 'indicator-motion-again', motion);", "      indicator.animate([{ transform: `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})` }, { transform: 'none' }], { duration: 350, easing: 'ease' });", [T+'tabs-reduced-motion.browser.test.ts']),
 'M6': (S+'TabsCore.ts', "    const view = bar.getBoundingClientRect();", "    (item as unknown as HTMLElement).shadowRoot!.querySelector('.host')!.scrollIntoView();\n    return;\n    const view = bar.getBoundingClientRect();", [T+'tabs-reduced-motion.browser.test.ts']),
 'M7': (S+'styles/tab/main.styles.css', "    background-color: CanvasText;", "", [T+'tabs-reduced-motion.browser.test.ts']),
 'M8': (S+'styles/tab/main.styles.css', "100% - 2 * var(--_active-indicator-inset)", "100%", [T+'tabs.spec.browser.test.ts']),
 'M9': (S+'styles/panel/main.styles.css', "  display: none;", "", [T+'tabs.browser.test.ts']),
 'M10': (S+'tab-panel.ts', "innards.ariaLabelledByElements = tab ? [tab] : null;", "void tab;", [T+'tabs.browser.test.ts', 'tests/axe.browser.test.ts']),
 'M11a': (S+'styles/bar/main.styles.css', "  scrollbar-width: none;\n", "", [T+'tabs.spec.browser.test.ts']),
 'M11b': (S+'styles/bar/main.styles.css', "  &::-webkit-scrollbar {\n    display: none;\n  }\n", "", [T+'tabs.spec.browser.test.ts']),
 'M12a': (S+'styles/tab/main.styles.css', "    --_ripple-opacity: var(--_pressed-layer-opacity);\n", "", [T+'tabs.spec.browser.test.ts']),
 'M12b': (S+'styles/tab/main.styles.css', ".host:focus-visible > .ripple::before {", ".host:focus-visible > .ripple::before:not(*) {", [T+'tabs.spec.browser.test.ts']),
 'M11c': (S+'styles/bar/main.styles.css', "  scrollbar-width: none;\n\n  &::-webkit-scrollbar {\n    display: none;\n  }\n", "", [T+'tabs.spec.browser.test.ts']),
 'M12c': (S+'styles/tab/main.styles.css', "  opacity: var(--_focus-layer-opacity);\n", "", [T+'tabs.spec.browser.test.ts']),
 'M14': (S+'TabsCore.ts', "      part.setTabStop(true);", "", ['tests/parent-child.browser.test.ts', 'tests/parent-child-sequences.browser.test.ts']),
 'M15': (S+'TabsCore.ts', "      toggleState(innards, SECONDARY_STATE, secondary);\n      toggleState(innards, SCROLLABLE_STATE, scrollable);\n      part.onSelectedChange", "      part.onSelectedChange", ['tests/parent-child.browser.test.ts', 'tests/parent-child-sequences.browser.test.ts']),
 'M16': (S+'link-tab.ts', "setOwnARIA(anchor, 'aria-current', selected ? 'page' : null);", "void selected;", [T+'link-tabs.browser.test.ts']),
 'M17': (S+'tabs.ts', "!!tab?.selected", "!!tab", [T+'tabs.browser.test.ts']),
 'M18': (S+'TabsCore.ts', "bar.scrollLeft += Math.floor(left - view.left);", "bar.scrollLeft += left - view.left;", [T+'tabs-reduced-motion.browser.test.ts']),
 'M19': (S+'TabsCore.ts', "      bar.scrollLeft += Math.ceil(\n        Math.min(right - view.right, left - view.left),\n      );", "      bar.scrollLeft += Math.min(right - view.right, left - view.left);", [T+'tabs-reduced-motion.browser.test.ts']),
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
