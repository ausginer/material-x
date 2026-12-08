# #636 r0: a menu row for focus that moves to no element, and the #429 comment back above its row

**Branch:** `material-x/menu-null-focus-1`, from `origin/main` at `ecf24990b`. Decisions are at `ecf24990b`. The issue is #636 r0 (tier C). No decision is added or needed: the row witnesses `repo:RD-147` property 3 as recorded.

## What changed (`packages/material-x/tests/menu/menu.browser.test.ts`)

- **A new row in _"mx-menu focus and keys"_,** _"should stay open when focus moves from an item to no element"_. It opens a menu, focuses its first item, calls the item's `blur()` and waits a task, the menu's closing delay. Then it reads that the menu is open and that focus is on `body`. The comment above it names `RD-147` property 3.
- **The comment that names #429 fp-3** is back directly above _"should stay open when focus moves between foreign content"_.
- **The comment that names `RD-147` property 3 and #553** is now the only one above _"should stay open when focus moves from an item to a descendant of foreign content"_.

## Witness

[`checks/witness.txt`](checks/witness.txt) has `menu.browser` and `select.browser` in Chromium, Firefox and WebKit, run one engine at a time:

- **At the branch,** both files pass in each engine. In WebKit, 3 rows are marked as expected failures, as on `main`.
- **Under NULLREL,** where `menu.ts`'s `focusout` closes the menu on every `focusout`, the new row fails in each engine and no other row fails: `expected [ false, … ] to deeply equal [ true, … ]`.

## Checks

- `just fmt`, `lint-fix`, `fmt` and `lint` on the test file: clean.
- `just typecheck` in `packages/material-x`: clean.
