# A press on a disabled button or link (#559) — feature proof

**Files were read at `922f893576f461d04ffc999172aaeffc8cb0980b`**, the head of `material-x/disabled-press-1`, in slot e with a clean tree. The diff is `origin/main...922f89357`. Written by the reviewer on 2026-12-05.

**Governing records:** #166 r2 and #167 r1, read with `.scripts/finding.ts`; the [plan](../../disabled-press-1/disabled-press-plan.md) at 922f89357 (rulings at e899f6fdf, DP-D6 corrected at 922f89357); the implementer's [notes](../../disabled-press-1/implementation-notes.md) with `checks/witness-413.txt`, `checks/witness-dp-d6.txt` and `checks/size.txt`.

**Verdict: every required property of #166 r2 and #167 r1 holds in Chromium, Firefox and WebKit, and every claim of the implementer that was checked holds. One Tier B finding: a mechanism of #167 property 2 has no row that catches its removal. One Tier C finding on the size record. `verify` run 47545958899 passed on the head.**

## Scope

**Covered.** The source diff, line by line: `useDisableableLinkable`, the disabled sheet, `pointerStateGuard` and `notDisabled`, the icon width renderer, the split button's tokens and sheet, the groups' `::slotted(:active)` rules, and the ripple's sheet and `isHostDisabled`. Rows: `tests/support/disabled-press.ts`, `button-disabled-press`, `fab-disabled-press`, the `list-item` rows, #404's and #413's edited rows, core's `linkable` rows, and DP-D6's rows in `press-target`. The JSDoc and the `.mdx` pages of the link elements: nothing states `tabindex="-1"`. Only `ButtonCore` and `ListInteractiveItemCore` write the `disabled` custom state, so the ripple's new read changes no other component.

**Not covered.** Visual rows, which are CI's. Safari, touch and pen. `mx-link-icon-button`, which isn't on the branch. The size reading wasn't rebuilt locally; CI's size report was read instead.

## Engines

**From CI, `verify` run 47545958899 on `922f89357`: success.** The jobs `chromium` 145754826525 (261 files), `firefox` 145754826453 and `webkit` 145754826488 (each 184 files passed, 1 skipped). Every affected file passes in `firefox` and `webkit`: `button-disabled-press` (131), `fab-disabled-press` (7), `press-target` (280, 11 skipped), `list-item` (23), `button.browser` (27), `button-group-disabled` (50), `button-group-leave` (18), and core's `linkable` (10).

**Local Chromium, unmutated.** material-x `browser` and `spec` projects: 88 files, **5061 passed and 13 skipped**. core: 34 files, **516 passed**. Both match the implementer's figures. A first full run on a host at load average 65 lost its browser to a heartbeat timeout, so it was repeated at load 10.

### Mutations repeated in the three engines

[`probes/engine-mutations.sh`](probes/engine-mutations.sh), output [`checks/engine-mutations.txt`](checks/engine-mutations.txt). Each mutation fails **the same rows in each engine**, and the unmutated files pass in each engine.

| Mutation | Rows that fail, in each engine |
| --- | --: |
| DP-D1: `pointer-events: none` restored | 30: target and click, five elements × three sources |
| DP-D2's pressed path (`pointerStateGuard` for hover alone) | 17: pressed radius, all but the FAB |
| DP-D2's split guards (`split/tokens.ts`, `split/main.styles.css`) | 2: pressed radius, both split parts |
| DP-D3's sheet: no `:host(:state(disabled))` | 26: state layer hovered and pressed × 12, and DP-D6's two group rows |
| DP-D3's script: the attribute alone | 12: ripple, five elements × two groups and both split parts |
| DP-D4: `tabIndex = -1` again, core rebuilt | 27 + 3 core: #166's 16, #404's 9, **#413's 2**, core's 3 |
| DP-D2's hovered path (`pointerStateGuard` for press alone) | **0, survives**, as the plan's DP-D6 correction says |
| DP-D2's groups' `::slotted(:active)` guards | **0, survives**: see `reviewer-1` |

**Read from the implementer's record and not repeated:** none of its mutations; each was repeated above.

