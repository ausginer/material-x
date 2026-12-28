# PR #1181, the carousel: feature proof, with the inspection of the baselines proposal #1182

**Files were read at:** `2e3ce025a`, the head of `material-x/carousel-1` and of PR #1181, against its merge base with `main`, `58ebc6642`. The proposal #1182 was read at `f18869971`, recorded at `e4bf42725`. The commits between `e4bf42725` and the head change only the status lines of three decisions. Runs were made in the worktree, and mutations in a copy of it. Each mutation was reverted.

**Governing records:** [`repo:RD-222`](../../decisions/RD-222.md), [`repo:RD-256`](../../decisions/RD-256.md), [`repo:RD-257`](../../decisions/RD-257.md) and the production part of the [plan](../../carousel-1/carousel-plan.md). The [report](../../carousel-1/implementation-report.md) was read as a claim. The owner accepted the look and the motion on 2026-12-24, so neither is in question here.

**Verdict: the feature isn't proved at `2e3ce025a`.** An item that a page hides and shows again while a pointer holds it loses its place, in the three engines (proof-1, tier A). Four of the twelve proposed images show another position than their row sets, so **#1182 can't be merged as it is** (proof-2, tier B). Three sentences of the contract have no row (proof-3, tier B), and one sentence of the plan is wrong (proof-4, tier C). Every other property was read as holding.

**`verify`'s failure is what the task says.** Its 12 failed rows are the visual rows of the carousel, each without a reference, and nothing else failed ([runs](checks/runs.txt)).

## Findings

### An item that is hidden and shown again while a pointer holds it isn't arranged again

**proof-1, tier A.**

- **Current behavior:** the page hides an item that a pointer presses, and shows it again before the release. The carousel then doesn't arrange its items for the shown one. The item has no scroll animation, stands on its cell at the large width, and covers the next item. This stays after the release, until something else arranges the carousel, such as an added item or a new width.
- **Evidence:** a [probe](probes/contract.browser.test.ts.txt) and [another](probes/contract-2.browser.test.ts.txt), with the same result in Chromium, Firefox and WebKit ([readings](checks/contract.txt)). In `multi-browse` at 412px, after the release:

  | Case | Boxes as [item, start, width] |
  | --- | --- |
  | The second item, without a press | [0, 0, 186] [1, 194, 122] [2, 324, 56] |
  | The second item, pressed | [0, 0, 186] [1, 194, **186**] [2, **194**, 122] [3, 324, 56] |
  | The first item, pressed | [1, **−56.9**, 70.4] [2, 21.5, 178.9] [3, 208.4, 114.7] [4, 331.1, 56] |

  When the item is the only one that takes focus, the host's `tabindex` stays `"0"` after it is shown and released.

- **Cause, by reading:** `followPress` in `createPressedNeighbors.ts` tells a press from a change of `hidden` by comparing the item with the pressed items that it saw last. That set is made from the shown items only. A held item that was hidden isn't in it, so its return is taken for a press, and `change` in `carousel.ts` skips `updateItems()`.
- **Why it is a problem:** a page that updates its items under a finger, such as a filter or a live list, gets two items on top of each other. That breaks `repo:RD-222` property 4 (the arrangement fills the room), property 6 (gaps of 8), property 10 (the host is a tab stop only when no item takes focus) and property 16 (_"when an item is added, removed, hidden or shown"_). No row holds a press across both changes.
- **Not affected:** a press by `Space`, which ends when the item is hidden. By reading, neither is an item that is hidden and shown in one task.
- **Required property:** an item that is shown is arranged, and the tab stop is chosen, whether or not it is pressed at that moment. A row reads it.

### Four of the proposed images show the start, and not the position that their row sets

**proof-2, tier B.**

