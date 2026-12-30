# PR #1189, focus and state when a dialog opens, and an `<svg>` icon in forced colors: feature proof

**Files were read at:** `df9133d0c`, the head of `material-x/focus-and-state-1` and of PR #1189, in slot l, against the merge base `58ebc6642`. Each mutation was made there alone and restored.

**Governing records:** #1167 r1, #1169 r0, #1170 r3 and #1171 r0, [`repo:RD-263`](../../decisions/RD-263.md) as amended, and [`repo:RD-155`](../../decisions/RD-155.md) with its nineteenth amendment. The unit has no plan. The [report](../../focus-and-state-1/implementation-report.md) was read as a claim.

**Verdict: not accepted yet.** #1167 and #1171 are proved, and so are #1169's select and #1170's menu. Two findings of tier A are open, both in the tooltips:

- **proof-1,** in #1170: `Enter` on a page's own action can also press the tooltip's anchor. `main` doesn't do this.
- **proof-2,** in #1169: in WebKit, a tooltip that a dialog has closed fires no `close` when it then leaves the document before the browser's next frame.

| Finding | Verdict |
| --- | --- |
| #1167 | Proved in the three engines |
| #1169 property 1, the select | Proved in the three engines |
| #1169 property 2, the tooltips | Its two witnesses hold. The property fails in one case, proof-2 |
| #1169 property 3, the documentation | Holds, read in `menu.mdx` and the JSDoc |
| #1170 property 1, `mx-menu` | Proved in the three engines, `RD-263` properties 1 to 5 |
| #1170 property 2, `mx-rich-tooltip` | Its witnesses hold in the three engines. proof-1 is a new fault of the same change |
| #1171 | Proved in Chromium, and unchanged in Firefox. WebKit has no emulation |

## Findings

### `Enter` on a page's own action also presses the tooltip's anchor

**proof-1, tier A.** It is also a finding on `RD-155`, whose nineteenth amendment doesn't name this cost.

- **Current behavior:** a rich tooltip has an action of the page's own, such as `<div role="button" tabindex="0">`, whose `keydown` listener calls `click()` and doesn't cancel the key. At that `click` the tooltip moves focus to the anchor, inside the `keydown`. The browser then sends the same key's `keypress` to the anchor, which acts on it.
- **Evidence:** one press of `Enter` on the action, read at the head and with the unit's hooks left out, as on `main` ([readings](checks/readings.txt), part 3, case 6; [probe](probes/enter-and-leaving.browser.test.ts.txt)):

  | Anchor | At the head | Without the hooks |
  | --- | --- | --- |
  | `<button>`, `mx-button` | It gets a `click` too, and submits its form if it is a submit button. Three engines | Nothing |
  | `<input>`, `mx-text-field` | Its form is submitted. Three engines | Nothing |
  | A link | The page follows it, in Firefox alone | Nothing |
  | A button of a `persistent` tooltip | It gets a `click` too, and the tooltip closes. Three engines | Nothing |

- **Bounds:** a `<button>`, a link, a `<summary>`, `mx-button` and `mx-link-button` as the action don't do it, nor does an action that cancels the `keydown`. `Space` doesn't either. `mx-menu` doesn't have the fault, because it cancels the key itself.
- **Why it is a problem:** one key does two things, and the second can send a form that nobody meant to send. Such an action works on `main`. Neither `rich-tooltip.mdx` nor the JSDoc tells a page to cancel the key.
- **Required property:** a key that activates an action doesn't activate the anchor. If the architect accepts the behavior instead, `RD-155` names it as a cost and the documentation tells the page what to do. That choice is the architect's.

### In WebKit, a tooltip that a dialog closed fires no `close` when it then leaves the document

**proof-2, tier A.**

- **Current behavior:** a dialog closes an open `mx-tooltip` or `mx-rich-tooltip`, and the page removes or moves the tooltip in the same task, in a microtask or in the next task. No `close` fires. `useUnreportedClose` stops observing when the host leaves the document with its popover closed, before the observer has reported.
- **Evidence:** 0 events in WebKit, and 1 in Chromium and Firefox. A tooltip that `close()` closed fires 1 in the three engines in the same cases ([readings](checks/readings.txt), part 3, case 7, and part 4, case 1).
- **Requirement:** #1169 property 2, _"When a dialog has closed an `mx-tooltip` or an `mx-rich-tooltip`, the tooltip fires `close` once"_, and `RD-155` property 6, _"It fires it too when the closed tooltip leaves the document before the event."_ The two exceptions there are a tooltip that is removed while it is open and one that shows again. This is neither.
- **Why it is a problem:** an app that opens a dialog and draws the page anew in the same update, as when a session ends, does this. A page that follows the tooltip by `close` isn't told. `main` fires none in WebKit either, so this is a part of #1169 that is left, and not a new fault.
- **Required property:** the tooltip fires `close` once in this case too, in WebKit as in the other two.
- **The select doesn't have the fault:** it reads its state again when it leaves the document. It says that it is closed after a removal and a move, in the three engines.

## Scope

