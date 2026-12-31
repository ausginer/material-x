# PR #1189, the key that clicks a tooltip's action and a `close` that WebKit can't report: recheck of proof-1 and proof-2

**Files were read at:** `221bfaef2`, the head of `material-x/focus-and-state-1` and of PR #1189, in slot l. The repair is `973dfb2ca` and `ca93d1978`. Each mutation was made there alone and restored.

**Governing records:** #1170 r5, #1169 r1, and [`repo:RD-155`](../../decisions/RD-155.md) with its twentieth and twenty-first amendments. The [report](../../focus-and-state-1/implementation-report.md) was read as a claim. The findings are in the [feature proof](feature-proof-claude.md).

**Verdict: proof-2 is closed. proof-1 isn't closed yet.**

| Finding | Result |
| --- | --- |
| proof-1 | The case that it reported is repaired, in the three engines. Its required property, that a key that activates an action doesn't activate the anchor, still fails in three other cases: proof-3, proof-4 and proof-5 |
| proof-2 | Closed, as #1169 r1 and `RD-155` property 12 narrow it. The rows, their failure in WebKit and the documentation hold |

The three new findings are of tier A, because the anchor can send a form that nobody meant to send. **proof-3 matters most:** an ordinary `<button>` or `mx-button` as the action has it, and `main` doesn't.

## Findings

### A held `Enter` on an action presses the anchor when the action's `click` takes as long as a key repeat

**proof-3, tier A.** It is also a finding on `RD-155`, whose nineteenth to twenty-first amendments don't name a held key.

- **Current behavior:** after the `click`, the anchor has the focus until two tasks have run. While the `click` listener runs, the browser queues the next repeats of the held key. It then sends some of them to the anchor before the two tasks run. The tooltip cancels none of them, because they don't pass through the action. A native action has this too, because the cause is the move of the focus and not the `keydown` listener.
- **Evidence:** `Enter` held for 1 s, with the first repeat after 500 ms and 15 repeats 33 ms apart, and a submit button as the anchor. The numbers are the submits of the anchor's form in each of three runs ([readings](checks/recheck-readings.txt), part 3; [probe](probes/recheck-timed.browser.test.ts.txt)):

  | The action | Its `click` listener takes | Chromium | Firefox | WebKit | Without the hook, as on `main` |
  | --- | --- | --- | --- | --- | --- |
  | each of the three | 0 ms | 0 | 0 | 0 | 0 |
  | `mx-button` | 20 ms | 4, 1, 1 | 1, 1, 0 | 6, 6, 6 | 0 |
  | `<button>` | 50 ms | 7, 7, 7 | 7, 7, 7 | 7, 6, 8 | 0 |
  | `mx-button` | 50 ms | 7, 7, 8 | 7, 7, 7 | 8, 8, 8 | 0 |
  | `<div role="button">` | 50 ms | 7, 7, 7 | 7, 7, 7 | 7, 7, 7 | 0 |

- **`Space` has it too** at a page's own action that clicks on `keydown`: an `<input>` as the anchor gets 7 to 9 spaces.
- **A second press has it too.** With `Enter` pressed twice, 120 ms apart, and a listener that takes 200 ms, the second press sends the form in 9 of 9 runs in Chromium and Firefox and in 5 of 9 in WebKit. On `main` it clicks the action again. Property 8 allows this: _"A key that a person presses right after it acts where the focus is by then."_ But the focus is on the anchor only because the tooltip has put it there for a moment. The person pressed the action twice.
- **Requirement:** `RD-155` property 8, _"A key that clicks an action does nothing at the anchor."_ A repeat is the same key, still held.
- **Bounds:** the action's `click` leaves the tooltip open and moves no focus. When the `click` calls `close()`, the repeats reach the anchor on `main` too, because the focus stays there. The nineteenth amendment caused the finding, and not the repair of proof-1.
- **Why it is a problem:** an action whose listener draws a part of the page takes 50 ms easily, and a key held a little over half a second is enough.
- **Required property:** no repeat of the key that clicked an action acts at the anchor while the tooltip stays open. What a second press does in that time is the architect's to say, because the present sentence allows it.

