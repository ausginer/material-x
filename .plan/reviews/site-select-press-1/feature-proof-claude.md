# PR #832, the select's option on the Menus page: feature proof

**Files were read at:** `b726f038c`, the head of `repo/site-select-press-1` and of PR #832, in slot h. **Diff reviewed:** `f5e56f7be...b726f038c`, all of it.

**Governing record:** finding [#826](https://github.com/ausginer/material-x/issues/826) r0, its one required property and its witness.

**Verdict: accepted at `b726f038c`.** The property holds in CC14's and CG4's rows, both rows still fail on a wrong page, and the pull request's description is true. **No findings:** no Tier A, B or C defect.

## Scope

- **Read:** the diff, the finding, the two rows and their helpers, the unit's probes and transcripts, the pull request's title and description, and the pointer actions of `playwright-core` 1.65.0.
- **Run locally:** `components.node.test.ts` unmutated in Chromium, and two probes of my own in the three engines, [the presses](probes/press-review.ts.txt) and [the wrong pages](probes/wrong-pages.ts.txt).
- **Read from CI:** `verify` run [50043589691](https://github.com/ausginer/material-x/actions/runs/50043589691) on the reviewed head.
- **Not isolated:** other sessions used the machine during the local runs.
- **Not run again:** the unit's own probe, `probes/rows.ts.txt`. Its transcript's numbers are consistent with each other.
- **Not applicable:** baselines. The unit changes no source and no visual row, and has no proposal.

## Property 1: no scroll, and the press lands on the option

**Holds.** My probe makes the two presses as each row makes them. It records the page's position from the `pointerdown` on the select, and the element that the next click reaches. In Chromium with the CPU throttled 4 times, under the load of eight probes side by side ([transcript](checks/press.txt)):

| Option's press | Row | Runs | Landed, page in place | Landed, page scrolled | Hung, menu closed |
| --- | --- | --- | --- | --- | --- |
| At the head | CC14 | 120 | 120 | 0 | 0 |
| At the head | CG4 | 120 | 120 | 0 | 0 |
| At the base | CC14 | 120 | 6 | 93 | 21 |
| At the base | CG4 | 120 | 5 | 81 | 34 |

- Each run at the head clicked `mx-option` `pear`, and only it, and set the select's value to `pear`. At the base, 2 of CG4's 81 first clicked a `div`.
- **An earlier Chromium reading doesn't count.** With one probe at a time, none of the 80 runs at the base hung. The finding says that such a reading shows nothing and is made again, and the table is that second reading.
- **Firefox and WebKit,** 15 runs of each case without throttling: at the head, all 60 landed with the page in place. At the base, Firefox never scrolled, and WebKit scrolled in all 30 and still landed. The finding says this of both engines, so the mutation's survival there isn't a finding.

## The rows still fail when the page is wrong

`scroll: 'none'` removes only Playwright's scroll. The option must still be visible, enabled, stable, inside the window and the element under the pointer. I made the page wrong with an init script and left the rows' steps and assertions as they are. CG4's row read the Menus page alone. The results are the same in Chromium, Firefox and WebKit ([transcript](checks/wrong-pages.txt)):

| The page | CC14's row | CG4's row |
| --- | --- | --- |
| Right, the control | passes | passes |
| Something covers the open menu | fails, the press times out | fails, the press times out |
| The open menu is outside the window | fails, the press times out | fails, the press times out |
| A press on the option chooses nothing | fails, `apple` in place of `pear` | passes |
| The choice draws an icon that the font request doesn't name | passes | fails, names the icon |

The two passes on a wrong page aren't a loss: CG4's row has never read the choice, nor CC14's the icons, and the unit changes no assertion.

## Mutations

- **Repeated in the three engines:** the one that removes the mechanism, `scroll: 'none'`, and the four wrong pages above.
- **Read only from the implementer's record:** none.

## The affected file

`components.node.test.ts` passes with 109 tests in my Chromium run, and in the `chromium`, `firefox` and `webkit` jobs of the named run. `verify` passed on the head, its `static` job included.

## The pull request

- The title and the description match the diff and the unit's transcript: 120 of 120 runs with the change, and 5 hangs and 52 scrolls in 120 without it. The description has `Closes #826`.
- One file outside `.plan/` changes. `pressOn` takes Playwright's click options, and only the option's press passes any, so the other entries press as before.
- The new comment is true of Playwright and of the page.
