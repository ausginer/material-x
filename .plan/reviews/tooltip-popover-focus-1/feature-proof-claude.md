# Feature proof: a tooltip around a button to which another popover returns focus

- **Reviewed:** `80af307e247c5a6d813311221829bfb9ac2c2724`, on `material-x/tooltip-popover-focus-1` (#809), from `df988287b`.
- **Contract:** #799 r0, which names `repo:RD-155` property 4, its focus.
- **Verdict: #799 r0 is met.** The unit has no finding of its own. There is one older finding, tier B, in a test row that #809 doesn't change.

## What was read

| Required property | Reading |
| --- | --- |
| `RD-155` property 4, a popover that closes | Met. The tooltip is open a frame and a task after Escape, for both elements in the three engines. |
| `RD-155` property 4, a popover that opens | Met, for both elements in the three engines. |
| 1. No error | Met. No `error` event in any row or probe case. |
| 2. Focus that has already left | Met for `blur()` in the same task, by its row. Met for a `blur()` before the other popover has finished, by the probe, as it opens and as it closes. |

- **The unmutated pass.** Chromium ran locally: 169 passed and 2 skipped in the five files of `tests/tooltip` other than the visual one. Firefox and WebKit are from `verify`'s run [49846220845](https://github.com/ausginer/material-x/actions/runs/49846220845) on the reviewed head, where the same files pass in both jobs. The five new rows have no engine condition.
- **Without the repair, all five rows fail in each engine,** as #799 says. The implementer had read this in Chromium only.
- **Sizes:** the report's three figures are those of the pull request's size comment.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.

## Mutations

All five of the implementer's were repeated in the three engines ([readings](checks/mutations.txt)). None was read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M0, no repair | 5 rows fail | 5 | 5 |
| M1, the refusal swallowed with no second try | 4 | 4, and the older row of `reviewer-1` | 4 |
| M2, the second try in a microtask | 4 | **Survives** | 4 |
| M3, the second try without the check of focus | 1 | 1 | 1 |
| M4, every show at focus in a task | 9 | 9 | 9 |

M2's survival in Firefox isn't a finding. #799's evidence says that the browser refuses again in a microtask in Chromium and WebKit, and names no refusal in Firefox.

## Cases beyond the rows

Each was read three times for each element in each engine ([probe](probes/cases-beyond-the-rows.browser.test.ts.txt), [readings](checks/cases-beyond-the-rows.txt)). The engines agree, except where the list says so.

- **The tooltip shows** after Enter on a menu item, and around an `mx-icon-button` that opens its menu with the listeners of the menu's page. It then stays while focus stays, hides after Tab leaves, and closes at a second Escape.
- **The tooltip stays closed, with no error,** when the menu item opens a modal dialog or another popover, and when the tooltip leaves the document in the same task. A persistent rich tooltip stays closed too.
- **Opened by a press, then Escape:** the tooltip shows in Chromium and WebKit, where the button matches `:focus-visible`, and stays closed in Firefox, where it doesn't. Property 4 asks for that.

## Findings

### `reviewer-1` (tier B, older than this unit): T13's `close()` row reads `close` before the task that fires it

- **Finding:** `tooltip.browser.test.ts:407`, _"should close on close(), with one close"_, fails now and then in Firefox.
- **Current behavior:** it failed in 2 of 15 Firefox runs under M1, with 0 closes where 1 is expected. M1 changes only the `focusin` listener, which the row doesn't reach. The row passed in 12 of 12 unmutated runs, and in CI.
- **Why it is a problem:** the tooltip fires `close` from its popover's `toggle`, which is a queued task, and the row waits one frame. A frame doesn't wait for that task. A run that fails on the row blocks the gate with no defect behind it.
- **Evidence:** with the page's thread busy for 20 ms after `close()`, the frame came before `close` in 94 of 300 tries in Firefox, and for 40 ms in 140 of 300. In WebKit it was 1 of 300 at 40 ms, and in Chromium none. `close` always came a task later ([probe](probes/close-after-a-frame.browser.test.ts.txt), [readings](checks/close-after-a-frame.txt)).
- **Related rows, by reading only:** `tooltip.browser.test.ts:144` and `:325` also count a `close` after one frame. `:325` failed once in `drop-use-slot-1`'s record. tooltip-1's `reviewer-2` was the same defect in the long-press row, which now waits for `toggle`.
- **Required property:** a row that counts `close` reads it after the `toggle` task that fires it, so it fails only when the tooltip fires no `close` or more than one.
- **Route:** the architect, to register it as an issue. It doesn't hold #809.

## Observations for the architect

- **A page's own `show()` while another popover opens or closes** throws an `InvalidStateError` in each engine, called from `beforetoggle` and from `focusin`. #799 lists the case as not read, and the unit leaves it as it was. The documentation of `show()` doesn't mention it.
- **A pointer that has just reached the anchor:** when a script returns focus to the anchor and takes it away in one task, within the pointer's 250 ms, the tooltip doesn't show though the pointer stays. The refused `show()` has already cleared the hover's timer. By reading, the code before the repair cleared it too. #799's property 2 asks for a closed tooltip there, so this isn't reported as a defect.
- **`persistent` set in the same task as the returned focus:** the second try shows the rich tooltip, though focus doesn't show a persistent one. It takes a script that sets the attribute in that task.

## Not covered

- **Safari:** no run was started, as the task asks. WebKit here is Playwright's.
- **The visual file** of `tests/tooltip` is CI's. It passed in `verify`'s Chromium job.
- **The rest of the suite** wasn't run locally.
- **A real screen reader** wasn't used.