### A capture listener on the document lets the key through when the action's `click` focuses a field in the `action` slot

**proof-4, tier A.** It is also a finding on `RD-155`, whose reason in the twenty-first amendment is wrong for this case.

- **Current behavior:** a capture listener on the document clicks the action at `keydown`, and the action's `click` focuses an `<input>` in the `action` slot. The `keydown` then reaches the tooltip with the focus in an action, so the tooltip takes it for a new key and doesn't cancel it. The rest of the key goes to the `<input>`. `Enter` there sends the form, for which the browser clicks the submit button, which is the anchor. `Space` or a letter is typed into the `<input>`.
- **Evidence:** 1 `click` at the anchor and 1 submit, in the three engines ([readings](checks/recheck-readings.txt), part 6; [probe](probes/recheck.browser.test.ts.txt), part 3). With the listener on the action itself, there is none. `main` has the fault for both listeners. With the condition on the focus taken out, as at `c0cf9ff5e`, no case has it. So the first repair covered it, and the second opened it again.
- **Requirement:** `RD-155` property 8, _"When the `click` that moves focus runs while the key's `keydown` is still being dispatched, the tooltip cancels that `keydown`."_
- **The wrong reason:** the _Why_ says _"When an action has it, the key is a new one, and is the person's."_ Here an action has the focus and the key is the same one.
- **Required property:** the `keydown` in which the `click` ran is canceled wherever the `click` has put the focus, and the next key isn't.

### A listener that stops the `keydown` before it reaches the tooltip gives the key to the anchor

**proof-5, tier A.**

- **Current behavior:** a capture listener on the document clicks the action and calls `stopPropagation()`, but not `preventDefault()`. The tooltip never gets the `keydown`, so it cancels nothing, and the browser gives the rest of the key to the anchor.
- **Evidence:** in the three engines, `Enter` clicks a submit button, a plain button and an `mx-button`, and sends the form of an `<input>` and an `mx-text-field`. In Firefox it follows a link. `Space` is typed into the two fields. On `main` none of these happens while the tooltip stays open ([readings](checks/recheck-readings.txt), part 4; [probe](probes/recheck.browser.test.ts.txt), part 1).
- **Requirement:** property 8, as in proof-4, and _"The page needs to cancel nothing."_ Property 12 names a `passive` listener as a limit, and not this one.
- **Bounds:** I know no page that does this. It needs a listener above the tooltip that clicks the action, stops the event and doesn't cancel it.
- **Required property:** the key does nothing at the anchor here either, or `RD-155` names the case as a limit beside the `passive` listener. That choice is the architect's.

## What holds

**proof-1, one key.** In the three engines, the action gets one `click` and the anchor gets nothing:

- with `Enter` and `Space`, a listener on the action, on the document and on the window in the capture phase, and with the tooltip that stays open or that the `click` closes;
- with a submit button, a plain button, an `mx-button`, a link, an `<input>`, a checkbox, a `<summary>` and an `mx-text-field` as the anchor;
- in all 60 cases of the architect's probe, part A.

**What the repair must not break:**

- **A character typed right after the `click`** reaches the field that the `click` focused, in the `action` slot and outside the tooltip. It holds with a `<div>`, a `<button>` and an `mx-button` as the action, and with the page busy for 400 ms or not: 48 of 48 cases in each engine. The architect's probe agrees.
- **The anchor's own keys** act as on `main` after an action was clicked, with the eight anchors.
- **`Escape`** on an action, on the anchor and after an `Enter` closes the tooltip once and leaves the focus on the anchor. `Tab` and `Shift+Tab` go where they go on `main`.
- **`mx-tooltip`** has the results of `main` in each case.
- **A dialog** that the key opens returns the focus to the anchor. The same `Enter` no longer presses the dialog's first button, as it does on `main`.

**proof-2:**

