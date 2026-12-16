# PR #779, a docked search view that stays whole in the window: feature proof

**Files were read at:** `f8ff7ca4f`, the head of `material-x/search-view-window-1` and of PR #779, in slot d, clean and equal to `origin`. **Change reviewed:** `f8ff7ca4f` against the merge base `d6ff2dd99`. Each mutation was reverted after its run.

**Governing records:** #770 r2, with [`repo:RD-113`](../../decisions/RD-113.md) property 6, its third amendment and its ruling of 2026-12-15. The [plan](../../search-view-window-1/search-view-window-plan.md) and the implementer's [report](../../search-view-window-1/search-view-window-report.md).

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #779 isn't accepted at `f8ff7ca4f`.** `verify` fails on this head, because two visual rows of the docked view changed (proof-1). The view is whole in the window and stays in place in every case that #770 names, in the three engines. But it misses a bar that has room in two cases that the merge base gets right: under a CSS `zoom` (proof-2), and when the page's own listener moves the bar as the window changes (proof-3). proof-4 answers the coordinator's question about WebKit.

## The properties

| Property of `RD-113` 6 or #770 | Established | How |
| --- | --- | --- |
| Whole in the window | Yes, in the three engines | The rows pass, and fail without the bounds (M1) and at the merge base (B). My grid of 792 cases has no fault in any engine: three window sizes down to 360x240, both directions, two scroll positions, up to 7 heights and 5 sides of the bar, with 0 and 30 results |
| Moved no further than the window needs, and over the bar where there is room | Yes, but for proof-2 and proof-3 | The same grid compares the header's place with the bar's place bounded by the window. The existing docked spec rows are unchanged and pass |
| The room limits the height, and the results don't move the view | Yes | M2 fails 3 rows, and M10, a view that moves up to fit its results, fails 1, in each engine |
| In place while the page scrolls, and at `showModal()` on an open view | Yes | M3 and M6 fail in each engine. A real wheel over the results and over the scrim scrolls the page and leaves the view's box as it was |
| Placed again at a resize and when `layout` docks it | Yes for the bar's place at that moment. See proof-3 | M4 and M5 fail in each engine. The documented `layout` snippet docks a view on its bar after a scroll |
| Opening and closing don't scroll the page | Yes | The rows pass, and fail at the merge base in Chromium and WebKit, as #770 says. No case of my grid scrolls the page, also with a focused element far down the page |
| The documentation | Yes | `search.mdx`, _Layouts_, and the view's JSDoc say what #770 asks for |
| The decision's status | Yes | `RD-113`'s third amendment ends with _"**Implemented** by #779"_ |

## Findings

### proof-1: two visual rows of the docked view fail, and `verify` fails with them

**Tier B.** The plan and the report expect no visual row to change.

- **Current behavior.** `verify` run `49516086146` fails on this head. In its `chromium` job, _should match a docked view open on the bar_ differs by 22948 pixels and _should match a docked view in forced colors_ by 7280 ([extract](checks/ci-verify.txt)). I viewed the two actual images: the view is drawn 24px below its bar, and the bar shows above the header.
- **Why it happens.** The screenshot scrolls the page. The row's frame is as tall as the window, inside a body with 24px of padding, so the page is taller than the window. In my probe of the same layout, the page is at 0 before the screenshot, with the bar and the view at 28. After it the page is at 24, the bar at 4 and the view still at 28. With a frame of half the window, nothing moves. So the view does what property 6 requires, and no reader of a page sees this offset on opening.
- **Why it is a problem.** Nothing is accepted until `verify` passes. The two rows are the only images of a docked view. As they are drawn now, they show it off its bar, which is the opposite of what property 6 says of a bar with room.
- **Evidence.** [The probe](probes/review-probe-visual.browser.test.ts.txt) and [its reading](checks/probes.txt), at the end.
- **Required property.** `verify` passes on the unit's head, and each docked visual row shows the header over its bar's top, centred on it. The plan says that the implementer stops and returns a visual row that changes.

### proof-2: under a CSS `zoom`, the docked view is off its bar

**Tier A.** New with this unit.

