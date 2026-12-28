# PR #1181, the carousel: second recheck, with items that a page's own element passes on and the last image of #1182

**Files were read at:** `bb0fe1bcf`, the head of `material-x/carousel-1` and of PR #1181. The proposal #1182 was read at `8c3f86b4d`, recorded at `2bbe8536d`. Runs, mutations and probes were made in a copy of slot q, on 2026-12-28.

**Governing records:** [`repo:RD-222`](../../decisions/RD-222.md), [`repo:RD-267`](../../decisions/RD-267.md), [`repo:RD-126`](../../decisions/RD-126.md) property 2, [`repo:RD-123`](../../decisions/RD-123.md) and the [plan](../../carousel-1/carousel-plan.md). The [report](../../carousel-1/implementation-report.md) was read as a claim.

**Verdict: what this recheck was asked to confirm holds at `bb0fe1bcf`. I don't accept the head for merging yet,** because of one new finding that the architect has to answer.

- **recheck-3, tier A, for the architect.** In forced colors the label of a medium item is a little transparent, and the image `carousel-forced-colors` shows it. If he accepts it as a limit, `bb0fe1bcf` is the accepted head, and all of #1182 can merge. If it is repaired, that image is recorded again.
- **The other 12 images of #1182 are right.** The four that differ locally do so by this machine's rendering, and not by a fault of the proposal.
- **recheck-4, tier B.** One row can run into its time limit in WebKit, in the merge queue. It doesn't concern the component.
- **recheck-5, tier C.** Two parts of `07c5a8d42` have no row.

## What was asked