### The reviewer's probes, in the three engines

- [`probes/disabled-link-tab.browser.test.ts`](probes/disabled-link-tab.browser.test.ts), [reading](checks/disabled-link-tab.txt): a disabled `mx-link-button` (own, in a disabled group, and own with the host's `tabindex="0"`) and a disabled `mx-list-link-item`: <kbd>Tab</kbd> from a preceding `<button>` goes past it, a press leaves focus on `body`, and `focus()` leaves focus on the `<button>`. The enabled controls take focus in each engine, WebKit included.
- [`probes/connected-group-press.browser.test.ts`](probes/connected-group-press.browser.test.ts), [reading](checks/connected-group-press.txt): see `reviewer-1`.

## The claims checked

- **#413's two `mx-link-button` rows read no `tabindex` and fail when DP-D4 is reverted.** Confirmed in the three engines.
- **RD-95's three disabled hover rows are two rows each.** Confirmed: they read the ripple's `hidden` or its `::before` opacity, and the four radii against rest. The group rows fail with DP-D3's sheet reverted in the three engines. The hovered path and the shape rows catch nothing, as the corrected DP-D6 says.
- **Chromium 5061 / 13, core 516.** Confirmed.
- **`complete` +111 B; checkbox, radio, switch, text-field and navigation-item +16 to +28 B.** CI's size report on the pull request gives the same figure for every row. The attribution is `reviewer-2`.
- **The architect's correction:** DP-D6's group rows guard DP-D3's sheet (confirmed), DP-D2's hovered path has no row that catches it at this tree (confirmed, it survives in each engine), and the ripple's own `:hover` rule isn't guarded (confirmed in the source).

## Findings

### reviewer-1 — Tier B — the connected group's `::slotted(:active)` guard has no row, though it keeps #167 property 2 true

- **Current behaviour.** With the groups' `::slotted(:active)` guards removed, every row passes in the three engines. In a disabled `mx-connected-button-group` of three `mx-button`s, a press on the first member then changes its inner corners from 8px to 4px, and a press on the middle member changes its four corners from 8px to 4px, in each engine. With the guards in place, nothing changes. The standard group's guard changes no radius and no width that the probe read.
- **Contract.** #167 r1 property 2: while an element is disabled, from either source, pressing it changes no border radius of its `.host`. The plan's DP-D2 says the connected group's rule "changes a pressed member's inner corners, which is #167 property 2's radius", and owes no row only for the standard group's width.
- **Why it is a problem.** The rows put a single member in each group, which has no inner corner, so the guard's removal reaches a consumer and no row fails. The body's witness for the radius row is met as worded, at `6579daf5c` with `pointer-events: none` removed, so this is a gap in the instrument and not a broken property.
- **Evidence.** [`checks/connected-group-press.txt`](checks/connected-group-press.txt); [`checks/engine-mutations.txt`](checks/engine-mutations.txt), _dp-d2 the groups' ::slotted(:active) unguarded_.
- **Required property.** A row fails in each engine when the connected group's `::slotted(:active)` guard is removed. Whether the body or the plan owes that row is the architect's call.

### reviewer-2 — Tier C — the size record attributes the text field's growth to the ripple alone

- **Current behaviour.** `implementation-notes.md` § Size says that the five rows outside the plan grow because each reaches the ripple's new `internals` read, "the text field through `mx-icon-button`". `src/text-field/text-field.ts` imports `../button/icon-button.ts`, whose sheets also take DP-D2's guarded hover and press selectors (`button/icon-button` grows by 45 B). So the text field's +19 B comes from both changes.
- **Why it is a problem.** A record's explanation only. No consumer observes it.
- **Required property.** The record names every change that a row's growth carries.

## Summary for the gate

- Every property of #166 r2 and #167 r1 holds in the three engines, and each of the unit's mutations fails the same rows in each engine.
- `reviewer-1` (B) outlives the branch unless a row is added. `reviewer-2` (C) is wording in the record.
- `verify` 47545958899 on `922f89357`: success in Chromium, Firefox and WebKit.
