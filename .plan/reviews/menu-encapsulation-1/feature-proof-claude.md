# #631, `mx-menu` listens only on its host and reads no ancestor: feature proof

**Files read at `c25650d76`**, the head of `material-x/menu-encapsulation-1` and of #631, from `origin`, detached in slot f. Core was rebuilt there first. Diff reviewed: `origin/main...c25650d76`, all of it. The implementation is `275a82048`. `c25650d76` changes only `RD-147`'s status line.

Written by the reviewer on 2026-12-07.

**Governing records:**

- #553 r2, decisions at `c2eb3a44b`: [`repo:RD-147`](../../decisions/RD-147.md) properties 1 to 4, and [`repo:RD-125`](../../decisions/RD-125.md) properties 1 and 6. `RD-147` supersedes `repo:RD-91` property 6's close and the menu plan's ruling on #429's feature-proof-2.
- The implementer's [report](../../menu-encapsulation-1/menu-encapsulation-report.md) and his [mutations](../../menu-encapsulation-1/checks/mutations.txt).

**Verdict: accepted at `c25650d76`.** The repair meets `RD-147` properties 1 to 4, with #553's witnesses. There are two findings, `reviewer-1` and `reviewer-2`, both tier C. Neither concerns a required property, and neither blocks the merge.

- **`verify` run [47903840022](https://github.com/ausginer/material-x/actions/runs/47903840022) on `c25650d76` passed** ([CI](checks/ci.txt)).
  - The nine non-visual files of `tests/menu` and `tests/select` passed in each of `chromium`, `firefox` and `webkit`.
  - Every visual row passed in `chromium`.
- **Each mechanism that a property names fails its rows when it is removed,** in Chromium, Firefox and WebKit alike ([Mutations](#mutations)).
- **No baselines proposal is owed.** The unit changes no visual row, #631 carries no `record-baselines` label, and the visual rows passed against unchanged references.

## Scope

- **Read:**
  - `src/menu/menu.ts` and `menu-item.ts` in full, and `menu.mdx`'s activation section.
  - The changes to `menu.browser.test.ts`.
  - `RD-147`, `RD-91`'s Q3 and dated note, and the plan's superseded ruling.
  - The implementer's report and mutations.
  - `verify`'s jobs on the head, from their logs.
- **Ran,** in slot f, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - The nine non-visual files of `tests/menu` and `tests/select`, unmutated, in Chromium: 474 tests passed and 1 skipped.
  - Five mutations of `menu.ts` on `menu.browser.test.ts` and `select.browser.test.ts`, in the three engines.
- **Not read:** Safari, and focus that moves into a slotted `iframe` or closed shadow root. The report names both.

## Properties

### Property 1, no listener outside the host

- The window's capturing `click` listener has gone, and with it its `AbortController`, the `beforetoggle` handler and the `disconnected` hook.
- Every listener left in `menu.ts` goes through `useEvents(this, …)`: `click`, `toggle`, `keydown`, `focusout` and `focusin`, all on the host. `menu-item.ts` adds none to the window or the document.
- The row spies on `addEventListener` of the window and of the document while the menu opens and an item is pressed, and expects none. With `menu.ts` as at `614c22266` (MAIN), it fails in the three engines. `menu.ts` is the same at `614c22266` and at `17249c986`.

### Property 2, an item's `click` that reaches the host closes the menu a task later, unless cancelled

- `onClick` is the host's bubbling `click` listener. When an item is in the event's composed path, it closes the menu a task later, unless the `click` was cancelled.
- #429 fp-2's two rows are inverted: a listener on the item that stops the `click`, and a capturing listener on the document that stops it, each leave the menu open. Both fail with MAIN in the three engines.
- With the host's listener in the capture phase (CAPTURE), the item's stopping row fails in the three engines. So the row shows the bubbling phase.
- Without the `defaultPrevented` check (NODEFAULT), _"should stay open when a listener cancels the click"_ fails in the three engines.
- The press, `Enter`, `Space` and disabled-item rows are unedited and pass.

### Property 3, focus read from the focus events at the host

**The mechanism.** A `focusout` with a `relatedTarget` marks the menu as leaving and checks again a task later. A `focusin` that reaches the host clears the mark. A `focusout` with no `relatedTarget` leaves the menu open.

**No ancestor read.** `isInFlatTree` has gone. `menu.ts` contains no `parentNode`, `parentElement`, `assignedSlot`, `getRootNode`, `closest` or `.host`. `relatedTarget` is compared only with `null`. The only path that the menu reads is `onClick`'s `composedPath()`, the event's own path, which `RD-147`'s _Why_ names as what the host's events give.

**The rows.**

- The two new rows, _"…to a descendant of slotted content"_ in the document and _"…to a descendant of foreign content"_ through a composing element's slot, pass unmutated. Each fails without the `focusin` listener (NOFOCUSIN), in the three engines.
- The rows for focus that leaves the menu (_"should close on Tab"_) and between foreign content are unedited and pass.
- NOFOCUSIN fails _"should stay open when focus moves between foreign content"_ in each engine too. That row waits one frame rather than a task, and it still sees the close in all three.
- The new focus rows pass with MAIN as well, because the walk also kept the menu open. The body asks no failure of them before the repair.
- Focus that moves to no element has no row (`reviewer-1`).

### Property 4, the documentation

- **`mx-menu`'s JSDoc:** _"When that `click` reaches the menu, the menu closes, unless a listener cancelled it. A listener that stops the `click` before it reaches the menu keeps the menu open: close it with `hidePopover()`."_
- **`mx-menu-item`'s JSDoc:** its _Activation_ and its `@event click` say the same of the item's `click`.
- **`menu.mdx`:** its _Activation_ section says the same, and names `hidePopover()`.
- **Source comments:** _"whatever stopped its propagation"_ appears nowhere in `src/menu/`. The comments on `onClick` and `focusout` state `RD-147`'s close and focus rules.

## Mutations

All five ran in the three engines, on `menu.browser.test.ts` and `select.browser.test.ts`:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MAIN: `menu.ts` as at `614c22266` (properties 1 and 2) | the 3 rows of properties 1 and 2 fail | the same 3 | the same 3 |
| NOFOCUSIN: no `focusin` listener (property 3) | 13 rows fail, the 3 focus rows of property 3 among them | 14 fail: the same 13 and _"should fire one click at a pressed item"_ | 14, the same as Firefox |
| CAPTURE: the host's `click` listener in the capture phase (property 2) | the item's stopping row fails | the same | the same |
| NODEFAULT: a cancelled `click` closes too (property 2) | the cancelling row fails | the same | the same |
| NULLREL: focus that moves to no element closes too (property 3) | survives | survives | survives |

- **From the implementer's record:** his (a) is MAIN and his (b) is NOFOCUSIN, and both read the same here in Chromium.
- **Firefox and WebKit fail one more row under NOFOCUSIN than Chromium does,** _"should fire one click at a pressed item"_. I didn't read why. The mutation fails each property 3 row in every engine, so this changes no conclusion.
- **`select.browser.test.ts` passes under every mutation,** in the three engines.

## Findings

### `reviewer-1`

**Tier C. No row shows `RD-147` property 3's _"focus that moves to no element leaves it open"_.**

- **Current behavior.** `focusout` sets `leaving = relatedTarget !== null`, so focus that moves to no element doesn't close the menu. With `leaving = true` on every `focusout` (NULLREL), all rows of `menu.browser.test.ts` and `select.browser.test.ts` pass in Chromium, Firefox and WebKit.
- **Evidence:** [checks/mutations.txt](checks/mutations.txt), section NULLREL.
- **Why it is a problem.** `RD-147` property 3 states this behaviour, and the code keeps it, but a change that closed the menu when focus moves to no element would pass every row. Before the repair, the walk's `relatedTarget &&` check had no row either. #553's witnesses don't ask for one, so this is a gap in the witnesses and not a defect of the repair.
- **Required property.** A row fails when focus that moves from an item to no element closes the menu, or the record says why none is owed.

### `reviewer-2`

**Tier C. In `menu.browser.test.ts`, #429 fp-3's comment now sits above the new row and not above the row that it explains.**

- **Current behavior.** The comment _"Content slotted through the composing element's slot is in the menu's flat tree, and not among its light children (#429 fp-3)"_ was above _"should stay open when focus moves between foreign content"_ on `main`. The new row and its own comment were inserted between them, so the fp-3 comment now runs into the new row's comment, above _"…to a descendant of foreign content"_.
- **Evidence:** `packages/material-x/tests/menu/menu.browser.test.ts` at `c25650d76`, the lines before the two rows in _"mx-menu composed by another element"_; `origin/main`'s line 538.
- **Why it is a problem.** The fp-3 row loses the note that ties it to its finding, and the new row carries a note about another row. No behavior is affected.
- **Required property.** Each row's comment sits above the row that it describes.
