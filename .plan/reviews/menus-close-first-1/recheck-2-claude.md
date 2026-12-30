# PR #1268, what the recheck left: second recheck

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: recheck-1 is closed, and there is no new finding.** Nothing in this change blocks. The unit still waits for item 5 of the plan's earlier list, the repair of #1280, which I didn't review.

- **Read at** `47b8c5788`, limited to the change since `efb0c9922`.
- **Contract:** [`repo:RD-280`](../../decisions/RD-280.md) property 9 and its second amendment, #1170 r11, and the [plan](../../menus-close-first-1/menus-close-first-plan.md#what-the-recheck-left), _What the recheck left_.
- **The earlier recheck** is [`recheck-claude.md`](recheck-claude.md). The runs of this one are in [`recheck-2.txt`](checks/recheck-2.txt).

## What the plan asked for

| Part | Now | What I read |
| --- | --- | --- |
| Property 9, `mx-menu` | Holds | A key that is canceled when it reaches the menu gives no item a `click` and moves no focus, in the three engines. An item with `keepopen` whose listener cancels the key and clicks it gets one `click` |
| The four witnesses of #1170 r11 | There | Each passes in the three engines, and fails in each without the condition |
| The text of `mx-menu` | True | With `keepopen`, a key that isn't canceled gives a second `click`. A bubbling listener on the menu runs too late, canceled or not |
| The text of `mx-fab-menu` | True | The same second `click`, and a cancellation works wherever the listener is |
| The records | Agree | `RD-280`, the note in `RD-91` and the report say what the code does |

**The architect's readings hold for the unit.** All 103 lines of the trial are the same at `47b8c5788`, in each engine.

## What else I looked for

My [probe](probes/recheck-2-keys.browser.test.ts.txt) has 53 cases, with the same result in the three engines:

- **Items that a page's element passes on** behave as the page's own do, for a listener on the item, on the menu and on that element.
- **A capturing listener on the menu itself** cancels the key in time too. The text sends the page to the item, which is right for every listener, so this isn't a finding.
- **A canceled letter isn't typed text:** `Space` right after it activates the item.
- **A canceled key leaves the next one alone.** `Enter`, `ArrowDown` and `Escape` after it do what they do otherwise.
- **A held `Enter` or `Space`** whose listener cancels each `keydown` and clicks at the first gives one `click`.

`mx-select` handles its keys itself, so the change doesn't reach them. `RD-280` already says that its handler doesn't read a cancellation.

## Runs

**`verify`** passes on `47b8c5788`, [run 52805176807](https://github.com/ausginer/material-x/actions/runs/52805176807), in Chromium alone. The change draws nothing new, so there is no baselines proposal and none is needed.

**The affected files,** local, one engine at a time: `tests/menu` and `tests/select`.

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    767 |      0 |       5 |
| Firefox  |    736 |      0 |      36 |
| WebKit   |    734 |      0 |      38 |

**Repeated in the three engines:** the mutation that removes the condition. The four new rows fail in each, and the other 35 of the file pass.

**Read from the implementer's record,** in Chromium: the check at `Enter` and `Space` alone, and the check at the other keys alone. Each fails the rows that it should.

Every run started at an `anon` under 11000.

## Not checked

- Item 5 and #1280, and #1260.
- The FAB menu's test files, because only its text changed. The architect's probe read its keys.
- The other test files in Firefox and WebKit. The merge queue runs them.
- Safari itself, a screen reader, and a real keyboard's repeat.