- **Current behavior:** `carousel-multi-browse-between`, `carousel-hero-between`, `carousel-center-aligned-hero-between` and `carousel-rtl` are drawn as at the start. The first three have the same blob as the image of their layout at the start. The fourth is the mirrored start.
- **Evidence:** [the blobs and the readings of the pixels](checks/screenshots.txt), by a [probe](probes/screenshot.browser.test.ts.txt) in Chromium. The component is right: its boxes stand between the stops before and after the screenshot. `toMatchScreenshot` disables animations by default, and Playwright then cancels each animation without a finite end. A scroll timeline's end is `"100%"`. The items fall back to the place of their last arrangement, which `repo:RD-222` property 14 gives them. With animations allowed, the same screenshot shows the right boxes.
- **Why it is a problem:** the four images would become the reference for a drawing that their rows don't show. A fault in the keyframes would change none of them. The plan asks for _"each layout at a stop and between two, right to left, and in forced colors"_.
- **Also:** `full-screen` has an image between two items and none at a stop, which the same sentence asks for.
- **Required property:** each image shows its carousel at the position that its row sets, and the images are recorded again. The images at the start are right, but they come from the fallback too, so none of the arranged images reads the animation today.

### Three sentences of the contract have no row that fails without them

**proof-3, tier B, on the rows and on the plan's table of them.**

- **Current behavior:** each of these changes leaves all 207 behavior rows of the carousel passing, in Chromium, Firefox and WebKit:

  | Change | The sentence of `repo:RD-222` |
  | --- | --- |
  | `scroll-snap-stop: always` is removed | Property 7: _"A flick moves the last three by one item."_ |
  | Both `overscroll-behavior: contain` are removed | Property 2: _"a scroll at its end doesn't pass to the page or to the browser's history gesture"_ |
  | The scroll to a focused item is smooth under reduced motion | Property 13: _"a scroll that the component starts takes no time"_ |

- **Evidence:** [the mutations](checks/mutations.txt) R1 to R3. The behavior itself is right today in the three engines: the computed styles are there, and `End` under reduced motion is at the last stop in the next frame ([readings](checks/contract.txt), Q5 and Q6).
- **Why it is a problem:** a visitor would notice each loss, and the suite would pass. The plan's table C1 to C31 names no row for them, so the implementer didn't miss one that was asked for.
- **Required property:** each of the three has a row that fails without it, or the architect rules that none is owed.

### The plan says that Firefox alone shows C4's witness

**proof-4, tier C, on the plan.** _"C4's witness runs in Firefox, which alone shows it."_ The mutation fails 11 rows in Firefox, and 3 in Chromium and in WebKit: two of C22 and one of C21. The row C4 itself does need Firefox. **Required property:** the sentence says what each engine shows.

## The images of #1182

The `baselines` pass inspected the twelve images against `m3-spec/pages/components/carousel.md`. It approves eight and holds four. I viewed all twelve, and confirm the four.

| Image | Result | Read against |
| --- | --- | --- |
| `multi-browse` | Approved by the pass | The page's figure `specs-6.png` |
| `multi-browse-between` | **Held: proof-2** | Shows the start |
| `hero` | Approved by the pass | The page's measurement table alone, with no figure |
| `hero-between` | **Held: proof-2** | Shows the start |
| `center-aligned-hero` | Approved by the pass | `specs-14.png` |
| `center-aligned-hero-between` | **Held: proof-2** | Shows the start |
| `uncontained` | Approved by the pass | The measurement table alone |
| `uncontained-between` | Approved by the pass | The measurement table alone |
| `full-screen-between` | Approved by the pass | `specs-16.png` |
| `rtl` | **Held: proof-2** | Shows the mirrored start |
| `states` | Approved by the pass | `specs-3.png` |
| `forced-colors` | Approved by the pass, **without the pages** | `repo:RD-222` property 11. No page shows it |

Two notes of the pass, which aren't findings. No image shows the centered hero with a small item on each side. In forced colors the label of the disabled item is as dark as the others, because the fixture gives it that color.

## The properties of `repo:RD-222`

"Rows" are rows that pass in the three engines and fail with their mutation, unless the table of mutations says otherwise.