- **The two rows** pass in Chromium and Firefox and fail as expected in WebKit. A mutation that fires `close` whenever a closed tooltip leaves the document makes both report an unexpected pass in WebKit, so they show when the limit is gone. The rows on a removal while open catch the same mutation in the three engines.
- **A tooltip that a dialog closed and that leaves after two frames** fires `close` once in WebKit.
- **The documentation:** `tooltip.mdx`, `rich-tooltip.mdx` and the JSDoc of `close` in both elements name the third exception, with WebKit, the dialog, the removal or move, and the next frame. No text under `packages/*/src` or `.agents/docs` still says two exceptions for the tooltips.

**The known limits** weren't read again: the `passive` listener of property 12, and #1203.

## For the architect

- **`Escape` doesn't close the tooltip when a page's listener clicks an action at `Escape`.** On `main` it does both. The tooltip cancels the `keydown`, and the browser then doesn't close the popover, in the three engines. The twentieth amendment names the cost in general, _"the key does nothing else at the action either, such as scroll the page"_, and not this case. The pages say that `Escape` closes the tooltip. It isn't a finding, because the amendment's rule asks for it.
- **The flag `hasMovedFocus` does nothing that the rows can see.** The rows pass in the three engines without it and when it is never cleared, because a real key reaches an action only when an action had the focus. It isn't a fault of the behavior.

## Scope

- **Read:** the diff of `packages/` from `5d82650fe` to the head that belongs to the unit, and the tooltips' behavior around it. The merge of `main` brought #1190 and #1193, which have their own reviews.
- **Ran, one engine at a time:** the affected files, the mutations, my two probes and the architect's two. The commands are in [`recheck-run.mjs.txt`](probes/recheck-run.mjs.txt).
- **`verify`** passed on this head, run 52233451706, in Chromium only. Firefox and WebKit are read from my own runs.
- **Baselines:** the unit has no proposal, and the repair changes nothing that a row draws. No inspection is owed.
- **Not covered:** Safari itself, a screen reader and a real keyboard. Playwright sent the keys at the times above. The menu's and the select's files weren't run again, because the repair doesn't change their source.

## Runs

**The affected files, unmutated:**

| Files | Engine | Passed | Failed | Skipped | Expected failures |
| --- | --- | --: | --: | --: | --: |
| `tests/tooltip` | Chromium | 371 | 0 | 2 | 0 |
| `tests/tooltip` | Firefox | 331 | 0 | 42 | 0 |
| `tests/tooltip` | WebKit | 329 | 0 | 42 | 2 |
| `tests/forced-colors`, after the merge of #1190 | Chromium | 226 | 0 | 0 | 0 |
| `tests/forced-colors`, after the merge of #1190 | Firefox | 226 | 0 | 0 | 0 |

**The mutations.** Each was repeated in the three engines, and **none was read from the implementer's record alone.** The counts are of failing rows, of the 17 of #1170 in the rich tooltip, and of the 98 of `tooltip.browser.test.ts` for the last two.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| No hook on the `click` | 7 | 7 | 7 |
| A `keydown` that is being dispatched isn't canceled | 3 | 3 | 3 |
| A `keydown` that arrives after the `click` isn't canceled | 1 | 1 | 1 |
| A `keydown` that reaches a focused action is canceled too | 1 | 1 | 1 |
| mine: each `keydown` in an action is canceled | 6 | 6 | 6 |
| mine: no flag, the focus alone | 0 | 0 | 0 |
| mine: the flag never cleared | 0 | 0 | 0 |
| mine: the `keydown` canceled at the `click` whatever its phase | 0 | 0 | 0 |
| mine: no report of a close without an event | 0 | 0 | 2 |
| mine: `close` fired when a closed tooltip leaves the document | 4 | 4 | 4 |

- **They agree with the report** for each change that it names.
- **The zeros are explained.** The two of the flag are above. A cancellation after the dispatch has ended does nothing, so the third is equivalent. Only WebKit closes a popover without an event.
- **No row has a held key,** a capture listener whose action focuses a field, or a listener that stops the event. So no row catches proof-3, proof-4 or proof-5.
