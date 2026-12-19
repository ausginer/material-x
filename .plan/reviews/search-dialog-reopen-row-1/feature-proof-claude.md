# Feature proof: a row opens the dialog that holds a docked search view twice

- **Reviewed:** `3a383204f87ed09323e315ec64ffc64fb47658ba`, on `material-x/search-dialog-reopen-row-1` (#870), from `7b7887074`.
- **Contract:** #808 r1, decisions at `7b788707483d2fb81fd03d643b34eac5ab1a9dba`. Its body names `repo:RD-113` property 6, read there. The task's prompt didn't name the decisions commit at first, and the coordinator named it on request.
- **Verdict: #808 r1 is met,** and the head is accepted. The review has no findings.

## What was read

| Required property | Reading |
| --- | --- |
| A row in `search-view-window.browser.test.ts` opens a modal dialog of the page that holds the bar and the view, opens and closes the view, closes the dialog, opens both again, and then reads the header on the bar's top, centred on it | Met. _"should cover the anchor’s top, centred on it, when the dialog opens again"_ does these steps in this order. It expects the header's top at 150px, the dialog's 50px and the bar's 100px in it, and the header's centre at the bar's. |
| The row fails with #808's mutation M8 | Met. It fails in Chromium, Firefox and WebKit, and it is the only row of the two files that fails. |
| The row that fails when the element is shown before the dialog first opens and kept shown still does | Met. _"should cover the anchor’s top, centred on it"_ fails with mutation K in the three engines. The new row fails with K too. |
| `repo:RD-113` property 6, docked layout | The source doesn't change. The new row passes unmutated in the three engines. |

- **What the diff changes.** Only `packages/material-x/tests/search/search-view-window.browser.test.ts`. The block _mx-search-view docked in a modal dialog that the page opens later_ gets two helpers. `createSurface` holds the old row's setup without changing it, and `placeOf` reads the header's top and centre. The old row keeps its steps: it opens the dialog once, then the view. No source, no record and no other test changes.
- **The unmutated pass.** Chromium ran locally: the two files give 177 passed, the 59 rows of the window file among them. Firefox and WebKit come from `verify`'s run [50500965645](https://github.com/ausginer/material-x/actions/runs/50500965645) on the reviewed head. In its `firefox` job the window file passes 59 rows and the spec file 118. In its `webkit` job the window file passes 59 and the spec file passes 118 with 1 skipped. The run's conclusion is success.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal, so nothing was inspected.
- **Not covered:** #808's _Not read_: Safari, and a dialog that opens again while the element is left shown and keeps its box. The other rows of the two files were read only as passing or failing.
- **Limit of the local runs.** I ran one engine at a time. During the runs, sessions in other slots ran their own vitest files, which this session can't stop. Each mutation gave the same rows in each engine.

## Mutations

All of them were repeated in the three engines ([runner](probes/run-mutations.sh.txt), [readings](checks/mutations.txt)). Each run takes `search-view-window.browser.test.ts` and `search-view.spec.browser.test.ts` together, 177 rows, and `src/search` is restored after each one.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M8 (#808): in `readPlace`, `anchor.style.display = 'none'` in place of `anchor.hidePopover()` and `anchor.style.display = ''` | The new row fails, 176 pass | The new row fails, 176 pass | The new row fails, 175 pass, 1 skipped |
| K: the element is shown as a popover when the view connects and kept shown, with `display: none` in the sheet and a box only during a read | Both rows of the block fail, 175 pass | Both fail, 175 pass | Both fail, 174 pass, 1 skipped |

- **Why these two.** M8 removes the mechanism that property 6 needs here, that the element doesn't stay shown after a read. Both mutations act on the top layer and the popover, which engines implement differently.
- **K** is mutation K of #779's third recheck, written for the current `readPlace`. The original [patch](../../search-view-window-1/probes/refused-read-kept.patch.txt) applies to the source at `234d0e9b5`, which had no `try` around `showPopover()`. Here the read keeps its `try` and its `display: block`, and drops only `hidePopover()`. The implementer didn't run K at the head, as the task's prompt says. It reaches the old row through the new `createSurface`, and the reading above holds.
- **From the implementer's record:** M8 in Chromium, as #870's description gives it, the new row failing and 58 others in the window file passing. My runs give the same result. None was read from that record alone.

## Findings

None. The forward pass over the diff, the contract's three properties and the two mutations found nothing that differs from #808 r1 or from `repo:RD-113` property 6.
