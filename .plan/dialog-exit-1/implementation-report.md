# `mx-dialog`'s fade in every browser — implementation report

By the implementer on 2026-12-29, on the coordinator's task for #944, by the steps of the [plan](dialog-exit-plan.md#work), under [`repo:RD-151`](../decisions/RD-151.md) and [`repo:RD-159`](../decisions/RD-159.md) property 6. The pull request is #1259. The code is at `5f7f5bb5d`, and the repair after the feature proof is [below](#after-the-feature-proof).

**Status: implemented.** The feature proof in the three engines follows. `verify` was pending when this was written.

## What there is

- **`mx-dialog` is in the layer** of `core/styles/dialog-layer`, and opens through `useDialogLayer`. It no longer uses `useCloseOnRemoval`, which stays for the search view. The layer's styles didn't change, and the hook changed only [after the feature proof](#after-the-feature-proof).
- **The dialog's sheet** gives the dialog its place and its `display` in every state, and has no transition of `display` or `overlay`. The scrim's literal and its motion are only in `core/styles/dialog-layer`.
- **`returnValue`** is reset after the hook's opening, so a refused opening keeps the last value.
- **The documentation** in `dialog.ts` and `dialog.mdx` has the closing and both limits.

## Where the rows differ from the plan

- **The reduced-motion row reads the transitions that run at the close.** It read the computed durations before, because Firefox and WebKit ran none.

## Size

Brotli bytes, from `aube exec just size`, on `5bccfe332` and with this unit:

| Row             | before | after | change |
| --------------- | -----: | ----: | -----: |
| `dialog/dialog` |   3962 |  4668 |   +706 |
| `complete`      |  68332 | 68325 |     −7 |

No other row changed. The entry takes the hook and the layer's styles, less `useCloseOnRemoval` and its own scrim. `complete` had both already, from the sheets. Both readings are inside the plan's limits of 2 KB and 300 B.

## Witnesses

Each change was made alone and restored. They ran in Chromium on the dialog's three files, and the first one in the three engines on `dialog-motion.browser.test.ts` alone.

| Change | Rows that fail |
| --- | --- |
| the exit left to transitions of `display` and `overlay`, as at `3d324fb60` | 15 of the file's 17 rows in Firefox, and the same 15 in WebKit: all but the opening's fade and the removal during the fade. In Chromium, 2: the closing's transitions and reduced motion |
| the layer hidden at the close | 13: the fade rows (7), the close that isn't delayed (2), what is open over the dialog (3), the opening during the fade |
| the closed dialog shown again as a popover | 2: under a modal dialog and under an `mx-snackbar` that were opened over it |
| the closed dialog without its place | 7: the fade rows, by the box |
| the dialog not made inert at the close | 2: the close that isn't delayed, in both layouts |
| the full-screen layout's layer backdrop left at the scrim's color | 2: D6, in both windows |
| the scrim's color as a literal | 1: `--md-sys-color-scrim` on the dialog |
| `returnValue` reset before the hook's opening | 1: the `beforetoggle` row |
| `showModal()` during the fade by the native method alone | 1: the opening during the fade |
| `useCloseOnRemoval` kept beside the hook | none. Property 14's rows don't tell the two apart |
| `max-inline-size`, `max-block-size` or both on the open dialog alone | 1: the box of a basic dialog at its size limits, in Chromium, Firefox and WebKit |

- **The first change** brings back the element's four files. The fixture then read the dialog's own backdrop as the scrim, so that the rows fail for the missing fade and not for the missing layer.
- **The last change** answers `proof-2` of the [feature proof](../reviews/dialog-exit-1/feature-proof-claude.md). Its row came after `1b26a3781`: a long text opens the dialog at 560px by 608px in a 1280px by 720px window, and the box stays the same during the fade. Each of the three variants ran on `dialog-motion.browser.test.ts` in each engine, where all 18 rows pass without the change.
- **The second change** first left the row of the opening during the fade passing, because a dialog that is gone and opens from 0 has no jump. The row now also reads that the dialog was partly drawn.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/dialog` without its visual file | Firefox | 164 pass, 4 skipped |
| the same | WebKit | 157 pass, 11 skipped |
| `tests/dialog`, the two sheets, search, the snackbar, `tests/core`, `tests/support`, `tests/forced-colors` and the suites that list elements | Chromium and Node | 3908 pass, 4 skipped, 1 timed out |
| `tests/package-entries.node.test.ts`, whose row on packing timed out above on a busy machine | Node | 106 pass, alone |

- **The skipped rows** have engine conditions from before this unit, which adds none.
- **After the Firefox and WebKit runs,** only the row of the opening during the fade gained its extra assertion. It ran again in Chromium.
- Format, lint, typecheck and the check of American spelling pass. The legacy scan names three listeners or calls of `showModal()` in rows, which no declarative command can replace.

## After the feature proof

The [ruling](../reviews/dialog-exit-1/feature-proof-ruling-claude.md) on `proof-1` and `proof-3` allowed one change of the shared hook.

- **`useDialogLayer` takes the transitions in the layer alone,** in each of the three places that read its animations: the wait for the end of a closing, the calls that end the motion, and the write before the layer is shown again. The repair holds for `mx-dialog` and both sheets. No component and no style changed.
- **#944's rows on an animation of the page** are new: 2 on `mx-dialog`, and 8 on the hook. No existing row's code changed. The two files' helpers that pause and end the motion now read transitions alone, because `finish()` throws on an endless animation, and the hook's test element has the part `impl`.
- **No closing uses anything but transitions.** The source folders of the dialog, both sheets and the layer have no keyframes and no `animate()` call.

**Witnesses,** each made alone and restored, in Chromium, on the hook's file and `dialog-motion.browser.test.ts`, whose 96 rows pass without them:

| Change | Rows that fail |
| --- | --- |
| the hook waits for each animation in the layer, as at `1b26a3781` | the 10 new rows: `mx-dialog` in both layouts (2), a closing of the hook's modal and standard dialog with an endless and a longer animation (4), the initial opening, the change to each variant (2), the move |
| the hook leaves out only animations that never end | 2: the hook's closing with an animation longer than its own, modal and standard |

No row reads the write before the layer is shown again on its own. It sets each animation to the time that it already has, and I read no effect of it on the page's animation.

**The affected files, unmutated,** one engine at a time: the files of the dialog, the hook and both sheets, and eight suites that list the elements or hold one of them, without the visual files. They are 20 files with 1665 rows.

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1665 |      0 |       0 |
| Firefox  |   1460 |      0 |     205 |
| WebKit   |   1433 |      0 |     232 |

The new rows run in each engine, with no engine condition.

**Size,** in Brotli bytes: `dialog/dialog` 4660 (−8 from the reading above, +698 with the whole unit), `complete` 68322 (−3, and −10). Both are inside the plan's limits.

Format, lint and typecheck pass, and the legacy scan has no finding in the three files.

## After the recheck

This answers `proof-4` of the [recheck](../reviews/dialog-exit-1/feature-proof-recheck-claude.md) of `8cac70fc2`. Only `dialog-motion.browser.test.ts` changed, and no source.

- **The row that draws the fading dialog pauses the fade when the dialog closes,** in an observer's callback on the native dialog's `open`, and not after the press has returned. The callback runs before the next frame, so the result doesn't depend on the time that the press takes. It is one row in seven cases, by each way of closing in each layout. The cases of Escape and the click outside had the defect.
- **The file's other rows** close the dialog by a call in the page, `close()`. They pause the fade with no frame in between, because the first read of `expect.poll` follows in microtasks, as I read in Vitest's code. They didn't change.

**A slow return,** forced by a wait of 1 s between the close and the reading, in a scratch copy of the file as it was and as it is. The row's seven cases:

| Engine   | Before      | After    |
| -------- | ----------- | -------- |
| Chromium | 7 of 7 fail | all pass |
| Firefox  | 7 of 7 fail | all pass |
| WebKit   | 7 of 7 fail | all pass |

**Witnesses,** each made alone and restored, on the repaired file without the wait. All 20 of its rows pass in each engine without a change.

| Change | Engines | Rows that fail |
| --- | --- | --- |
| no transition of the closing dialog or its scrim | all three | 18, with the row's 7 cases |
| no transition of the closing dialog alone | all three | 10, with the 7 cases |
| no transition of the closing scrim alone | all three | 11, with the 7 cases |
| the layer hidden at the close | Chromium | 16, with the 7 cases |

Format, lint and typecheck pass, and the legacy scan has no finding. The wait stands for a slow return: no run had a real press that was slow by itself, and the busy machine was not reproduced.

## Not checked

- The visual rows and the documentation's build, which `verify` runs. No image should change.
- The site's rows on the components. The run on this machine gave no result in seven minutes, under a load average of 40. This unit changes nothing in the site.
- Safari itself, and a screen reader.
