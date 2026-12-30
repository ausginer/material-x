# PR #1259, `mx-dialog` closes with its fade in every browser: feature proof

**Files were read at:** `ea66d645e`, the head of `material-x/dialog-exit-1` and of PR #1259. Runs and mutations were made in the worktree of that branch, and each mutation was restored.

**Governing records:** #944 r4, [`repo:RD-151`](../../decisions/RD-151.md) with its tenth amendment, [`repo:RD-159`](../../decisions/RD-159.md) property 6, and the [plan](../../dialog-exit-1/dialog-exit-plan.md). The [report](../../dialog-exit-1/implementation-report.md) was read as a claim.

**Verdict: the fade is proved at `ea66d645e` in Chromium, Firefox and WebKit, with one exception that needs a ruling.** Every witness of #944 passes in the three engines, except one that can't exist (`proof-3`). The exception is `proof-1`, tier A: with an endless animation of the page on `::part(impl)`, the closed dialog keeps its box, and can stay visible over the page. Acceptance waits for the architect's answer to `proof-1`. `verify` passes on this head.

## Findings

### A closed dialog stays drawn while the page runs an endless animation on its part

**proof-1, tier A. To the architect:** the behavior is the shared hook's, and the plan's stopping boundary keeps the hook out of this unit.

- **Contract:** `RD-151` property 11 says _"Once the fade has ended, the dialog has no box."_ It names no exception for an animation of the page.
- **Current behavior:** when the page gives `::part(impl)` an endless animation, the dialog closes, fires `close` and becomes inert, and its layer stays shown until something else hides it. An opening afterwards works.
- **Why it is a problem:** if that animation changes `opacity`, the dialog stays visible at the center of the window, over the page. The user can't press it or close it, and the page gets no event about it. With any other endless animation, the dialog is invisible but keeps its box. The old exit did neither, in any engine, so `mx-dialog` gets worse here.
- **Evidence** ([readings](checks/readings.txt), [probe](probes/endless.browser.test.ts.txt)), the same in the three engines:

| The page's animation on `::part(impl)` | Old exit | At `ea66d645e` |
| --- | --- | --- |
| endless, on `opacity` | no box within 170 ms | a box after 3 s, drawn in the dialog's color at the window's center |
| endless, on `scale` | no box within 170 ms | a box after 3 s, at opacity 0 |
| 1.5 s long, started at the opening | no box within 170 ms | a box until the animation ends, at opacity 0 |
| endless, on `::part(impl):modal` | no box within 170 ms | no box within 180 ms |

- **What it reaches:** `mx-bottom-sheet` does the same with the endless `opacity`, read in the three engines. `mx-side-sheet` shares the hook, and I didn't read it. So the defect is on `main` already, and this unit brings it to `mx-dialog`.
- **The plan** names this case under _Not read_, and says that nothing in #944 asks for it. Property 11's sentence does. The repository also treats such an animation as a page's right: a row of #1045 moves a dialog that has one.
- **Required property:** a closed `mx-dialog` has no box once its own fade has ended, whatever animation the page runs on its part. Or `RD-151` and the documentation name the limit.

### No row reads the closing box of a dialog at its size limits

**proof-2, tier C. To the implementer.**

- **Current behavior:** the element is right. A long dialog keeps its box and its scroll position while it fades, in both layouts and the three engines.
- **Evidence:** with `max-inline-size` and `max-block-size` on `.host[open]` alone, all rows of `dialog-motion` and `dialog.spec` pass in the three engines. My probe with a long text then reads another box during the fade of the basic dialog, and its content back at the start.
- **Why it is a problem:** the fade's rows open a 280px by 180px dialog, which reaches neither limit. The plan's design asks for the size limits in every state, because the browser's own stop applying at the close. A later change could break that unnoticed.
- **Required property:** a row fails when a basic dialog at its size limits changes its box at the close.

### #944 asks for a click outside a full-screen dialog, which can't happen

**proof-3, tier C. To the architect: the contract's witness is wider than the unit.**

- **Contract:** #944's first witness asks for a row for _"a click outside with `closedby="any"`, in both layouts"_.
- **Why it is a problem:** `RD-151` property 8 says that the full-screen layout leaves no window outside the dialog, so `closedby` changes nothing there. The witness can't be met as written.
- **What it asks of the implementation:** nothing. The basic layout has the row, and the full-screen layout has rows for the three ways that can close it.
- **Required property:** the witness asks for the click in the basic layout alone.

## The coordinator's two questions

- **`useCloseOnRemoval` kept beside the hook asks for nothing.** No row fails in any engine, and none is owed. Property 14 states what the page sees, and that is the same with both. The dialog is closed once, and whichever hook comes second finds it closed. The rows do hold the property: without the hook's own close on a removal, 22 rows fail in Chromium, 24 in Firefox and 22 in WebKit. That `mx-dialog` no longer uses `useCloseOnRemoval` was read in the source.
- **The fade row of the click outside in the basic layout alone** is right, and it asks for an amendment of #944's witness: `proof-3`.