| Subject | State | How |
| --- | --- | --- |
| recheck-1, a disabled label in forced colors | **Closed** | Row C39 passes in Chromium and Firefox, and fails with each of its three mutations in both. The label is `GrayText` in the image. The case that stays is `repo:RD-267`'s |
| recheck-2, a second key soon after the first | **Closed** | Row C38 passes in the three engines, and failed with its mutation in 3 of 3 Firefox runs. C10's two rows now press their key at rest |
| The merge of the six categories, `f6e66a368` | **Nothing changed in the carousel** | It changes no file of the carousel's source or rows. Its one conflict, in row RM5 of the site, is resolved as the report says |
| The merge of `main` at `a3782fd28`, `e8518886e` | **Nothing changed that it doesn't say** | It has no conflict and no edit of its own. It brings #1175's changes of `useChildren` and `useRovingTabindex`, which the carousel uses |
| Items that a wrapper passes on | **Holds** | [Below](#items-that-a-pages-own-element-passes-on) |
| Tabs, toolbars, chips and the connected group | **As before** | `getForwardedSlots` is the walk that `followForwardedSlots` had, in material-x's `core/`. Their rows pass in the three engines, and fail when a hidden slot isn't observed |

## Items that a page's own element passes on

- **A wrapped carousel is the same as a direct one** in 210 random states for each engine ([readings](checks/recheck-2-wrapped.txt), [probe](probes/recheck-2-random.browser.test.ts.txt)). They cover the five layouts, both directions, open and closed roots, one and two wrappers, and changes during a scroll. The places, the cells, the one tab stop and the keys agree in all of them, except one in WebKit.
- **That one is WebKit's own fault.** When an item is added or removed while the scroller isn't at its start, WebKit ignores the next instant `scrollTo({ left: 0, top: 0 })`. A plain `<div>` around a wrapper's `<slot>` does the same. `scrollLeft = 0`, a smooth scroll and a call without `top` work. The carousel's scroll to a focused item has no `top`, so it isn't affected. A page's own button can be.
- **A hidden slot takes its items out,** also while one of them is held or has focus, when the slot is hidden from the start, and when it is shown while the page doesn't draw the carousel. With every item hidden, the carousel is a tab stop itself ([probe](probes/recheck-2-cases.browser.test.ts.txt)).
- **The stated limit is right, and is in the implementation report alone.** A slot that only a style hides keeps its items' places, exactly as a direct item does that a style hides. The report adds that the tab stop leaves such items out. That holds from the next choice of the tab stop on. Until then no visible item is the tab stop, and in WebKit `Tab` skips the carousel. A direct item does the same, by [`repo:RD-111`](../../decisions/RD-111.md)'s remark.

## Findings

### In forced colors, the label of a medium item isn't opaque

**recheck-3, tier A,** for the architect. The `baselines` pass found it in the image, and I confirmed it on the real component. It was there at the feature proof, and both earlier reviews missed it.

- **Current behavior** ([readings](checks/recheck-2-forced-colors.txt), [probe](probes/recheck-2-forced.spec.browser.test.ts.txt)), the same in Chromium and Firefox, for enabled and disabled items:

  | `multi-browse` | Medium item | Opacity of its label | Without forced colors |
  | --- | --: | --: | --: |
  | 412px wide, as in the image | 122px | 0.97 | 1 |
  | 320px wide | 90.8px | 0.96 | 1 |
  | `largemaxwidth="120"` | 84px | 0.93 | 1 |
  | `largemaxwidth="90"` | 67px | 0.82 | 1 |
  | `largemaxwidth="70"` | 60px | 0.5 | 1 |

- **Contract:** `repo:RD-123` property 2: _"A part drawn in a system color is drawn opaque: no `color-mix()`, no alpha and no `opacity` below 1."_ And `repo:RD-222` property 8, by the plan's row C23: _"The label is opaque at the medium width"_.
- **Why it is a problem:** a user of a contrast theme gets text with less contrast than the theme has. At the default widths nobody will see it. With a small `largemaxwidth` it is plain.
- **Cause:** in forced colors the item's box has a border of 1px. The label fades by `100cqi`, the width inside that border, which is then 2px less than the medium width.
- **The same border moves the item's text** 1px inward. `RD-123` property 3 says that _"an element's box and its content's position are the same with and without the preference"_. Its list doesn't name the carousel. The button, the card and the FAB draw this edge as an outline, which moves nothing.
- **No row reads it:** C23 doesn't run in forced colors.
- **Required property:** in forced colors the label at the medium width is opaque, at every width of the carousel and of `largemaxwidth`, or a decision names this as a limit.

### In WebKit, the row on moved children takes most of its 60 seconds

**recheck-4, tier B.** It can stop the merge queue, which runs this row in WebKit for the first time.

- **Current behavior:** the row _should have the values of the parent it is assigned to in the carousel and its items_, in `parent-child-sequences.browser.test.ts`, has a limit of 60 seconds. It **timed out in my run of all the affected files**, at a load of about 29. Alone, at a load of about 17, it passed in 48.2 and 52.4 seconds. No value was wrong.
- **`07c5a8d42` isn't the main cause:** with the carousel's source from before it, the row takes 44.7 and 46.5 seconds. Chromium and Firefox take 17 to 19.
- **On GitHub's runner** the row of the tabs and their panels took 19.4 and 37.9 seconds in the last two full runs of the queue that I read. Here the carousel's row takes 1.3 to 1.7 times as long as that one. So I expect 25 to 64 seconds there. This is an estimate: no run of the queue has had the row.
- **Required property:** the row can't fail by the runner's speed. A full run of `verify`, started by hand on the head, would show its time before the queue does.

### Two parts of the wrapped carousel have no row

**recheck-5, tier C.** The source is right in both, in the three engines. A change that breaks one of them passes every row of `forwarded-children` ([mutations](checks/recheck-2-mutations.txt), R2 and R3, [probe](probes/recheck-2-rows.browser.test.ts.txt)).

- **Two wrappers, where the inner one hides its slot.** Without `flatten` in `getShown`, the hidden item keeps its place, and the first visible one starts at 210px in place of 16.
- **A held item beside a hidden slot.** When the pressed neighbors are counted with the hidden items, the held item gets wider and the visible one beside it doesn't give way.
- **Required property:** a row fails for each.

## The images of #1182

- **`carousel-forced-colors`:** the pass inspected it against `m3-spec/pages/components/carousel.md`, which says nothing on forced colors, so its verdict rests on the plan and the decisions. It confirms the disabled label's new color, with no other change, and **holds the image for recheck-3**. I viewed it, and agree.
- **The other 12 are unchanged** since the pass approved them in the first recheck.
- **All 13 are what `bb0fe1bcf` draws on GitHub's runner.** `verify`'s run on that head drew the same files, byte for byte, and so did its run on `2bbe8536d`, on another processor ([readings](checks/recheck-2-images.txt)). So no source change after the recording needs a new one.
- **The four that differ here:** 369 to 785 pixels, in the labels' text alone, and the same in each run. The runner draws opaque text with subpixel antialiasing, and this machine in shades of gray. The approved images of chips, tabs and buttons on `main` differ here in the same way. The labels of the arranged layouts are gray on the runner too, so those nine files are the same.

## Runs

**The affected files, unmutated,** one engine at a time: `tests/carousel/`, `tabs/`, `toolbar/`, `chip/` and `forced-colors/` without the visual rows, and `forwarded-children`, `roving-children`, `parent-child`, `parent-child-sequences` and `private-properties`.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1522 |      0 |       0 |
| Firefox  |   1480 |      0 |      42 |
| WebKit   |   1236 |      1 |     285 |

- **WebKit's failure is recheck-4,** and the row passed twice alone.
- **`verify`, run 52253763107, on `bb0fe1bcf`:** the 13 visual rows of the carousel fail, each without a reference, and nothing else. Every other job passes. It has Chromium alone. The site's rows were read from it.

**The mutations repeated in the three engines** ([table](checks/recheck-2-mutations.txt)): C32, C35, C38, W1 to W4, and seven of my own on `07c5a8d42`. C39's ran in Chromium and Firefox, and C20's in Chromium, which alone counts style updates. Each of the script's fails a row in at least one engine. C38's zeros in Chromium and WebKit are the plan's. Of mine, R1 and R4 to R6 fail, R2 and R3 are recheck-5, and R7 changes nothing that shows.

**Read from the records:** C36's, which the first recheck ran in the three engines under its old name. The other mutations stand as the two earlier reviews read them.

## Not read

- A finger, a real device, Safari and a screen reader.
- Forced colors in WebKit, which Playwright doesn't emulate, and in a real contrast theme of Windows.
- The site's rows in Firefox and WebKit.
- `tests/button-group/`. The connected group was read by its rows in `forwarded-children` and `roving-children`.
- The time of recheck-4's row on GitHub's runner.
