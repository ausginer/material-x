# PR #779, a docked search view that stays whole in the window: recheck

**Files were read at:** `c12cc75a8`, the head of `material-x/search-view-window-1` and of PR #779, in slot d, clean and equal to `origin`. **Change reviewed:** from `f8ff7ca4f`, which the [feature proof](feature-proof-claude.md) read, to `c12cc75a8`, the merge of `origin/main` at `325b52aae` included. Each mutation was reverted after its run.

**Governing records:** #770 r4, with [`repo:RD-113`](../../decisions/RD-113.md) property 6 and its fourth amendment, at `2f4c6059b`. The plan's [_The feature proof's findings_](../../search-view-window-1/search-view-window-plan.md#the-feature-proofs-findings), and the [report](../../search-view-window-1/search-view-window-report.md). [`repo:RD-176`](../../decisions/RD-176.md) for the merge.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #779 isn't accepted at `c12cc75a8`.** proof-1 to proof-4 are repaired as ruled, the merge is right, and `verify` passes. But I found a regression that my feature proof missed: when the page animates the view open with a transform, or gives it a `filter`, the view is hundreds of pixels off its bar, in the three engines (proof-5). `main` places it right. proof-6 and proof-7 are small.

## The feature proof's findings

| Finding | State | How |
| --- | --- | --- |
| proof-1, the two docked visual rows | Repaired | Both rows pass in CI, and no image changed since #542. See [_The docked images_](#the-docked-images) |
| proof-2, a CSS `zoom` | Repaired | Its four rows pass, and fail at `39a29e7ae`. My grid has no fault in 1740 cases in each engine: six zooms on the root, the body, an ancestor of both, the view, or the root and the view, in both directions, at 15 places of the bar, with 0 and 60 results. It compares the place, the height and the page's scroll. The furthest is off by 0.017px |
| proof-3, a bar that the page moves in the same change | Repaired | Its four rows pass, and fail at `39a29e7ae`. The header is on its bar by the second frame in 28 cases in each engine: an opening, a second opening, a docking and a `resize`, each with the bar moved in seven ways. The documented snippets of the rail and the view are right in either order |
| proof-4, the row for the fresh read | Repaired | The row reads before any frame, and its comment says why WebKit passes with a kept box. M7 fails it in Chromium and Firefox, and passes in WebKit, as the comment and #770 say |

The feature proof's own probe gives no fault at this head in the three engines, its grid of 792 cases included.

## The merge

- **The source.** Against `325b52aae`, the branch changes six files outside the records: four of `src/search` and two of `tests/search`. The one conflict was in the imports of `search-view.ts`.
- **`RD-176` property 2.** The `keydown` and `close` listeners are `main`'s, added once at construction. The `resize` listener is on the window, so the property doesn't cover it, and it follows the connection.
- **Behaviour.** After three removals and insertions, one closing fires one `close`, ArrowDown in the field focuses the first result, and one `resize` gives two reads. A closed or a removed view reads nothing. A view that was removed while open and is inserted again opens on its bar.
- **`main` has moved,** to `afc31904d`. `verify` ran the head merged into `98a52abcc`. The one later commit, #777, merges without a conflict and changes nothing in `search`.

## The docked images

The committed images are evidence that a docked view on its bar looks as before. I ran the rows against them in Chromium, with subpixel text as on GitHub's runner ([readings](checks/recheck-visual.txt)):

| Source and fixture | `search-view-docked.png` | `search-view-docked-forced-colors.png` |
| --- | --- | --- |
| the head | passes | passes |
| `main`'s `src/search`, with the branch's fixture | passes | passes |
| the head, with `main`'s fixture | 22948 pixels | 7289 pixels |
| the head, with the view 1px too low | 3368 pixels | 4909 pixels |

So the new fixture draws the same image from both sources, and still shows a view that is 1px off. I viewed both images: the header is on the bar, and the results are below it.

## Findings

