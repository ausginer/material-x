# #630 r0: the select's reduced-motion witness fails without #401's repair, and three headers state no WebKit fault

**Branch:** `material-x/reduced-motion-witness-1`, from `origin/main` at `ecf24990b`. Decisions at `de4f4ed88`. The issue is #630 r0 (tier B). No decision is added or needed.

## What changed

- **`tests/select/select-motion.browser.test.ts`** gets a new row: _"should open with no duration in a select connected after reduced motion was turned on after a select had opened and closed its menu and was removed (#401)"_. The row:
  1. connects a select and opens its menu;
  2. waits until the menu runs no animation or transition;
  3. closes the menu, waits for its `toggle` event and again until nothing runs;
  4. removes the select and turns reduced motion on;
  5. connects a select, opens it, and reads the menu's animation and transition durations and the `::after`'s transition duration.

  The waits are on the menu's `toggle` event and on the `finished` promises of `getAnimations({ subtree: true })`. The row repeats them until none is left, because in WebKit a `scale` transition starts when the entry animation ends. There is no timer.

- **The two #401 rows now come before the two plain rows.** The row whose earlier select doesn't open its menu stays.
- **The three headers** (`select-motion`, `navigation-item-reduced-motion`, `navigation-rail-reduced-motion`) say what their rows read. They state no WebKit fault and give no reason for a file of their own.

## Witness

[`checks/witness.txt`](checks/witness.txt) has the three files in Chromium, Firefox and WebKit, run one engine at a time, at the branch and without `useCore.ts`'s `hostSheet.insertRule` and `deleteRule`:

- **At the branch,** all 6 rows pass in each engine.
- **Without the repair,** Chromium and Firefox pass all 6. WebKit fails the two #401 rows and the two plain select rows. The new row reads the durations from before the change: the menu's animation `0.138s, 0.348s`, its transition `0.138s, 0.348s, 0.348s, 0.348s`, and the `::after`'s transition `0.348s`, as #630 states.

## A reading that differs from the issue

#630 says the existing #401 row passes without the repair because its earlier select never opens its menu. In this run, the cause is the order of the rows:

- **In main's order,** the two plain rows run first. They connect a select with reduced motion already on. All four select rows then pass in WebKit without the repair, the new row included (the last run in `checks/witness.txt`).
- **With the #401 rows first,** both fail without the repair: the row whose earlier select is only drawn, and the new row whose earlier select opened and closed its menu. The new row also fails alone (`-t`).

So in WebKit without the repair, a select drawn with reduced motion earlier in the document keeps a later row from reading the fault, and opening the earlier menu isn't needed. The comment above the #401 rows says why they come first. The new row is the one that #630's required property 1 names, and it fails in WebKit without the repair in the file's order.

## Checks

- `just fmt`, `lint-fix`, `fmt` and `lint` on the three test files: clean.
- `just typecheck` in `packages/material-x`: clean.
- Not run: the rest of the suite. Only the three test files changed.
