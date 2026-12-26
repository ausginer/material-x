# PR #1102, the search view opens and closes with motion: recheck

**Files were read at:** `bcb6f57c6`, the head of `material-x/search-view-motion-1` and of PR #1102, whose code is `87a94badb`'s. **Change reviewed:** from `74a9e7ac1`, which the [feature proof](feature-proof-claude.md) read. Runs and mutations were made in a worktree of its own at the head, and each mutation was reverted.

**Governing records:** #1083 r3, [`repo:RD-246`](../../decisions/RD-246.md) with its second amendment, and the plan's [rulings on the feature proof](../../search-view-motion-1/search-view-motion-plan.md#the-rulings-on-the-feature-proof), at `d25cd7d60`.

**Verdict: the five findings are closed, and this recheck has no new one.** For acceptance, one thing is left: `verify` on the head. Its `webkit` job passes, and `chromium` and `firefox` were pending when this was written.

## The findings

| Finding | State | How |
| --- | --- | --- |
| proof-1, the docked image | Repaired | With subpixel text, as on the runner, the committed image passes in two runs. With a clip at rest put back, the same 116 pixels differ. The runner's own reading is `verify`'s |
| proof-2, the focus ring in Firefox | Repaired | The new row compares the ring with that of a scrolling element of the page. It passes, and fails with a clip at rest |
| proof-3, the multiplier's sheets | Repaired | The style query is gone. `reduced-motion.node.test.ts` passes unchanged, and `repo:RD-153` stays as it is |
| proof-4, the place rows in Firefox | Repaired | 60 of 60 pass in five runs in Firefox. The rows now end the motion before they read |
| proof-5, a view that opened hidden | Closed by the narrower property 1 | The three engines do what it now says: the header starts 12px inside the view |

**The place rows still show a wrong place.** Ending the motion could have hidden one, so I broke the place in three ways. In each of the three engines, a place 1px too low fails 25 rows, a place that isn't read again in the next frames fails 4, and no read at the opening fails 5.

## What the repair changes

- **Property 10, nothing at rest:** after the motion the results have no clip, their opacity is 1, the header has its own margins and no animation is listed, in both layouts and the three engines.
- **Property 9, a close during the opening:** in Chromium the header goes to its full width at once and is then taken back, and the results vanish. The view's box stays, the scrim turns back from where it was, and the focus is back. That is the limit as amended.
- **Property 7:** the closing's animations have no fill, so with no time they leave everything in place. The row fails with an exit that keeps its end.
- **The rest of the first proof's probe** reads as before in the three engines: opening again during the closing, Escape, results added or removed during the motion, Tab during the closing, the widths, and a removed view.

## Mutations, in the three engines

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| A clip at rest | the docked image alone | the ring | not caught |
| The results' unfolding without its last keyframe | caught | caught | caught |
| The closing without the header's animation | caught | not caught | not caught |
| The closing without the results' animation | caught | not caught | not caught |
| The results' closing without its first keyframe | caught | not caught | not caught |
| An exit that keeps its end | caught | not caught | not caught |
| The forced-colors edge without its exit | caught | not caught | not caught |
| No box written at the closing | caught | not caught | not caught |
| The three of the view's place | caught | caught | caught |

- **The contract explains each gap.** Only Chromium draws a closing view. Only Firefox focuses such a results area, so the ring has its row there, and the image has its row in Chromium.
- **The two new rows of half-cut results are needed:** each is the only row that catches its missing keyframe.
- **From the implementer's Chromium record:** the other mutations of the report's table. My first proof repeated most of them on code that this repair doesn't change.

## Runs

- **Chromium:** `tests/search/` and the reduced-motion files, the node file included, 483 passed. The dialog, axe, first-paint, core, forced-colors, support and private-properties files, and others beside them, 1818 passed.
- **Firefox and WebKit, locally:** `tests/search/` and the reduced-motion sweep, 415 and 412 passed.
- **The site,** against the package built at the head: `search.node.test.ts` and `chrome.node.test.ts`, 90 passed.
- **CI:** [`verify` 51814680789](https://github.com/ausginer/material-x/actions/runs/51814680789) on the head.

## Scope and limits

- **What `verify` still has to show:** `chromium`, with the six search images and `reduced-motion.node.test.ts`, and `firefox`, with `search-view-window.browser.test.ts`. The bar's three images can't be read in this container, where they fail on `main`'s source too.
- **No baselines proposal is recorded,** and none is owed if the images pass.
- **Not read:** a released Safari, a slow device, and forced colors in WebKit.
- **Not repeated:** the scrim by a transition in WebKit. The first proof's reading stands: the fault is real, but its row's run didn't end there.

The [readings](checks/recheck.txt) are by the probes in `probes/`.
