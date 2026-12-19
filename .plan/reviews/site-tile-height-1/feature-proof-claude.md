# #864, the component tiles' boxes and the Text fields playground's field (#816, #824): feature proof

**Files read at `174ec594e`**, the head of `repo/site-tile-height-1` and of #864, in slot h. Written by the reviewer on 2026-12-19, on the coordinator's task. **Change reviewed:** `10b79f598..174ec594e`, the merge of `main` and one commit: two style files, two row files and one support file, with the unit's records in [`.plan/site-tile-height-1/`](../../site-tile-height-1/implementation-notes.md).

**Governing records:** #816 revision 1 and #824 revision 3. Neither body names a decision.

**Verdict: the unit is accepted at `174ec594e`.** Each required property of the two findings holds in Chromium, Firefox and WebKit, and its rows fail without its mechanism in the three engines. `verify` passed on the head. Home's PL-3 and SR2 rows fail sometimes under load, on this head and equally on `main`'s styles, and never in an image of a tile: that failure is #863's and not this unit's ([below](#homes-pl-3-and-sr2-for-863)). One record note is stale (`reviewer-1`, tier C), and it doesn't block the merge.

## #816: the tiles

| Property | State | Evidence |
| --- | --- | --- |
| 1. Each tile's card has its cell's box, at every width, also beside a name on two lines | holds | CP6's new rows at 360px, 599px, 840px and 1280px, and HM8's at 320px, 599px, 840px and 1280px, compare each native link with its list item. With `main`'s grid (M-A) all eight fail in the three engines. With `display: grid` and `align-content: start` alone (M-B), CP6 fails at 599px, 840px and 1280px, in the three engines, and names the cards that share a row with a name on two lines (_Icon buttons_ at 599px, _FAB menu_ and _Icon buttons_ at 840px). HM8 passes, because no name on Home wraps, so each card there has its cell's box |
| 2. Adjacent rows' cards are as far apart as adjacent columns', 12px | holds | The same rows read both distances. M-A fails them in the three engines |
| 3. The padding and the places of the preview, the name and the status stay as they are | holds | [My probe](probes/card-contents-3e.ts.txt) reads each child of each tile against its card, on `/components/` at 360px, 840px and 1280px and on Home at 320px and 1280px, on the head's build and with `main`'s styles. They are identical in each engine ([readings](checks/card-contents-3-engines.txt)). The names on two lines push the status down, as they did before. The implementer's [reading](../../site-tile-height-1/checks/card-contents.txt) is the same in Chromium |

CP6 at 1280px also requires a name on two lines and a row of several columns, as the witness asks. The implementer's [probe](../../site-tile-height-1/probes/tile-height.ts.txt) explains the 8px and 24px of _What happens_: the grid's two empty rows add two gaps of 4px, and `align-content: start` keeps the link's row at its content's height. The change drops both, and `mx-link-card`'s own `display: flow-root` (`packages/material-x/src/card/styles/interactive/main.styles.css`, line 10) remains. `.tile` is used only by `ComponentTile.astro`, on the two pages.

## #824: the playground's text field

| Property 1, by its parts | State | Evidence |
| --- | --- | --- |
| At least 200px wide and no wider than its area, from a window of 360px up | holds | The row beside CC16 reads 240px in an area of 248px at 360px and of 800px at 1280px. Without the rule (M-A), it fails at both widths in the three engines |
| The same width empty, typed, and with _Outlined_ on and off | holds | Read in six states at each width. With the width given to the filled field alone (M-C), the row fails at both widths in the three engines: the outlined, typed field is 177.6px wide |
| The label's start and end, in the inline axis, between the field's start and end | holds | Read in each state after the label's transitions end. No mutation separates this part: once the field is 240px wide, the label _Email_ (about 42px) fits in each state. |
| The width comes from the site's styles, and neither the markup nor the shown code has one | holds | The markup row passes. With the width moved into the entry's markup (M-D), it fails, while the width rows pass |

**The label in the block axis.** The row reads only the inline axis, as Amendment 3 rules. The implementer's notes still leave that question open (`reviewer-1`).

**`max-inline-size: 100%` (M-3)** survives in the three engines. That is equivalent within the finding's range: the area is 248px at 360px, so a 240px field never reaches it from 360px up. The declaration is shared with the slider's rule.

## Mutations

All are the review's own runs ([transcript](checks/mutations.txt)). Each is a build of the mutated sources, then the rows, one engine at a time. The sources were restored after each, and `git status` was clean.

- **Repeated in the three engines:** M-A, M-B and M-3, M-C. Each mechanism is layout (grid sizing, stretch, rounding of the distances), or the floating label's transition, which the row waits for. Each mutation is caught, or survives, the same way in the three engines.
- **Chromium only:** M-D, which the markup row reads from the built HTML, so no engine is involved.
- **Read from the implementer's record:** [its witness](../../site-tile-height-1/implementation-notes.md) in Chromium, with both styles of `main`. That is M-A, which I repeated in the three engines.