- **Read:** the whole diff, the menu's, the select's and the tooltips' behavior around it, and the sheets of the buttons, the FABs and the chips.
- **Ran, one engine at a time:** the affected files, the mutations and three probes. All readings are in [one file](checks/readings.txt).
- **`verify`** passed on this head, run 52206212542, with Chromium only. So Firefox and WebKit are read from my own runs.
- **Baselines:** the unit has no proposal, and `verify`'s visual rows pass without one. No inspection is owed.
- **Not covered:** Safari itself, where a press may give a button no focus, a screen reader, a Windows contrast theme and a dark palette. The affected files are those of the menu, the select, the tooltips, the search view, forced colors, the buttons, the chips and the FABs. The button groups, the toolbars and the package-wide files are read from `verify` in Chromium alone.

## Runs

**The affected files, unmutated:**

| Engine   | Passed | Failed | Skipped | Expected failures |
| -------- | -----: | -----: | ------: | ----------------: |
| Chromium |   3107 |      0 |       7 |                 0 |
| Firefox  |   2962 |      0 |     140 |                12 |
| WebKit   |   2756 |      0 |     358 |                 0 |

**The mutations.** Each was repeated in the three engines, and those of #1171 in Chromium and Firefox. **None was read from the implementer's record alone.** The counts are of failing rows of the finding.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| #1167: `close` 100 ms late, which must pass | 0 of 5 | 0 | 0 |
| #1167: no `close` | 5 | 5 | 5 |
| #1167: two `close` events | 5 | 5 | 5 |
| #1169: no hook in the select | 0 of 4 | 0 | 4 |
| #1169: no hook in the tooltips | 0 of 2 | 0 | 2 |
| mine, #1169: one observation for all openings, the select | 0 of 4 | 0 | 2 |
| mine, #1169: the observation goes on after a reported close, the tooltips | 2 of 2 | 2 | 0 |
| #1170 menu: no hook | 6 of 11 | 6 | 6 |
| #1170 menu: the element of the last `focusin` | 1 | 1 | 1 |
| #1170 menu: no focus back to the item | 2 | 2 | 2 |
| #1170 menu: focus back without a look at where it is | 1 | 1 | 1 |
| #1170 menu: it acts whatever has focus | 3 | 3 | 3 |
| #1170 menu: it acts when anything in the menu has focus | 2 | 2 | 2 |
| #1170 menu: the element of an earlier opening | 1 | 1 | 1 |
| mine, menu: one task and not two before the look | 1 | 1 | 1 |
| mine, menu: no look at whether the menu is open | 0 | 0 | 0 |
| #1170 rich tooltip: no hook | 6 of 12 | 6 | 6 |
| #1170 rich tooltip: it acts at a canceled press too | 3 | 3 | 3 |
| #1170 rich tooltip: no rule for a press | 1 | 1 | 1 |
| #1170 rich tooltip: no look at `event.detail` | 1 | 1 | 1 |
| #1170 rich tooltip: an earlier `mousedown` kept | 1 | 1 | 1 |
| #1170 rich tooltip: focus back to the slotted element alone | 1 | 1 | 1 |
| mine, rich tooltip: focus back without a look | 1 | 1 | 1 |
| mine, rich tooltip: no focus back | 2 | 2 | 2 |
| mine, rich tooltip: one task and not two before the look | 1 | 1 | 1 |
| #1171: no rule in the four sheets | 5 of 11 | 0 | — |
| #1171: the buttons' rule for a checked one too | 2 of 11 | 2 | — |

- **They agree with the report.** It counts 4 of 6 for the rich tooltip without its hook, because it was read before six rows were added.
- **The zeros that differ by engine are explained.** Only WebKit closes a popover without an event, so only there can #1169's hook be missed. There, no close is reported, so nothing stops the observation in that row either way. Only Chromium keeps an `<svg>` out of the forcing.
- **The menu's check that it is still open survives, and isn't a finding.** It survives the whole of `menu.browser.test.ts` too. After an ordinary click that closes the menu, focus moves the same way with and without it, in the three engines.
- **Two scripts of mine overlapped once.** The menu's whole file, for the mutation above, ran while the rows with #1190 ran. The first readings with #1190 are discarded, because my own restore took its source away in the middle, and both were read again alone. The overlap didn't touch the menu's source.

## What else was read

- **The menu's openers:** a dialog and an `mx-dialog`, by `Enter`, `Space` and a press, from a `<button>`, an `mx-button` in a tooltip, an `mx-split-button`, an `<input>`, a `<textarea>` and an editable element. Focus returns to each in the three engines. No key presses the opener. The selection in an `<input>` and a `<textarea>` stays. In WebKit, an editable element loses its selection after an `mx-dialog`, and keeps it after a native dialog.
- **An `<svg>` under forced colors:** 119 combinations of element, color style and state, with the elevated and outlined styles, the `secondary` FAB and the disabled elements that #1171 didn't read. Each is painted in the color of an `mx-icon` there, in Chromium and Firefox. The two agree in the middle of a transition too.
- **Without forced colors nothing changes:** the four rules are inside `@media (forced-colors: active)`.

## The neighboring pull requests

**Neither disagrees with this unit.**

- **#1190, disabled buttons,** at `2ed06be76`; its head `fcd697c9f` adds only records. It merges without a conflict and changes no forced color. With both, the 119 combinations and #1190's own rows pass in Chromium and Firefox.
- **#1200, the FAB,** at `7729387a6`. Both change `fab/styles/default/main.styles.css`, and it merges without a conflict. With both, the 119 combinations and the FAB's rows pass in Chromium and Firefox.

## The decisions and findings

Their other properties, witnesses and reasons hold. `RD-155`'s nineteenth amendment misses the cost in proof-1: it names what a page's `click` listener finds, and not where the rest of the key goes.
