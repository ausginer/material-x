# #925, the visible focus: recheck after the repair

**Files read at `6a583b51c`**, the head of `material-x/owner-review-1` and of #925, in slot d. The delta is `2e1ad1c53..6a583b51c`. Written by the reviewer on 2026-12-22, on the coordinator's task. The [feature proof](feature-proof-claude.md) read `cd8ac593c`.

**Governing records:** #902 r1, decisions at `6a583b51c`; [`repo:RD-203`](../../decisions/RD-203.md) as amended on 2026-12-22; the architect's [ruling](../../owner-review-2026-12-21/unit-1-ruling.md); the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-1-the-visible-focus)'s unit 1. The implementer's record is [`unit-1.md`](../../owner-review-2026-12-21/unit-1.md).

**Verdict: accepted at `6a583b51c`, on the condition that `verify`'s run [51004112908](https://github.com/ausginer/material-x/actions/runs/51004112908) passes.** The three findings are resolved, and the recheck found no new one. At 08:11 UTC the run's `chromium`, `firefox` and `webkit` jobs were still running. The unmutated pass in Firefox and WebKit, and the visual rows, are therefore pending.

## Scope

- **Read:** the whole delta, RD-203 as amended, #902 r1, the ruling's list of what the implementer owes, and #925's title and description.
- **Ran:** the affected files unmutated in Chromium, seven mutations in the three engines, and five probes in the three engines, one engine at a time. Another slot's Vitest run was active when I started.
- **Not read:** Safari, a screen reader, touch input and the built package. I didn't run `just size`; `verify`'s `measurements` job passes on this head.
- **Baselines:** no proposal exists at this head, and the unit says that no row draws differently. The `chromium` job of the pending run reads the visual rows against the present baselines.

## The findings

| Finding | State | What shows it |
| --- | --- | --- |
| `reviewer-1`, A: a page's `pointer-events: none` doesn't stop the split button | Resolved | With `none` on the split button or on an ancestor, a press on each button fires no event and focuses nothing in it, in each engine. The four new rows fail in each engine with the pointer rule put back (R3) |
| `reviewer-2`, B: the click rows pass when the click opens the tooltip | Resolved | The rows count `beforetoggle`. With a tooltip that opens on any focus, all 27 fail in each engine (R5) |
| `reviewer-3`, C: no row for `mx-checkbox`, `mx-radio`, `mx-switch` and `mx-select` | Resolved | The Tab rows of both tooltips and the click row of the plain one have the four and the native button. Their Tab rows fail in each engine when the tooltip tests the state alone (R6) |

## The split button without delegated focus

The probes' lines are in [`checks/recheck-probes.txt`](checks/recheck-probes.txt). Each statement holds in the three engines.

- **The owner's answer holds.** A click beside the two buttons or in the gap focuses neither of them, and a text field that had focus loses it. A listener on the split button hears that click. The rows cover the focus and the click.
- **A page's `none` applies as on `mx-button`,** on the split button and on an ancestor. When the ancestor has `none` and the split button `auto`, its buttons take the press. When the page takes `none` off again, they take it again.
- **Each button works as before:** a press on the leading one fires `click`, one on the trailing one `secondaryaction`, and each takes the focus. On a disabled split button, a press fires neither, and `focus()` moves nothing.
- **`focus()` reaches the leading button,** and the state equals the real `:focus-visible` through Tab, presses, a key and removals.
- **Nothing else changed from before the unit.** With `split-button.ts` and its sheet as at `b284ab5dc`, the two split button probes differ from the head only in `focus()` and the state, which RD-203 asks for.
- **The architect's readings hold for the committed form.** His probe gives the same 40 lines as his form _ruled_ in each engine.

**Two effects that aren't defects.** In a focusable ancestor, a click on the empty space focuses that ancestor, and in a list item's `actions` it focuses the item's own button. Both are as before the unit, and the ruling names the second. In a native dialog, Firefox and WebKit skip the split button at the initial focus, which RD-203 records as a cost.

## The amended decision and the finding

- **RD-203 property 1:** the state goes at a removal and comes back only at the next visible focus, in each engine.
- **Property 2:** `useCore` calls the hook for a root that delegates focus, and `mx-split-button` is the only component that calls it itself. Without that call, its rows fail (R1).
- **Property 3:** as above. Every other component that is a control through its shadow tree still delegates focus.
- **#902 r1:** its witness and its property 1 have their rows for the 29 and the 27 elements. Both tooltips' JSDoc and pages keep the text of property 2.
- **The text that the ruling names** is corrected: the JSDoc of `FocusForwarding`, `useCore` and `useFocusVisible`, the tooltip's comment, and the fixtures' and test files' comments and titles. #925's title and description say what the repaired unit does.

## The unmutated pass

- **Locally, Chromium:** `useFocusVisible.browser.test.ts` and the browser rows of the button, tooltip, button group, toolbar, core and list folders: 40 files, 2252 rows passed and 2 skipped.
- **Firefox and WebKit:** pending, in the run above.

## The mutations

**Repeated in the three engines,** each alone. The numbers are the rows that fail, and [`checks/recheck-mutations.txt`](checks/recheck-mutations.txt) lists them.

| Mutation | Property | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| R1: the split button doesn't call the hook | RD-203 2 | 8 | 7 | 7 |
| R2: the split button delegates focus | RD-203 3, the owner's answer | 1 | 0 | 1 |
| R3: the pointer rule is back in its sheet | RD-203 3 | 5 | 5 | 5 |
| R4: `focus()` is forwarded to a detached button | RD-203 3 | 1 | 1 | 1 |
| R5: the tooltip opens on any focus | #902 1 | 29 | 29 | 29 |
| R6: the tooltip tests the state alone | RD-203 5 | 18 | 18 | 18 |
| R7: the tooltip tests `:focus-visible` alone | RD-203 5 | 54 | 54 | 54 |

- **R2's zero in Firefox isn't a finding.** Firefox doesn't delegate focus through a host of `display: contents`, so the mutation changes nothing there. The split button's comment and `checks/unit-1.txt` say which engines show it.
- **R1 has one row less in Firefox and WebKit,** the one of a key that follows a click, because only Chromium makes that focus visible.

**Read from the implementer's record alone:** none. His five are R1 to R5, with the same rows in Chromium. The hook's own code didn't change, so its mutations in the feature proof (M1 to M4, M11 and M12) stand and weren't repeated.

## Findings

None.

## Next

The coordinator reads run 51004112908. If a row of the affected files fails there, it returns to this review.