- **Contract.** Property 6: the docked header _"covers the anchor's top, centred on it"_, and is moved only where it would pass an edge of the window.
- **Current behavior.** With `zoom: 1.5` on `html` or on `body`, the bar is at 150,150 and the header's left top corner at 357,225. At the merge base it is at 132,150, over the bar. So the header is 225px to the right and 75px down, with room for it over the bar. The three engines give the same numbers. With `zoom: 1.5` on the view alone, the header is 150px to the right and 50px down. A `zoom` on the bar alone is right. The view is still whole in the window in each case.
- **Why.** The view reads the place in the window's pixels, and writes it as lengths that the dialog's own zoom multiplies again.
- **Why it is a problem.** The field opens away from the bar that the reader pressed, and the bar shows beside it. The package handles a CSS `zoom` elsewhere: `ripple.ts` divides by `currentCSSZoom` in three places. Neither the decision, the plan's limits nor the documentation excludes one. The plan's unread _page zoom_ is the browser's.
- **Evidence.** [Probe](probes/review-probe.browser.test.ts.txt), test 4, and [its readings](checks/probes.txt) at the head and at the merge base.
- **Required property.** With room in the window, the docked header covers its anchor's top, centred on it, under a CSS `zoom` of the page, of an ancestor or of the view. Or the decision names the limit.

### proof-3: the view keeps the bar's old place when the page's own listener moves the bar

**Tier A.** New with this unit. **For the architect,** because the decision and the plan's limits can be read either way.

- **Contract.** Property 6: the view _"takes its place from the anchor when it opens, when `layout` docks it while it is open, and when the window's size changes while it is open"_. The plan's limit: the view doesn't follow a bar that the page moves _"until the window's size changes"_.
- **Current behavior.** The view reads the place inside the `resize` event, or inside the change of `layout`. A page that moves the bar in a later listener of the same window change leaves the view at the bar's old place, until the next change of the window's size:
  - a `matchMedia` listener, or a `resize` listener added after the view connected, that moves the bar by 200px: the header is 200px off it, in the three engines;
  - a `ResizeObserver`: 200px off in Chromium and WebKit, and right in Firefox;
  - a media query in the page's stylesheet: right in the three engines.
- **The package's own documentation reaches it.** I put the snippets of `navigation-rail.mdx` and `search.mdx` in one page. Both change the page at 600px from a `matchMedia` listener. When the window widens from 500px to 800px under an open view, and the view's listener was added first, the rail shows after the view docked. The header is then 64px off its bar, in the three engines. With the rail's listener added first, it is right.
- **At the merge base** the header is over the bar in each of these cases, in the three engines.
- **Why it is a problem.** One change of the window, such as a rotation or a maximize, leaves the view off its bar while there is room. Which listener the page adds first decides it, and nothing tells the page so.
- **Evidence.** [Probe](probes/review-probe.browser.test.ts.txt), tests 5 and 9, and [their readings](checks/probes.txt) at the head and at the merge base.
- **Required property.** After a change of the window's size, or after `layout` docks the view, the header covers the anchor's place in the page as that change left it. Or the decision says that a bar moved by the page's script in the same change isn't followed, and the documentation says so.

### proof-4: the row for the fresh read passes in WebKit without its mechanism

**Tier C.** This is the coordinator's point to read. `test-architecture.md` makes a mutation that is caught in one engine and not in another a finding, unless the row or the contract says why, and neither does.

- **Current behavior.** When `.anchor` keeps its box between reads (M7), _should cover the anchor's new place when layout docks it again in the task that scrolled the page_ fails in Chromium and Firefox, and passes in WebKit.
- **Why WebKit passes.** WebKit gives a kept box the anchor's new place once anything has invalidated the element's styles. The row removes `layout` and sets it again, and the sheet's docked rules depend on that attribute, so the row itself invalidates them. With M7, after a scroll in the same task:

