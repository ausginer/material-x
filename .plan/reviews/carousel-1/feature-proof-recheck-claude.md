# PR #1181, the carousel: recheck after the repairs of the feature proof, with the inspection of #1182

**Files were read at:** `56b1bd587`, the head of `material-x/carousel-1` and of PR #1181. The proposal #1182 was read at `e4277e818`, recorded at `56b1bd587`. Runs, mutations and probes were made in a copy of slot q.

**Governing records:** the [feature proof](feature-proof-claude.md), the architect's [answers](../../carousel-1/carousel-plan.md#the-feature-proofs-findings), [`repo:RD-222`](../../decisions/RD-222.md), [`repo:RD-265`](../../decisions/RD-265.md) and [`repo:RD-123`](../../decisions/RD-123.md). The [report](../../carousel-1/implementation-report.md) was read as a claim.

**Verdict: the four findings are closed, and the repair for a `zoom` holds. #1182 can't merge yet:** its image in forced colors shows a disabled item whose label is drawn as an enabled one, which is a fault of the component (recheck-1, tier A). The other 12 images are right. The Firefox row that failed once also has a real cause (recheck-2, tier A). Both faults were there at the feature proof, which missed them. The repairs caused neither.

## The findings of the feature proof

| Finding | State | How |
| --- | --- | --- |
| proof-1, a held item that is shown again | **Closed** | Row C32, and [15 cases of my own](checks/recheck-held.txt): the first, second and third item, a link, right to left, the hero layouts, `uncontained`, reduced motion, an item that is released, disabled, removed or shown in the same task. In the three engines the items have their places while it is held and after the release, and the tab stop is right |
| proof-2, images at the start | **Closed** | Each of the 13 images shows the position that its row sets, and no two are the same file. `full-screen` has its image at the start |
| proof-3, three sentences without a row | **Closed** | Rows C33, C34 and C35 fail with their mutations in the three engines |
| proof-4, the sentence on C4's witness | **Closed** | The plan now says what [my mutations](checks/mutations.txt) read |

The new case of C20 also fails with its mutation in Chromium, which alone counts style updates. The sentence on `scrollBy()` in `carousel.mdx` says what C33 reads.

## Findings

### In forced colors, the label of a disabled item is drawn as an enabled one

**recheck-1, tier A.** It holds the image `carousel-forced-colors` of #1182.

- **Current behavior** ([readings](checks/recheck-forced-colors.txt), [probe](probes/recheck-forced.browser.test.ts.txt)):

  | The label of a disabled item | Chromium | Firefox |
  | --- | --- | --- |
  | A button item, disabled before it is drawn | `GrayText` | `CanvasText` |
  | A button item, disabled later | drawn in `CanvasText`, while its computed color is `GrayText` | `CanvasText` |
  | A link item, in both cases | `CanvasText` | `CanvasText` |

  It is the same with a label that the page colors and with one that it doesn't. `mx-button` and a native button are right in all these cases. In Chromium an enabled link item has a `LinkText` label, so there the disabled one differs, but it looks like plain text. The item's 1px edge is `GrayText`, so the edge alone shows the state.

- **Contract:** `repo:RD-123` property 5: _"Under forced colors, every disabled element draws its content and its edges in `GrayText`."_
- **Why it is a problem:** forced colors take the disabled opacity away, so a user of a contrast theme reads the label of an item that can't be used as one that can. The image would become the reference for it.
- **Cause:** the item's sheet sets `GrayText` for the edge alone. With the same color for the text in the copy, each label is right in both engines, also when the item is disabled later. The exception is a link item in Chromium whose label the page colors itself. Why Chromium doesn't draw the button item's label anew wasn't read.
- **No row reads it:** the spec row of forced colors reads the edge of an enabled item.
- **Correction:** the feature proof approved this image, and said that the fixture gives the label its color. That was wrong: a label without a color of its own is drawn the same.
- **Required property:** in forced colors a disabled item's label is drawn in `GrayText`, in a button item and in a link item, whether the item is disabled before or after it is drawn. A row reads it, and the image shows it.

### In Firefox, a second key soon after the first can leave the carousel between two stops

**recheck-2, tier A,** and rare. It is for the architect: Firefox does it with any scroller.

- **Current behavior** ([readings](checks/recheck-scroll.txt), [probe](probes/recheck-stuck.browser.test.ts.txt)): an item gets focus and the carousel starts its smooth scroll. A key brings the focus back before the page has seen the scroll move. In some runs the scroll then stops halfway, and the carousel is still there 5 seconds later.

  | Two scrolls, 0 to 80ms apart, in Firefox | Off the stop | Where |
  | --- | --: | --- |
  | The carousel, an idle page | 7 of 36 | 4 to 17px after the stop |
  | The carousel, a page with tasks of 80ms, the keys by script | 3 of 18 | 63 to 70px after the stop |
  | A plain scroller without a component, an idle page | 5 of 7 | 5 to 18px |
  | The same with mandatory snapping | 6 of 7 | 5 to 18px |

  Chromium and WebKit never did it, in 32 runs each.