### proof-5: a transform or a filter on the view's dialog puts the view far off its bar

**Tier A.** New with this unit, and already so at `f8ff7ca4f`. My feature proof didn't read it. **For the architect,** because property 6 doesn't name the page's styles on the part.

- **Contract.** Property 6: the docked header _"covers the anchor's top, centred on it"_, and is moved only where it would pass an edge of the window.
- **Current behavior.** The bar's centre and top are at 600,100 in a 1280x720 window, so there is room. The page styles the view through `::part(impl)`, and the table has the header's centre and top after opening:

| The page's style | `main`, three engines | Head, Chromium and Firefox | Head, WebKit |
| --- | --- | --- | --- |
| none, or an opening animation of `opacity` | 600,100 | 600,100 | 600,100 |
| an opening animation from `translateY(-40px)` | 600,100 | 212,0 | 1068,287 |
| the same as a transition with `@starting-style` | 600,100 | 212,0 | 1068,291 |
| an opening animation from `scale(0.8)` | 600,100 | 337,292 | 1068,480 |
| `filter: drop-shadow()`, `backdrop-filter`, `will-change: transform` or `contain: layout` | 600,100 | 212,100 | 1068,400 |

- **How long it lasts.** After the animation the view stays at the wrong place, until the window's size changes. With the four styles of the last line, a `resize` doesn't repair it.
- **Why.** Such a style makes the dialog the containing block of `.anchor`, which is fixed inside it. The element then no longer lies on the bar in the window. Its box also has the dialog's transform, and the scale is taken for a CSS `zoom`. Each read starts from the place that the last one gave, so the later reads move the view further: at `39a29e7ae`, with one read, the translated view is at 388,60 in Chromium.
- **Why it is a problem.** The view has no motion of its own, and `impl` is its public part, which the documentation tells the page to style. An opening animation with a transform is a common style for a dialog. The field then opens away from the bar that the reader pressed, with no error and no hint. The plan ruled proof-2 and proof-3 as properties because the view got them right before this unit, and so it did here. `RD-113` property 10 also leaves the view's own opening motion for later, and a motion that transforms the dialog would meet the same fault.
- **Evidence.** [Probe](probes/recheck-probe.browser.test.ts.txt), test E, and [its readings](checks/recheck-probes.txt) at the head, at `main` and at `39a29e7ae`. One other style in it isn't a finding: a border of 1px moves the header by 1px at `main` too.
- **Required property.** With room in the window, the docked header covers its anchor's top, centred on it, when the page gives the part `impl` a transform, a filter or containment, and after an animation of them ends. Or the decision names the limit, and the documentation says so.

### proof-6: no row shows that an opening reads the bar's place at once

**Tier C.** For the architect, who owns #770's witnesses, and then the implementer.

- **Contract.** Property 6: _"After an opening or a docking, the view is also at the anchor's present place as soon as `showModal()` returns or the attribute is set."_
- **Current behavior.** The source does it. But when an opening reads only in the next two frames (R8), every row passes in the three engines. The mutation isn't equivalent: a view that is opened again after the page scrolled is then at 400 as `showModal()` returns, with its bar at 150, in each engine. #770's witness _At once_ is for a docking alone. The report's row _no read at once at an opening or a docking_ removes both reads, and the one failure that it counts is the docking's.
- **Evidence.** [Readings](checks/recheck-mutations.txt), R8 and its last lines.
- **Required property.** A row fails when an opening doesn't read at once.

### proof-7: the stylesheet names the wrong engine for the division outside `min()`

**Tier C.** For the implementer. The plan's _Design_ 6 gives the same reason.