| What makes the view read, with the box kept | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `layout` off and on, as the row does | old place | old place | new place |
| the same, with the styles computed in between | old place | new place | new place |
| a `resize` event alone | old place | old place | old place |
| a `resize` event after an unrelated style of `.anchor` | old place | old place | new place |
| a `resize` event after an unrelated attribute of the host | old place | old place | new place |
| the view closed and opened again | old place | new place | new place |
| a `resize` event a frame later | new place | new place | new place |

- **What it means.** The mechanism does work in WebKit too: as shipped, each case gives the new place in the three engines. A `resize` event in the task that scrolled the page is the one case that tells the mutation apart in all three.
- **Evidence.** [Probe](probes/review-probe.browser.test.ts.txt), test 1, and [its readings](checks/mutations.txt) under M7.
- **Required property.** A row fails in each engine when the element keeps its box between reads, or the row says why WebKit passes it.

## Mutations

**Repeated in the three engines,** over the 155 rows of the window file and the view's spec file, as the number that fail ([runner](probes/run-mutations.sh.txt), [output](checks/mutations.txt)):

| Mutation of `src/search` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 0 | 0 | 0 |
| B: as at the merge base | 25 | 25 | 27 |
| M1: the insets without bounds | 18 | 18 | 18 |
| M2: the height not limited by the room | 3 | 3 | 3 |
| M3: no read at the opening | 5 | 9 | 5 |
| M4: no read when `layout` docks | 2 | 3 | 2 |
| M5: no read at a resize | 2 | 3 | 2 |
| M6: `showModal()` on an open view reads | 1 | 1 | 1 |
| M7: the element keeps its box between reads | 1 | 1 | **0** |
| M8: as at `28dbbc0e1`, which measures the dialog | 4 | 1 | 1 |
| M9: the bounds apply only after the read | 2 | 0 | 0 |
| M10: the view moves up to fit its results | 1 | 1 | 1 |
| M11: a view without a box is read | 1 | 1 | 1 |
| M12: the listener stays after a removal | 1 | 1 | 1 |
| M13: the division inside `min()` | 0 | 2 | 0 |

- **M9 isn't a finding.** Firefox doesn't scroll the page to the field even at the merge base, as #770 says. In WebKit the merge base fails both scroll rows, and either the bounds or the read is enough there.
- **M13 isn't a finding.** The stylesheet's comment says that only Firefox rounds the division down, and the spec rows catch it there.
- **M8** fails one row in Firefox and WebKit, the one for a removed view. It fails because that source has no `.anchor`, as the report says.

**Read from the implementer's record alone:** none. Their _the place never read_ is split here into M3, M4 and M5. M9, M10 and M13 are mine.

## Scope

- **Read:** the whole diff, `RD-113`, the plan, the report, and the probes and readings that they cite.
- **Ran, in slot d:** the affected files unmutated in Chromium, 9 files and 840 rows, which pass. They are `tests/search` without the visual rows, `core/hidden`, `private-properties`, `axe` and `traits-baseline`. Then the mutations and my probes in the three engines.
- **CI:** `verify` run `49516086146` on `f8ff7ca4f`. Its `firefox` and `webkit` jobs succeed, and the affected files pass in both, but for `axe`, whose rows run in Chromium alone. Its `chromium` job fails the two rows of proof-1 and nothing else.
- **Baselines:** no proposal exists at this head, and the pull request has no `record-baselines` label, so no image was inspected through the `baselines` pass. If proof-1's remediation changes a baseline, that inspection is owed.
- **Not covered:**
  - Safari, the browser's page zoom and pinch zoom;
  - classic scrollbars in Chromium and Firefox. In WebKit, scrollbars that take room leave the view whole inside them;
  - the size rows, which I didn't repeat;
  - WebKit's move of the page with the bar in a scrolled pane, which the plan states as a limit.
- **`main` has moved.** The branch conflicts with `origin/main` at `de572801c` in `src/search/search-view.ts`, because #755 removed `useEvents` from core. The merge owes a recheck of the view's listeners and of this unit's rows.

## Next

proof-2 and proof-3 go to the architect, who decides whether each is a property or a stated limit. proof-1 and proof-4 go to the implementer, with the merge of `main`. A recheck then covers what changed, and the inspection of any proposed baseline.