## Home's PL-3 and SR2, for #863

The architect asked whether PL-3's failure of _"/ at 412px, held"_ on this head comes from this unit. #864 drops the tiles' own grid, which PL-3 reads before and after the upgrade. I ran Home's six rows of PL-3 and four rows of SR2 30 times in a row on each build, alone and beside the whole rows project, in Chromium ([readings](checks/home-upgrade-repeats.txt); [the runs](probes/repeat.sh.txt) and [the load](probes/load.sh.txt)). The build with `main`'s two styles has `main`'s site sources at `10b79f598`, and these rows and `support/snapshot.ts` are the same on both.

| Build             | Alone        | Under load                      |
| ----------------- | ------------ | ------------------------------- |
| Head, `174ec594e` | 30 runs pass | 5 runs of 30 fail, one row each |
| `main`'s styles   | 30 runs pass | 5 runs of 30 fail, six rows     |

- **Every failure is in the `images` reading.** `animations` and `boxes` stay empty. The elements are the same on both builds: `mx-connected-button-group #0`, sometimes with `mx-switch #0`, and `mx-top-app-bar #0` with `mx-link-button #2 a #0`. No failure names a tile, an `mx-link-card` or anything inside one.
- **The rows that failed:** PL-3 of `/` at 800px and 1280px, off and held, and SR2 of `/` at 1280px, off and held. None failed at 412px in these runs, so the implementer's row didn't fail again. Its class of failure did, on both builds.
- **The load:** besides my rows project, other sessions ran suites in slots c and e during all four phases. Load averages were 2 to 6 while the rows ran alone, and 12 to 33 under load, on 12 cores.

So the failure isn't this unit's: it happens as often on `main`'s styles, and on elements outside the tiles. It is #863's evidence that the failure reproduces under load in Chromium, with its reading and its elements. These readings are input for #863, and no part of #863 is closed here.

## `verify` on the head

Run [50483944524](https://github.com/ausginer/material-x/actions/runs/50483944524) passed on `174ec594e` ([readings](checks/ci-verify.txt)). `tests/rows/components.node.test.ts` (117 tests), `tests/rows/home.node.test.ts` (64) and `tests/rows/snapshot.node.test.ts` (63) pass in its `chromium`, `firefox` and `webkit` jobs, with nothing skipped.

## Findings

### reviewer-1

**Tier C. The implementation notes are written against #824 revision 2, and leave open the case that Amendment 3 settled.**

- **Current behavior.** [`implementation-notes.md`](../../site-tile-height-1/implementation-notes.md) says it is for _"#816 r1 and #824 r2"_. Its last section says that the architect rules whether property 1 means the inline axis. Amendment 3, revision 3, ruled that it does, and the row reads exactly that.
- **Why it is a problem.** A reader of the record finds an open question that is settled, and the record names a revision that isn't the contract. No behavior or row depends on it.
- **Evidence.** The notes at `174ec594e`; `node .scripts/finding.ts 824 r3`, Amendment 3.
- **Required property.** The unit's record names #824 revision 3, and says that the architect ruled on the label's axis.

No other finding. I found no defect in the source, the rows or `readTileLayout`.

## Scope

- **From CI:** `verify` run 50483944524 on the reviewed head. The affected files pass in its `firefox` and `webkit` jobs, and in `chromium`.
- **Ran in slot h:** the affected files, unmutated, in Chromium, on a fresh build of the rows project: 244 of 244 ([transcript](checks/chromium-unmutated.txt)). Other sessions were running suites on the machine at the same time. Also ran: the mutations above, the property 3 probe in the three engines, and the 120 runs of Home's PL-3 and SR2. Runs after the first used [a scratch configuration](probes/nobuild.config.ts.txt), the rows project without its global build, on the site built in place. Each build is kept in the scratchpad. The slot's `packages/site/dist` is the head's build again.
- **Affected files:** `tests/rows/components.node.test.ts` and `tests/rows/home.node.test.ts`, which the unit changes, and `tests/rows/snapshot.node.test.ts`, whose PL rows read the two pages that load `tile.styles.css`.
- **Baselines:** none is proposed and none is owed. The site has no visual rows, because its projects run only `tests/rows/**/*.node.test.ts`. `mx-link-card`'s visual row in material-x doesn't load the site's styles. The `baselines` pass wasn't launched.
- **`main` has moved** to `0372eddc7` since the branch merged `10b79f598`. That adds `title-small` and `label-medium` to the theme, and spec page styles. The tiles use title-medium and body-small, and the playground uses neither new style. I didn't read a merge with it.
- **Not covered:** widths under 360px for #824, which the finding doesn't cover; real Safari; a screen reader. Neither change alters the accessibility tree: no markup changes, only layout styles.