| Property | State | How |
| --- | --- | --- |
| 1, four elements | Holds | The suites that take every element |
| 2, the host scrolls | Holds | Computed styles in three engines. **The end of the scroll has no row** (proof-3) |
| 3, five layouts | Holds | Rows C22 |
| 4, the arrangement | **Fails** after proof-1's case | Rows C1, C3 and C13 hold otherwise |
| 5, the stops | Holds | Rows C1 |
| 6, between two stops | **Fails** after proof-1's case | Rows C2, C11 and C23 hold otherwise |
| 7, snapping | Holds | Rows C5 and C21. **The flick has no row** (proof-3) |
| 8, the label | Holds | Rows C9, C16 and C23 |
| 9, focus | Holds | Rows C6, a mutation of my own (the arrows wrap), and the probe in `uncontained` and `full-screen` |
| 10, the host's tab stop | **Fails** after proof-1's case | Rows C7 hold otherwise |
| 11, states | Holds | Rows C10 and C25, and the spec rows |
| 12, semantics | Holds | Row C9 and the axe suite |
| 13, reduced motion | Holds | Rows C8 and C17, and the probe. **The time of the scroll has no row** (proof-3) |
| 14, the scroll-driven animation | Holds | Rows C11, C12, C14, C24 and C31 |
| 15, the press | Holds | Rows C15 to C17 |
| 16, the rearrangement | **Fails** in proof-1's case | Rows C18, C19 and C31 hold, and the probe: right to left, a carousel that is moved or gets `display: none` and back, the last item removed at the last stop, and a new width in a motion |
| 17, few forced styles | Holds | Rows C20, whose count only Chromium has |
| 18, the upgrade | Holds | Rows C30, with a new build of the site for each mutation |

`repo:RD-256` and `repo:RD-257` hold by the site's rows C26 and C27, unmutated in the three engines. Their mutations were read from the record.

**WebKit's gap was read from the record and not repeated:** [`production-frames.txt`](../../carousel-1/checks/production-frames.txt) has gaps of up to 41.6px, in 3 of 90 runs with the pointer over the carousel and in none of 90 without it. That is inside the 50px that the costs accept.

## Runs

**The affected files, unmutated,** one engine at a time, without the visual rows. Other sessions worked at the same time, at a load of 30 to 60.

|                      | Passed | Failed | Skipped |
| -------------------- | -----: | -----: | ------: |
| material-x, Chromium |   1771 |      0 |       0 |
| material-x, Firefox  |   1563 |      0 |     208 |
| material-x, WebKit   |   1559 |      1 |     211 |
| site, Chromium       |    557 |      0 |       0 |
| site, Firefox        |    517 |      2 |       4 |
| site, WebKit         |    507 |      4 |      12 |

**The seven failures most likely come from the load: each row passed in a rerun with a longer limit** ([details](checks/runs.txt)):

- **The carousel's row of `parent-child-sequences` in WebKit** took 89.7 s against its limit of 60 s, and passes in 73.7 s. A neighboring row runs about 4 times faster in the merge queue, so this one would take about 21 s there. That is an estimate: no CI run has read the row in WebKit yet.
- **Two rows of the Buttons page's section bar in Firefox (CC4),** which this unit doesn't change. A first rerun beside other work failed in 28 of 62 rows, and one with a limit of 180 s passed in all 62.
- **Four rows of the home page in WebKit (PL-1)** ran into their limit of 30 s.

**The mutations repeated in the three engines.** The counts are of failing rows ([full table](checks/mutations.txt)).

