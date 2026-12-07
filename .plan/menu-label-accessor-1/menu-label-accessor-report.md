# The menu reads its items' labels through an accessor that no entry exports: the report

**Implemented 2026-12-06 by the implementer, on `material-x/menu-label-accessor-1`,** on the coordinator's task for #573 r0, from `d7c9010ae`. It implements the menu's part of [`repo:RD-125`](../decisions/RD-125.md) property 5 in the form that #572 gave `mx-option`'s accessor. The witnesses are in [`witnesses.txt`](checks/witnesses.txt).

## What changed

- **`src/menu/utils.ts`** has `menuItemLabels`, a `WeakMap` from each `mx-menu-item` to the function that reads its label. No entry's public types reach the module, so no published declaration names it.
- **`src/menu/menu-item.ts`** exports the element and its types alone. Its constructor registers the item's label reader, `readLabel` over its default slot. The `label` export, the static block that set it and the `#slot` field go: the slot is a local variable of the constructor, since no member outside the constructor reads it (`repo:RD-128`).
- **`src/menu/menu.ts`** gives its typeahead `menuItemLabels.get(item)!()`.

## Witnesses

- **Property 1.** `tests/package-entries.node.test.ts`, _menu/menu-item should export the element alone at runtime_, reads the built `menu/menu-item.js` and finds `default` as its one runtime export. It reads the module's export declarations rather than importing it, because the module defines a custom element and Node has no `HTMLElement`. It fails at `d7c9010ae` with `label`. `tests/parent-child.node.test.ts`'s declaration row looks for `menuItemLabels`. A re-export of `menuItemLabels` from `menu-item.ts` fails both rows.
- **Property 2.** `mx-menu`'s _should focus the next item whose label starts with a typed character_ and `mx-select`'s two typeahead rows pass in Chromium. A reader that returns `''` fails the menu's row. `mx-select` matches its options' labels through `optionReceivers`, so this change doesn't reach its rows. Firefox and WebKit are CI's.

## Limits

- No size was measured. The change replaces a static block and an exported binding with one `WeakMap` and a closure per item.
- [`repo:RD-125`](../decisions/RD-125.md)'s status sentences for property 5 called it unimplemented after #572 merged. This unit adds #572's merge and its own pull request, #588, to them.
