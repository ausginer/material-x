# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — fourth recheck

**Rechecked 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `eed3edbc4`.** Since the [third recheck](recheck-3-claude.md) at `030d9d1ff`, it changes only `tests/select/select.spec.browser.test.ts` and the records.
- **The subject:** the fix of recheck3-1.

## Verdict

**recheck3-1 is met, in Chromium, Firefox and WebKit. There is no new finding.**

- **The new rows:** 8 rows read a selected active option's leading and trailing icons against `menu-item.selected.{leading,trailing}-icon.color`, in both variants and both colour styles.
- **The mutation:** r3-specificity, `:not([disabled])` without `:where`, fails exactly those 8 rows in each engine.

**Still open, waiting on the owner, and not findings:**

- the container's block padding, #414 Q3 (a);
- the space around a divider, `RD-91` Q1 (a).

**`verify`: pending.** No run has finished since `b8ec507be`, because Actions has an outage.

## Evidence

The script is [`checks/recheck-3-mutations.py`](../checks/recheck-3-mutations.py), run one engine at a time. The results are in [`checks/recheck-4-mutations.txt`](../checks/recheck-4-mutations.txt).

| Run | Chromium, Firefox, WebKit |
| --- | --- |
| unmutated | 169 of 169 pass |
| r3-specificity | the 8 selected active icon rows fail |
| r3-active | the 4 rows _should draw no state layer on the active item once it is disabled_ fail |
| r3-icons | the 4 leading-icon rows of a disabled item fail |

r3-active and r3-icons fail the same rows as at `030d9d1ff`.

## Routing

Nothing to route. #429 waits on `verify` at its head, and on the owner's two values.