|  | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| C1 | the end keeps the first arrangement | 16 | 16 | 16 |
| C2 | the width and the place use different timings | 6 | 6 | 6 |
| C3 | the arrangement counts places without items | 2 | 2 | 2 |
| C4 | the cells and the padding have no size before the first arrangement | 3 | 11 | 3 |
| C5 | the scroll position is kept in pixels | 1 | 1 | 1 |
| C6 | focus() alone brings the item into view | 4 | 4 | 4 |
| C7a | the host has -1 beside interactive items | 6 | 6 | 6 |
| C7b | the host has 0 beside interactive items | 4 | 2 | 4 |
| C7c | the component knows its own value by comparing it | 2 | 2 | 2 |
| C8a | the animation ignores the preference | 5 | 5 | 5 |
| C8b | the places leave out the end space | 4 | 4 | 4 |
| C9 | the label leaves the tree when it fades | 1 | – | – |
| C10 | the cut has no room for the indicator | 2 | 2 | 2 |
| C11 | the box is placed inside its cell | 70 | 70 | 70 |
| C12 | far items stand at the carousel's edge | 2 | 2 | 2 |
| C13 | the arrangement doesn't run at its change | 2 | 2 | 2 |
| C14 | the carousel reads a private property that its host doesn't declare | 1 | 1 | 1 |
| C15a | the keyframes read the press value | 0 | 10 | 0 |
| C15b | items without keyframes don't widen | 2 | 2 | 2 |
| C16 | the content keeps the large width | 1 | 1 | 1 |
| C17 | the press value ignores the preference | 1 | 1 | 1 |
| C18a | the motion starts at the new places | 17 | 17 | 17 |
| C18b | a second motion starts from rest | 1 | 1 | 1 |
| C18c | the cells move with the drawing | 11 | 11 | 8 |
| C19a | every arrangement starts the springs | 2 | 2 | 2 |
| C19b | a change that replaces every item starts the springs | 1 | 1 | 1 |
| C20a | a neighbor's spring starts apart from the rearrangement's | 4 | 0 | 0 |
| C20b | the springs start one after another | 16 | 0 | 0 |
| C20c | getAnimations() is read | 13 | 0 | 0 |
| C20d | the tab stop is chosen twice | 1 | 1 | 1 |
| C20e | a change of the layout chooses the tab stop | 2 | 1 | 1 |
| C21a | the host has no snapping | 6 | 6 | 6 |
| C21b | the page's own doesn't replace it | 1 | 1 | 1 |
| C22a | the arrangement's cells stay in uncontained | 3 | 3 | 3 |
| C22b | the arrangement's axis stays in full-screen | 1 | 1 | 1 |
| C23a | the label's widths don't follow the arrangement | 1 | 1 | 1 |
| C23b | the cut doesn't follow the arrangement | 68 | 68 | 68 |
| C24a | the place goes when the animation starts | 6 | 6 | 6 |
| C24b | the place keeps the first arrangement | 2 | 2 | 2 |
| C25 | the item doesn't connect the hook | 10 | 8 | 8 |
| C29 | the carousel arranges one frame after its observer | 4 | 4 | 4 |
| C30a | the position is not read before the root is replaced | 0 | 6 | 10 |
| C30b | the position is set before the first arrangement | 8 | 10 | 10 |
| C31a | the keyframes of the placed box have the numbers of the motion | 0 | 0 | 4 |
| C31b | the items' part in the motion doesn't follow the scroll | 4 | 4 | 4 |
| R1 | mine: no scroll-snap-stop | 0 | 0 | 0 |
| R2 | mine: the scroll passes its end to the page | 0 | 0 | 0 |
| R3 | mine: the scroll to a focused item is smooth under reduced motion | 0 | 0 | 0 |
| R4 | mine: the arrow keys wrap | 1 | – | – |
| R5 | mine: a width change in a motion keeps its old shifts | 0 | – | – |
| R6 | mine: a cell takes the pointer | 18 | – | – |

- **They agree with the implementer's record** wherever it has the same engine, but for C11 (70 rows here, 67 there) and C30b in WebKit (10 here, 6 there). I didn't look for the reason of either. Each of these mutations of the plan fails a row in at least one engine.
- **The zeros are the plan's:** Firefox alone shows C15a, WebKit alone C31a, and only Chromium counts style updates (C20a to C20c). C30a passes in Chromium, which keeps the scroll position by itself.
- **C9 ran in Chromium alone,** the one engine whose accessibility tree its row reads, and so did R4 to R6.
- **R5 survives and isn't a finding.** Without the redirect of a motion, a new width gave the same places in every row. The probe Q4 reads the right end in the three engines, so I know no case that shows a difference.

**Read from the implementer's record and not repeated:** C26a, C26b, C27a, C27b, C27c and C28, each in Chromium.

## Not read

- **A finger or a trackpad.** The flick was read as a computed style, and not as a gesture.
- **A page in a real Safari or on a phone.** WebKit here is Playwright's.
- **The size of the entries,** and the documentation beyond what the site's rows read.
- **The visual rows in Firefox and WebKit,** which have no references.