## The properties

| Property | State | How |
| --- | --- | --- |
| `RD-151` 11: the fade in both layouts, whatever closes the dialog | Holds | The rows of #944, and the frames of an unpaused fade in the probe |
| 11: its box, its scrim, above the page | Holds | The rows. The probe adds a transformed, filtered, contained or clipped ancestor, a scrolled page, a placed part and a long text |
| 11: no box once the fade has ended | Holds, except `proof-1` | The rows, and the probe. A slotted endless indicator doesn't hold the layer |
| 11: the close isn't delayed | Holds | The rows. The probe adds a press on the scrim, which reaches the page, and four presses of Tab, which never enter the dialog |
| 11: what was opened over it stays over it | Holds | The rows, for a modal dialog and `mx-snackbar`, and the hook's rows for a manual and an `auto` popover |
| 11: an opening during the fade | Holds | The row, and the probe's `close()` and `showModal()` in one task |
| 11: a removal during the fade | Holds | The row, and the probe's removal in the `close` listener, with no error |
| 2: the layer, and an opening in another popover's change | Holds | The row for a closed dialog. The probe reads it during the fade: the error, `returnValue` kept, and the fade going on to its end |
| 4 and 5: the close, `returnValue` and the focus | Hold | `dialog.browser`, whose earlier rows are unchanged except D14's read of the scrim |
| 8: the scrim and its color | Holds | The two scrim rows and the row for `--md-sys-color-scrim` |
| 14: a move or a removal | Holds | The rows of #1045, unchanged |
| `RD-159` 6: the layer, and both limits in the documentation | Holds | Read in `dialog.tpl.html`, `dialog.ts` and `dialog.mdx`. Each text names both limits and `--md-sys-color-scrim` |

#944's own property 1, on the date and time pickers, waits for them to be on `main`.

## Runs

**The affected files, unmutated,** one engine at a time: the 32 behavior and spec files that test the dialog, the two sheets, the search view, the hook, or every component ([counts by file](checks/runs.txt)).

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   2654 |      0 |       3 |
| Firefox  |   2430 |      0 |     227 |
| WebKit   |   2166 |      0 |     491 |

The unit adds no engine condition. The dialog's three files give the report's counts: 164 passed in Firefox and 157 in WebKit.

**The mutations, each repeated in the three engines** ([rows](checks/mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the exit left to transitions of `display` and `overlay` | 2 | 15 | 15 |
| the layer hidden at the close | 13 | 13 | 13 |
| the layer shown again at the close | 2 | 2 | 2 |
| the closed dialog without its place | 7 | 7 | 7 |
| the dialog not made inert | 2 | 2 | 2 |
| the full-screen backdrop left at the scrim's color | 2 | 2 | 2 |
| the scrim's color as a literal | 1 | 1 | 1 |
| `returnValue` reset before the opening | 1 | 1 | 1 |
| `showModal()` during the fade by the native method | 1 | 1 | 1 |
| `useCloseOnRemoval` kept beside the hook | 0 | 0 | 0 |
| mine: the hook doesn't close at a removal | 22 | 24 | 22 |
| mine: the size limits on the open dialog alone | 0 | 0 | 0 |

- **They agree with the report's counts.** The third one is my variant: it takes the layer out of the top layer and puts it back, where the plan shows the dialog itself as a popover. The same two rows fail.
- **The first one differs between engines** because Chromium draws the old exit, as #944 says.
- **Firefox's two more** are the `moveBefore()` rows. Chromium keeps the dialog modal, and WebKit has no `moveBefore()`.

**`verify`,** run 52595483238, passes on `ea66d645e`. It isn't a full run: its Firefox and WebKit jobs were skipped, and the runs above stand for them.

- **Visual:** the dialog's 8 rows and every other visual row pass against the committed images.
- **Documentation:** the `docs` job built Storybook and the site, and its smoke test passes.
- **The site:** `site-chromium` passes, with the 251 rows of `components.node.test.ts`.
- **Size:** its comment gives the report's figures after the change, 4668 and 68325 bytes. I didn't measure the figures before it.

**Baselines:** the unit adds and changes no image and has no proposal, so the `baselines` pass had nothing to inspect.

## The plan

Its other properties, witnesses and reasons hold. Its sentence on an endless animation doesn't (`proof-1`).

## Not checked

- Safari itself, and a screen reader.
- **WebKit's unpaused fade, frame by frame.** On this machine, under a load average above 40, it drew one or two frames of the fade. The readings of its box, its scrim and its cover are of a paused fade.
- **`mx-side-sheet`** with an endless animation.
- **The merge with `main`,** which has two commits more. `git merge-tree` finds no conflict, and no row ran on the result. The plan asks the second of this unit and #1244 or #1178 to merge `main` and run the dialog's rows again.