- **Contract:** `repo:RD-222` property 7, _"always rest at a stop"_, and property 9, _"An item with visible focus is brought to the nearest stop at which it is large."_
- **Why it is a problem:** the focused item is cut at its start, and stays so until the next scroll. On an idle page the two keys have to come within about 35ms, which a person hardly does. A busy page makes that time longer: the latest case there was at 60ms. I know no report of it.
- **It explains the row that failed once:** _the focus indicator should be drawn whole beside the first item_ focuses the second item by script and presses `Home` at once. The steps of that row stopped halfway in 2 of my 68 Firefox runs, both on a busy page. The 13px of the failed run is such a place, a few pixels after the first stop. So the row can fail again in the merge queue, which runs Firefox.
- **Cause, by reading:** at the second key the page's scroll position is still the old one, which is also the target. Firefox then ends the running scroll and starts no other. `useItemFocus.ts` takes the position for the truth in the same way.
- **Required property:** the carousel comes to rest at a stop with the focused item large, or the decision names this as a cost in Firefox. In both cases the row doesn't depend on the time between its two steps.

## A CSS `zoom`

Read by [a probe of my own](probes/recheck-zoom.browser.test.ts.txt), at rest, between stops, in a motion from rest, in a second one that starts at a speed, and with a scroll during it. It covers the three arranged layouts, both directions, and the `zoom` on an ancestor and on the carousel itself ([readings](checks/recheck-zoom.txt)). The numbers are the greatest distance in pixels from the same carousel at zoom 1.

| Zoom | At rest: Chromium, Firefox, WebKit | In motion: Chromium, Firefox, WebKit | Firefox in motion, before the repair |
| --- | --- | --- | --- |
| 0.75 | 1.4, 0.8, 1.7 | 1.7, 1.5, 4.3 | up to 114 |
| 1.5 | 1.2, 0.9, 0.8 | 1.5, 1.5, 1.4 | up to 92 |
| 2 | 0.5, 0.0, 0.5 | 0.0, 0.0, 0.0 | up to 13, with items missing from view |

- **At zoom 1 nothing changes.** Before and after the repair, all 1450 numbers are the same in the three engines.
- **The gaps stay 8** to 0.05px in every frame of a motion that runs by itself.
- **WebKit's 4.3px** is right to left in `hero`, and is the same without the repair. It most likely comes from its scroll position, which is rounded to 1.33px at that zoom. It isn't a finding.
- **The rows can fail:** all six do in Firefox with the lengths registered as before. In Chromium and WebKit they pass with that mutation, because only Firefox has the fault.

## The images of #1182

The `baselines` pass inspected the 13 images against `m3-spec/pages/components/carousel.md` and its figures. It approves 12 and holds one. I viewed all 13, and confirmed the held one on the real component.

| Image | Result |
| --- | --- |
| `multi-browse`, `hero`, `center-aligned-hero`, `uncontained`, `full-screen` | Approved by the pass. I see each at the start |
| The same five with `-between` | Approved by the pass. I see each between two stops, and for the three arranged ones the places are those of my readings at half a stop |
| `rtl` | Approved by the pass. It is the mirror of `multi-browse-between`. The page has no figure from right to left |
| `states` | Approved by the pass, against `specs-3.png` |
| `forced-colors` | **Held: recheck-1** |

The item's visual is blank in forced colors, because the row's pictures are CSS gradients. So no image shows how a real picture looks there.

## Runs

**The affected files, unmutated,** one engine at a time: `tests/carousel/` without the visual rows, the suites of the private properties, of parents and children and of roving focus, and the carousel's row of `parent-child-sequences`.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    394 |      0 |       0 |
| Firefox  |    374 |      0 |      20 |
| WebKit   |    373 |      0 |      21 |

- **The site's rows on the carousel's upgrade (C30)** pass in Firefox and WebKit, 10 of 10 in each. Its other rows were read from `verify`, in Chromium.
- **`verify`, run 52232419193, on `56b1bd587`:** the 13 visual rows of the carousel fail, each without a reference, and nothing else. Every other job passes.

**The mutations repeated in the three engines** ([table](checks/recheck-mutations.txt)): C32, C33, both of C34, C35, all six of C20, the one of `repo:RD-265`, and C15, C18 and C31, whose sheet or keyframes the repair changed. Each fails a row in at least one engine. The zeros are the plan's: Firefox alone shows C15a and the one of `repo:RD-265`, WebKit alone C31a, and only Chromium counts style updates. One row more than at the feature proof fails in C20a to C20c, most likely C20's new one. The number also differs by one to three in C18c, and by one in C20d in Firefox. I didn't look for the reason.

**Read from the implementer's record:** none of the new ones. The other mutations of C1 to C31 stand as the feature proof read them, and weren't repeated.

## Not read

- A finger, a real device and Safari.
- Forced colors in WebKit, which Playwright doesn't emulate, and in a real contrast theme of Windows.
- How often recheck-2 comes on a real page.
- The site's rows in Firefox and WebKit, but those of C30.
