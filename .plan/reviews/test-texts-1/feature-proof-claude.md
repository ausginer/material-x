# Feature proof of the row for the statuses' texts and of the comment on `resizeObserved` (#1231 r0, #1227 r0, #1254)

**Verdict at `8ce158b15`: #1231 is proved. #1227 isn't yet.** Every sentence of the comment above `resizeObserved` holds in the three engines, the two added cases included. The comment inside the helper doesn't hold in Chromium and WebKit: `reviewer-1`, tier C, a correction of one comment. `verify` was still running, and nothing is accepted before it passes.

**Read at** `8ce158b15`, against the merge base `2b1ffdacf`. **Contract:** #1231 r0 with [`repo:RD-169`](../../decisions/RD-169.md) property 6, and #1227 r0. The [report](../../test-texts-1/test-texts-report.md) was read as a claim.

**Scope.** The whole diff, each sentence of the changed comments, and the rows that call the helper. **Not covered:** Safari itself, and observers in another document, such as an `<iframe>`'s. The unit changes nothing that a visual row draws, so it has no baselines proposal.

## Finding

#### reviewer-1 (C): the comment inside `resizeObserved` is false in Chromium and WebKit

- **Current state.** The comment says: _"An observer's first report comes in the frame that it starts observing in, after the reports of the observers that were observing already."_ The first half holds. The second half doesn't, for an observer that was created earlier.
- **Evidence.** Two observers in one frame, one that observed already and one that starts observing, ten times each with one result ([readings](checks/resize-observers.txt)):

  | The observer that starts observing | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | Was created in the frame | last | last | last |
  | Was created before, and observes for the first time | **first** | last | last |
  | Was created before, observed, and disconnected | **first** | last | **first** |

- **Why it is a problem.** It contradicts the comment above the function, which says that such an observer reports later in Firefox alone, or in Firefox and WebKit alone. #1227 is about this mistake, a rule on the order that not every engine follows. The helper itself is right, because its own observer is created in the call.
- **Required property.** #1227's property 1: the comment holds in Chromium, Firefox and WebKit. A general statement on the order names the observers for which it is true in all three.

## #1227: the comment above the function

The probe ran the helper as the repository has it, in 27 cases, ten times each. Each case gave one result in an engine.

| Sentence | Reading |
| --- | --- |
| It resolves before the frame is drawn | Holds. It resolved in the call's own frame in every case, before the next frame's callback. That this is before the drawing follows from the order that the platform gives a frame, and wasn't read. |
| An observer that was observing before the call has reported | Holds in 13 cases. They include an observer that starts just before the call, one that observes a second element after it, and an element that is hidden, removed, in a shadow tree or the root. |
| One created after the call comes later in every browser | Holds. |
| One that disconnects and observes again comes later in Firefox alone | Holds, also when it disconnected before the call, when it observes another element, and in a microtask, as the tab bar does. |
| One that observes for the first time comes later in Firefox and WebKit | Holds. |
| A size that another observer's callback changes comes later in every browser | Holds, whichever of the two observers is older. |
| A row whose change makes a component observe again awaits `nextFrame()` first | The advice works in the three engines, and no row breaks it. |

**One row looked like an exception and isn't.** _"should stay at its start when it selects a hidden tab, dir rtl"_ hides the selected tab and calls the helper with no `nextFrame()`. No observer of the container observes again there, in any engine, and the bar's observer reports before the helper.

**The helper's code** is unchanged.

## #1231: the row

| Requirement | Reading |
| --- | --- |
| It reads a built page | Holds: the Roadmap page of the real build. |
| It reads the text of each of the four statuses | Holds. The legend draws all four, whichever the components have. |
| It compares them with texts of its own | Holds. The row doesn't use `STATUS_LABELS`. |
| It names no component | Holds. |
| Both witnesses fail | Holds, in the three engines. |

**A wrong text in the glyphs alone also fails.** The row reads the legend and not the components' glyphs, so I swapped _planned_ and _not started_ in the glyphs' template alone. RM5's row on the fixture's page fails. So property 6's text is guarded in both places, by the two rows together.

## Tests, mutations and engines

- **`verify`** ([run 52574269173](https://github.com/ausginer/material-x/actions/runs/52574269173)), as last read: `static`, `windows`, `docs` and `measurements` pass, and `chromium` and `site-chromium` are pending. It skips the Firefox and WebKit jobs, so it isn't a full run, and those two engines were run here.
- **Unmutated, in the three engines, one at a time.** Other sessions used the machine at the same time.

  | File | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | `roadmap.node.test.ts`, with the suite's own build | 42 of 42 | 42 of 42 | 36, and 6 skipped |
  | `tabs.browser.test.ts`, the one file that calls the helper | 76 of 76 | 71, and 5 skipped | 71, and 5 skipped |

  The unit adds no skip. This is the new row's first run in Firefox and WebKit, and it passes.

- **Mutations repeated in the three engines,** each failing the same rows in every engine ([output](checks/mutations.txt), [script](probes/mutations.mjs.txt)). They ran RM5's rows and the new one, on new builds without the snapshot:

  | _Swapped_ | Rows that fail |
  | --- | --- |
  | _planned_ and _not started_, in `STATUS_LABELS` | The new row alone |
  | _available_ and _in progress_, in `STATUS_LABELS` | The new row, and RM5's on the counts |
  | _planned_ and _not started_, in the legend alone (the reviewer's) | The new row alone |
  | _planned_ and _not started_, in the components' glyphs alone (the reviewer's) | RM5's on the fixture's page |

- **Read from the implementer's Chromium record:** that the other 37 rows of the file pass under the two witnesses.
- **`main`** is at `3d324fb60`. Its commits after the merge base change neither the two test files, nor the site's status map and its template.
- **Probes:** [the helper](probes/resize-observed.mjs.txt) and [the order of first reports](probes/first-report-order.mjs.txt).
