# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — third recheck

**Rechecked 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `199322259`.** The fix is at `4c85426a0`, and the records are at `9cfa5aff1` and `199322259`.
- **The subject:** the fixes of the [second recheck](recheck-2-claude.md)'s recheck2-1 and recheck2-2, recorded at `d2e793bf2`.

## Verdict

**recheck2-1 and recheck2-2 are met, in Chromium, Firefox and WebKit.** One new finding, recheck3-1, tier C: no row reads the selected colour of a selected active option's icons, which the active rule's `:where` exists to keep.

- **The selected rules still stand over the active rule.** In the probe, a selected active option's label and icons draw the selected colours, in both colour styles.
- **No visual row changes.** In `select.visual.browser.test.ts`'s open menus, the disabled option, Cherry, is never active: `ArrowDown` moves from Banana to Date and skips it. For an enabled option, the new selector matches the same elements at the same specificity, 0,2,0.
- **Still open, waiting on the owner, and not findings:**
  - the container's block padding, #414 Q3 (a);
  - the space around a divider, `RD-91` Q1 (a).

**`verify`: pending.** No run has finished since `b8ec507be`, because Actions has an outage. The local runs below are the evidence until a run at `199322259` reads Firefox and WebKit.

## Evidence

- **Chromium, unmutated:** `tests/select/`'s `option`, `select-a11y`, `select-motion`, `select` and `select.spec`, with `tests/menu/`'s `menu`, `menu.spec` and `menu-a11y`, give 412 passed and 1 skipped.
- **Each engine, unmutated:** `select.spec.browser.test.ts` gives 161 of 161 in Chromium, Firefox and WebKit.
- **Mutations:** each runs on `select.spec.browser.test.ts` in each engine, by [`checks/recheck-3-mutations.py`](../checks/recheck-3-mutations.py). The results are in [`checks/recheck-3-mutations.txt`](../checks/recheck-3-mutations.txt), and the probe and its readings are in [`checks/recheck-3-readings.txt`](../checks/recheck-3-readings.txt).

| Id | Mechanism removed | Chromium, Firefox, WebKit |
| --- | --- | --- |
| r3-active | the active rule as `:host(:state(active))`, without `:where(:not([disabled]))` | the 4 rows _should draw no state layer on the active item once it is disabled_ fail |
| r3-icons | the item's disabled rule without its `--_item-lead-color` | the 4 leading-icon rows of a disabled item fail |
| r3-specificity | `:not([disabled])` without `:where`, at 0,3,0 | survives. See recheck3-1 |

- **r3-active** repeats the implementer's recheck2-1 mutation, with the same rows in each engine.
- **r3-icons** is the leading half of the implementer's recheck2-2 mutation. The implementer ran the trailing half in Chromium; that record gives 8 rows. Repeating it in Firefox and WebKit adds nothing, because the cascade is the same in every engine.

## The second recheck's findings

- **recheck2-1, an active option disabled while open keeping its focus state layer: met.** The active rule leaves out a disabled option, so the item's disabled rule draws it: no state layer, and the disabled colours. Four rows read it, in both variants and colour styles. r3-active fails them in each engine.
- **recheck2-2, no select row reading a disabled option's icons: met.** Eight rows compare a disabled option's leading and trailing icons with `menu-item.disabled.{leading,trailing}-icon.{color,opacity}`, in both variants and colour styles. They pass in each engine, and r3-icons fails the leading four.

## Findings

### recheck3-1 — No row reads a selected active option's icons

**Tier C.**

- **Current behaviour:** at `199322259`, a selected active option's leading and trailing icons draw the selected colour in both colour styles, because `:where` keeps the active rule at 0,2,0, under `:host(:state(selected))`. The source comment above the rule gives that as the reason for `:where`.
- **The probe:** with `:where` removed (r3-specificity), the active rule is 0,3,0. Then a selected active option's icons draw the unselected focused icon colour: standard `rgb(66, 73, 55)` in place of `rgb(245, 255, 248)`, vibrant `rgb(0, 105, 78)` in place of `rgb(255, 255, 255)`. The label and the state layer don't change, because `:host(:state(selected):state(active))` sets them later at 0,3,0.
- **Why it is a problem:** r3-specificity passes all 161 rows of the select's spec in each engine. The option's sheet says that a selected option's icons keep their selected colour in every state. No row reads that for the active state, so the property that `:where` exists for has no witness.
- **Required property:** a row fails when a selected active option's icons don't draw the selected icon colours, in each colour style.

## Routing

- **recheck3-1:** the implementer, on this branch. No ruling is needed.
- **`verify` at the head:** owed before acceptance.
