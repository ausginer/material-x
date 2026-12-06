"""The reviewer's mutations of #572, each one replacement in packages/material-x/src.

Usage: python3 mutations.py <package dir> <name>. It fails when the text to
replace isn't found exactly once.
"""

import sys

M = {
    # T1 to T7 are the implementer's witnesses, as his record names them.
    "T1-no-wait": [("core/utils/useChildren.ts",
        "void customElements.whenDefined(localName).then(read);", "void 0;")],
    "T2-no-leave": [("core/utils/useChildren.ts",
        "leave?.(child, receivers.get(child)!);", "void 0;")],
    "T3-any-element": [("core/utils/useChildren.ts",
        "const next = assigned.filter((element): element is C =>\n      receivers.has(element),\n    );",
        "const next = assigned as C[];")],
    "T4-data-first": [("button-group/connected-button-group.ts",
        "first = moveEnd(first, shown[0], 'group-first');",
        "first = moveEnd(first, shown[0], 'group-first');\n      shown[0]?.setAttribute('data-first', '');")],
    "T4-inline-style": [("button-group/button-group.ts",
        "toggleState(internals(neighbour), state, true);",
        "toggleState(internals(neighbour), state, true);\n        neighbour.style.setProperty('--_interaction-direction-leading', '-1');")],
    "T5-subtree": [("button-group/connected-button-group.ts",
        "observer.observe(member, { attributeFilter: ['hidden'] });",
        "observer.observe(member, { attributeFilter: ['hidden'], subtree: true });"),
        ("button-group/connected-button-group.ts",
        "members.filter((member) => !member.hidden)",
        "members.filter((member) => !member.hidden && !member.querySelector('[hidden]'))")],
    "T6-focus-any": [("button/ButtonCore.ts",
        "target.matches(':focus-visible')", "target.matches(':focus')")],
    "T7-no-text": [("select/option.ts",
        "text.observe(node, { characterData: true });", "void node;")],
    # The reviewer's own.
    "M-ends": [("button-group/connected-button-group.ts",
        "toggleState(internals(next), state, true);", "void next;")],
    "M-pressed": [("button-group/button-group.ts",
        "toggleState(internals(neighbour), state, true);", "void neighbour;")],
    "M-layout": [("navigation/NavigationCore.ts",
        "toggleState(internals(item), HORIZONTAL_STATE, horizontal);\n        },",
        "void item;\n        },"),
        ("navigation/NavigationCore.ts",
        "for (const item of getItems()) {\n          toggleState(internals(item), HORIZONTAL_STATE, horizontal);",
        "for (const item of getItems()) {\n          void item;")],
    "M-split-focus": [("button/styles/split/tokens.ts",
        "`${host} ${PARTS}:state(focus-visible)`", "`${host} ${PARTS}:state(never-matched)`")],
    "M-group-focus": [("button-group/connected-button-group.ts",
        "members.some((member) => member.matches(':state(focus-visible)'))", "false")],
    # The recheck's, at d7c8a0a6b: each removes one fix.
    "R1-any-leave": [("core/utils/useChildren.ts",
        "if (!next.includes(child) && parentOf.get(child) === host) {",
        "if (!next.includes(child)) {")],
    "R2-text-nodes": [("select/option.ts",
        "text.observe(node, {\n          characterData: true,\n          childList: true,\n          subtree: true,\n        });",
        "if (node.nodeType === Node.TEXT_NODE) {\n          text.observe(node, { characterData: true });\n        }")],
}

pkg, name = sys.argv[1], sys.argv[2]
for path, old, new in M[name]:
    full = f"{pkg}/src/{path}"
    text = open(full, encoding="utf-8").read()
    if text.count(old) != 1:
        sys.exit(f"{name}: {path}: found {text.count(old)} times")
    open(full, "w", encoding="utf-8").write(text.replace(old, new))