- **Current behavior.** The comment on `max-block-size` says that the division is outside `min()` _"because Firefox rounds two thirds of the window down inside it"_. That was true of `dvh`, which proof-2's repair replaced with a percentage. With the percentage inside `min()` (M13), Firefox and WebKit give 480px in a 720px window, and Chromium gives 479.98px. The two spec rows for two thirds of the window fail in Chromium alone.
- **Why it is a problem.** The shape is still needed. But a reader who tests the comment's reason in Firefox finds it false, and may then remove the division's place.
- **Evidence.** [Probe](probes/recheck-two-thirds.browser.test.ts.txt), [its readings](checks/recheck-probes.txt) at the end, and [M13](checks/recheck-mutations.txt).
- **Required property.** The comment gives a reason that holds for the expression below it.

## Mutations

**Repeated in the three engines,** over the 163 rows of the window file and the view's spec file, as the number that fail ([runner](probes/run-recheck-mutations.sh.txt), [output](checks/recheck-mutations.txt)):

| Mutation of `src/search` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 0 | 0 | 0 |
| B2: as at `39a29e7ae`, the merge without the repair | 8 | 8 | 8 |
| R1: the lengths not divided by the zoom | 3 | 3 | 3 |
| R2: `200dvh` for `200%` | 1 | 1 | 1 |
| R3: `currentCSSZoom` for the measured width | 0 | 0 | 3 |
| R4: one later read, in the next frame alone | 1 | 1 | 1 |
| R5: no later read, and a resize reads in its event | 4 | 4 | 4 |
| R6: no later read at an opening or a docking | 2 | 2 | 2 |
| R7: no read at once at a docking | 1 | 1 | 1 |
| R8: no read at once at an opening | **0** | **0** | **0** |
| R9: no listener for the resize | 4 | 5 | 4 |
| M6: `showModal()` on an open view reads | 1 | 1 | 1 |
| M7: the element keeps its box between reads | 1 | 1 | 0 |
| M11: a view without a box is read | 1 | 1 | 1 |
| M12: the listener stays after a removal | 1 | 1 | 1 |
| M13: the division inside `min()` | 2 | **0** | **0** |

- **R3 isn't a finding.** The source's comment says that WebKit's `currentCSSZoom` doesn't give the zoom for a dialog.
- **M7 isn't a finding.** The row's comment says why WebKit passes.
- **R8 is proof-6, and M13 is proof-7.**

**Read from the implementer's record alone:** none. **Not repeated:** the feature proof's M1, M2, M9 and M10, for the sheet's bounds and the results' height. The repair changed only `200dvh` there, and my grid compares the bounds and the height.

## The report and the pull request's description

Both say what the branch does, and their counts agree with my runs: 45 rows, 8 that fail before the repair, and 688 passing rows without `axe` and `traits-baseline`. The sizes agree with the pull request's size comment, 298 and 288 bytes. Two limits: the report's line on the reads at once, as proof-6 says, and the description's _"always whole in the window"_ and _"covers the bar's top where the window has room"_, which proof-5 limits.

## Scope

- **Read:** the diff from `f8ff7ca4f`, the merge against both parents, #770 r4, `RD-113`, `RD-176`, the plan, the report, and the readings that they cite.
- **Ran, in slot d:** the affected files unmutated in Chromium, 9 files and 848 rows, which pass. Then the mutations and the probes in the three engines, one at a time, and the visual rows in Chromium. Other slots ran tests on the machine at the same time.
- **CI:** `verify` run `49541687618` on `c12cc75a8` succeeds. The affected files pass in its `chromium`, `firefox` and `webkit` jobs, but for `axe`, whose rows run in Chromium alone ([extract](checks/recheck-ci.txt)).
- **Baselines:** no proposal exists and no image changed, so the `baselines` pass has nothing to inspect.
- **Not covered:**
  - Safari, the browser's page zoom and pinch zoom, and classic scrollbars in Chromium and Firefox;
  - the size rows, which I read from the pull request's comment;
  - whether an opening's three reads of the layout cost a visible delay;
  - the other components that #731's audit names.

## Next

proof-5 goes to the architect, who decides whether it is a property or a stated limit, and proof-6 with it for #770's witness. proof-7 goes to the implementer, with whatever the architect rules. A recheck then covers what changed.
