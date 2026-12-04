# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — second recheck

**Rechecked 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `72b9c236a`,** the head of #429.
- **The subject:**
  - `b8ec507be`, the fixes of the [recheck](recheck-claude.md)'s recheck-1 to 3, recorded at `c30788058`;
  - `72b9c236a`, the fix of #435;
  - whether #414, #419 and #435 are met at `72b9c236a`.
- **The contracts:** #414 r2 and #435 r0, the current revisions. The prompt pinned no revision, and #414 r2 is the revision that the feature proof read. #419 has no `tier:` label, so it is a work item and not a finding. It is judged by its record, `repo:RD-91` and the [plan](../menu-plan.md), read at `72b9c236a`. `RD-86` property 2, which #414 names, is read at `72b9c236a`.

## Verdict

**recheck-1, 2 and 3 are met, and #435 is met, in Chromium, Firefox and WebKit.** Two new findings:

- **recheck2-1, tier A:** an option that becomes disabled while it is the active option keeps its focus state layer if it isn't selected. `main` draws no layer there. This happens in each engine.
- **recheck2-2, tier C:** #414 r2's witness compares each part of a disabled item, and the select's spec rows read a disabled option's label only. The icons are drawn correctly (probe 1).

**#414 r2** is met at `72b9c236a`, except for recheck2-2. **#419** is met at `72b9c236a`, by `RD-91` and the plan, except for recheck2-1. Two values are still open and wait on the owner. They are not findings:

- the container's block padding, #414 Q3 (a);
- the space around a divider, `RD-91` Q1 (a).

**`verify`: pending.** No run exists for `72b9c236a`, because GitHub Actions has a major outage. `72b9c236a` changes a test file, so the run on `b8ec507be` doesn't stand for it. On `b8ec507be`, run 46910353110 attempt 2:

- `firefox` and `webkit` pass. Attempt 1's `webkit` job failed on #435's row.
- `chromium` fails only on #434's four visual rows: `menu.visual.browser.test.ts`'s two, and `select.visual.browser.test.ts`'s two open-menu rows.

The verdict for Firefox and WebKit waits for a run at `72b9c236a`. The local runs below are this recheck's evidence until then.

## Scope

**Covered:**

- recheck-1 to 3, against the required properties of the recheck.
- The #435 fix: `press` in `select.browser.test.ts`, and each row that presses inside an open select's menu in `select.browser.test.ts` and `select.spec.browser.test.ts`.
- #435's witness, repeated in the three engines.
- #414 r2 property 1: its parts, against the select's spec rows.
- The state layer of a disabled option in each of its states: rest, hover, press and active.

**Not covered:**

- Visual rows, which are CI's.
- What `b8ec507be` and `72b9c236a` don't change. The feature proof and the recheck read that code, and their findings outside recheck-1 to 3 were met at `54df9ce64`.
- Whether the #435 row passes under CI's load. The witness holds the animation instead.

## Evidence

**Local, Chromium, unmutated:** 8 files give 400 passed and 1 skipped. The files are `tests/menu/`'s `menu`, `menu.spec` and `menu-a11y`, and `tests/select/`'s `option`, `select-a11y`, `select-motion`, `select` and `select.spec`.

**Local, Firefox and WebKit, unmutated:** the 3 test files that the remediation changes: `menu.browser`, `select.browser` and `select.spec.browser`. This run replaces CI's Firefox and WebKit run while CI is down. CI's run is still owed.

- Firefox: 303 passed and 1 skipped.
- WebKit: 298 passed, 3 expected fail and 3 skipped.

**Mutations:** five, by [`checks/recheck-2-mutations.py`](../checks/recheck-2-mutations.py), each run in Chromium, Firefox and WebKit, one engine at a time. The results are in [`checks/recheck-2-mutations.txt`](../checks/recheck-2-mutations.txt). The probes are in [`checks/recheck-2-probes.browser.test.ts.txt`](../checks/recheck-2-probes.browser.test.ts.txt), and every reading is in [`checks/recheck-2-readings.txt`](../checks/recheck-2-readings.txt).

### Repeated in the three engines

Each mutation below is caught by the same rows in each engine:

| Id | Mechanism removed | Rows that fail |
| --- | --- | --- |
| r2-layer | `::before { opacity: 0 }` in the option's selected disabled rule | the 8 hover and press rows of a selected disabled option |
| r2-cancel | the abort a task after a cancelled opening | _should hold none when a listener cancels its opening_ |
| r2-cancel-microtask | that check in a microtask instead of a task | 6: _should hold one while it is open_, the two stopped-`click` rows, the press row, and both `Enter`/`Space` close rows |
| r-abort-toggle | no `abort()` on `beforetoggle` | _should end it when it closes_ |
| r-abort-disconnect | no `abort()` on disconnect | _should end it when it is removed while open_ |

- **r2-layer, r2-cancel, r-abort-toggle and r-abort-disconnect** are the implementer's four, from [`recheck-mutations-implementer.txt`](../checks/recheck-mutations-implementer.txt), and they fail the same rows here.
- **r2-cancel-microtask** is mine. It is a timer mutation, so it runs in the three engines. It confirms the source comment: a microtask runs before the popover shows when the user agent dispatches `beforetoggle`. The menu then ends the listener of a menu that opens.
- **#435's witness,** [`witness-435.py`](../checks/witness-435.py), runs in each engine. It is the mutation that removes the wait. Without the wait, the row fires at Banana. With the wait, it fires at Cherry.

### Read from the implementer's record only

None.

## Fixes of the recheck

- **recheck-1, a hovered selected disabled option drawing a state layer: met.** The selected disabled rule sets `::before`'s opacity to 0. It has the same specificity as `:host(:state(selected):hover)`, `:host(:state(selected):active)` and `:host(:state(selected):state(active))`, and comes after them. The 8 new rows read hover and press, in both variants and both colour styles. r2-layer fails all 8 in each engine. Probe 2 shows the active state too: a selected option disabled while active draws 0 in each engine.
- **recheck-2, no row reading that the window's listener ends: met.** Four rows in `menu.browser.test.ts` record the `click` listeners that are added to `window`, and read their signals. Each of the two `abort()` mutations fails its row in each engine.
- **recheck-3, a cancelled opening leaving the listener registered: met.** A task after `beforetoggle` to open, the menu aborts the listener of a menu that isn't open. The task closes over that opening's own controller, so a later opening's listener isn't aborted. r2-cancel fails the cancelled-opening row in each engine. r2-cancel-microtask shows that a task is needed.

## #435 r0

**Met.** Property 1 requires that each row that presses a point inside an open select's menu reads that point after the menu's entry animations finish.

- **`select.browser.test.ts`:** `press` calls `settleAnimations(select)` first when the element is in a select's light tree. The rows that press an option all go through `press`: _should fire them at the option chosen by a press_, _should keep the menu open on a press on a disabled option_ and _should keep focus on the host when an option is pressed_.
  - `menu-grow` and `menu-fade` run on the `mx-menu` host, which is in the select's shadow tree, so `select.shadowRoot.getAnimations()` returns them.
  - A press on the field's container comes from the select's shadow tree, where `closest('mx-select')` is `null`. Those parts don't move.
- **`select.spec.browser.test.ts`:** the two rows that press inside the menu use `open()`, which calls `openMenu()`, which settles the animations. These are _should draw a pressed item's state layer_ and the new selected disabled press row. The `userEvent.hover` rows aren't presses.
- **The witness:** see above.
- **The PR:** #429's description carries `Closes #435`.

## #414 r2 and #419

- **#414 r2 property 1:** for each part that it names, the select's spec has a row in both variants and both colour styles:
  - the container's colour, shape, elevation and shadow colour;
  - the item's height, its leading and trailing space and its between space;
  - the label's typeface and colour, and the icons' size and colour;
  - a disabled item's label;
  - the focus, hover and press state layers;
  - the selected container, and the selected disabled parts.

  The select's style package selects no `menu.*` token of the select's sets (`src/select/styles/utils.ts`). One gap is left: a disabled option's icons (recheck2-2). The block padding's row waits on Q3.

- **#419,** by `RD-91` P1 to P13 and the plan: the feature proof and the recheck read these at `f8a96a9fd` and `54df9ce64`. Since then, `b8ec507be` and `72b9c236a` change only the menu's listener, the option's selected disabled rule and rows. One gap is left: recheck2-1, against P9 and MN-D2. `RD-91` Q1 (a)'s divider spacing waits on the owner.

## Findings

### recheck2-1 — An active option disabled while the menu is open keeps its focus state layer

**Tier A.**

- **Current behaviour:** the menu is open and an option is active. A page then sets `disabled` on that option. The option stays `:state(active)`. If it isn't selected, its `::before` keeps the focus state layer's opacity, 0.1, in each engine. If it is selected, the opacity is 0, by recheck-1's fix (probe 2).
- **Cause:** the option's `:host(:state(active))::before` at `src/select/styles/option/main.styles.css:32` stands over the item's `:host([disabled])::before { opacity: 0 }` (`src/menu/styles/item/main.styles.css:167`). The two have the same specificity, and the option's sheet comes after the item's (`src/select/option.ts:74`).
- **On `main` at `be07abc74`:** the option's own `:host([disabled])::before { opacity: 0 }` came after its `:host(:state(active))::before`. No disabled option drew a layer.
- **Why it is a problem:**
  - MN-D2 has the option draw _"its focus state layer on `:state(active)`, as today"_. `RD-91` P9 has the option share the item's state layers and disabled opacities.
  - A focused disabled `mx-menu-item` draws no layer, because the item's disabled rule comes after its `:focus` rule.
  - A selected disabled active option draws none. An unselected one draws one.
  - No row reads this case. The keys, typeahead and opening skip a disabled option, so a page reaches this state only by disabling the active option.
- **Required property:** a disabled option draws no state layer while it is the active option, whether or not it is selected, as on `main`. A row reads it.

### recheck2-2 — No select row reads a disabled option's icons

**Tier C.**

- **Current behaviour:** the select's spec has one row for a disabled unselected option: _should draw a disabled item's label at its colour and opacity_. The fixture's disabled option, Cherry, has no icons. `md.comp.menus.standard` and `md.comp.menus.vibrant` give `menu-item.disabled.{leading,trailing}-icon.{color,opacity}`.
- **The drawing is correct.** In Chromium, a disabled option's leading and trailing icons draw at those tokens, in both colour styles (probe 1). `menu.spec.browser.test.ts` reads every disabled part of an `mx-menu-item`.
- **Why it is a problem:** #414 r2 property 1 lists _"a disabled item's opacities"_ among the parts. Its witness is the select's menu spec rows, which compare each part with its token. #429 closes #414. A change to the option that broke its disabled icons would fail no select row.
- **Required property:** the select's spec rows compare a disabled option's leading and trailing icons with `menu-item.disabled.*`, in both variants and both colour styles.

## Routing

- **recheck2-1 and recheck2-2:** the implementer, on this branch. Neither needs a ruling. recheck2-1 follows MN-D2's _"as today"_ and `RD-91` P9. recheck2-2 follows #414 r2's witness.
- **`verify` at `72b9c236a`,** or at the head that fixes these: the coordinator reads it when Actions recovers. Nothing is accepted before it passes.
