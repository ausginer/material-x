# #704, `mx-tooltip` and `mx-rich-tooltip`: feature proof, with the baselines of #705

**Files read at `bae61fa10`**, the head of `material-x/tooltip-1` and of #704, from `origin`, in slot d with a detached head. The last commit that changes more than records is `8f7dfce4c`. Written by the reviewer on 2026-12-11, on the coordinator's task for #680.

**Governing records:** [`repo:RD-155`](../../decisions/RD-155.md) with its five amendments and the owner's answers Q1 to Q4 and 680-Q5 (a); the [plan](../../tooltip-1/tooltip-plan.md)'s T1 to T22, V1 to V8, witnesses and engines; the implementer's [report](../../tooltip-1/tooltip-report.md) and its `checks/`.

**Verdict: not accepted at `bae61fa10`.** Two findings stand, both tier B, and `verify` fails only the visual rows that wait for #705.

- **`reviewer-1`, tier B:** V8's frame puts the plain tooltip's anchor under the open rich tooltip. #705's image shows the plain tooltip on the rich tooltip's text, and no `mx-icon-button` anywhere, so it doesn't show V1 in forced colors. #705's V8 is not approved.
- **#705:** V1 to V7 are approved, and V8 is not ([below](#the-baselines-of-705)).
- **`reviewer-2`, tier B:** T10's release row with real touch input reads the count of `close` one frame after the time that fires it. `close` is fired from a queued task, so under load the row reads 0. The tooltip behaves right in that run: it is open at 1499 ms and closed at 1500 ms, with no click.
- **Everything else holds.** T1 to T22 are present. The affected files pass in Chromium. Each mutation whose mechanism engines implement differently fails its rows in Chromium, Firefox and WebKit, except where `RD-155`'s readings say why. The sizes are under the plan's limits.

## Scope

- **Read:** the diff from `main` at `61be9392a` to `bae61fa10` under `packages/material-x`: `src/tooltip/`, `src/core/utils/nativeElements.ts` and its four registrations, the entries, the two `.mdx` pages, and the tooltip rows with the suites that list elements. Also the decision, the plan, the report, `checks/witnesses.txt`, `checks/size.txt`, and #705's images.
- **Ran,** in slot d at `bae61fa10`, one engine at a time, with nothing else running except where a run says otherwise ([readings](checks/feature-proof.txt)):
  - **unmutated, in Chromium,** 18 files: the five tooltip files other than the visual one, `axe`, `core/hidden`, `reduced-motion`, `traits-baseline`, `private-properties` and `support/visual-contracts.node`, and the browser files of the elements that register their native element: `button`, `link-icon-button`, `split-button`, `link-fab`, `fab-disabled-press`, `navigation-item` and `search-bar`. 957 passed and 2 skipped;
  - **the tooltip files unmutated in the three engines,** within the mutation run;
  - **sixteen mutations in the three engines** ([script](probes/mutations.py));
  - **a probe** of a close that another tooltip causes, with focus on an action, in the three engines ([probe](probes/replaced-focus.browser.test.ts.txt));
  - **T10's real-touch rows,** repeated in Chromium ([script](probes/t10-repeat.sh)).
- **From CI:** `verify` run [48773092870](https://github.com/ausginer/material-x/actions/runs/48773092870) on `bae61fa10`, the head, whose only commits after `8f7dfce4c` change records.
- **Not read:**
  - **Firefox's and WebKit's own accessibility trees for T15 and T19,** which the plan's _Engines_ gives the feature proof to read with a probe. Playwright 1.65, which the repository runs, has no API that reads an engine's tree: it removed `page.accessibility`, and `ariaSnapshot()` computes its own tree. No other instrument of the repository reads them. T15's and T19's property rows, the popover's role and the anchor's `ariaDescribedByElements`, pass in the three engines. Chromium's tree rows pass.
  - A real long press in Firefox and WebKit, and on a phone, as the plan lists.

## `verify`

**Failed on `bae61fa10`, on V1 to V8 alone:** run [48773092870](https://github.com/ausginer/material-x/actions/runs/48773092870). `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `firefox` and `webkit` passed, and `records` was skipped.

- **`chromium`:** 347 files passed and 1 failed. The failed file is `tests/tooltip/tooltip.visual.browser.test.ts`, whose eight rows have no baseline until #705 merges.
- **`firefox`:** 245 files passed and 1 skipped. **`webkit`:** 244 passed and 2 skipped. The tooltip files and the suites that list elements are among the files passed. So the affected files pass unmutated in Firefox and WebKit.
- The run on `8f7dfce4c`, [48768868812](https://github.com/ausginer/material-x/actions/runs/48768868812), failed the same way.

The gate stands until #705, with V8 recorded again, has merged and `verify` passes on the head.

## Rows

T1 to T22 are in the files that the report names, and each row observes what the plan's table says. Some readings in the three engines, unmutated:

- **The tooltip files:** in Chromium, 162 passed and 2 skipped. In Firefox, 142 passed, 11 expected failures and 11 skipped. In WebKit, 151 passed and 13 skipped. These are the report's counts.
- **The eleven expected failures in Firefox** are T6's and T7's right-to-left rows of the fifth amendment. They are declared through `isMisplacedByFirefox`, whose comment names Mozilla's bug 2019601. The two rows under a right-to-left root pass in the three engines.
- **The engine conditions** are the ones that the plan's stopping boundary allows: the Chromium tree rows, T10's CDP rows, T17's Chromium exit row, the forced-colors rows in WebKit, and the fifth amendment's Firefox rows.

**The registration.** `nativeElements.ts` is a `WeakMap` that imports nothing. `ButtonCore`, `FABCore`, `navigation-item` and `search-bar` each set their own entry, and the `focusin` test reads it. The four elements' own browser files pass in Chromium.

**Sizes** ([`checks/size.txt`](../../tooltip-1/checks/size.txt), read as recorded): `tooltip/tooltip` 2497 B and `tooltip/rich-tooltip` 3252 B, under the plan's 3 KB and 4 KB. `complete` grows by 1225 B.

**The pages** state each property that the plan's _Documentation pages_ lists, the fifth amendment's Firefox limit included.

## Mutations

The mutations whose mechanism engines implement differently are repeated in Chromium, Firefox and WebKit ([readings](checks/feature-proof.txt)). The edits are the implementer's where the implementer's runner has them. The rows that fail:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| the host `display: contents` | T5, and Tab past a package anchor | 9: T5's 8 and T12's click | 10: T5's 8 and T14's Tab and Shift+Tab rows | 8: T5's |
| the host `display: inline-flex` | T5 | 4 | 4 | 4 |
| the popover's `position-anchor` removed | T6, T7 | 22 | 13, one of which is an expected failure that then passes | 22 |
| the plain sheet's fallback removed | T6's top edge | 2 | 1, its right-to-left row being an expected failure | 2 |
| the rich sheet's fallbacks removed | T7's fallbacks | 6 | 3, right to left being expected failures | 6 |
| only the anchor's pointer keeping the tooltip | T8's gap | 1 | 1 | 1 |
| the `:focus-visible` test removed | T9's click | 2 | 2 | 2 |
| the `:focus-visible` test on the anchor in place of its native element | T9, T22 | 15 | 15 | 15 |
| the long press's `touchend` left uncancelled | T10 | 2: the CDP release and the mechanism | 1: the mechanism | 1: the mechanism |
| `popover="auto"` for a transient tooltip | T11's menu | 1 | 1 | 1 |
| `source` set to the host | T14 | 1: Shift+Tab | 4: Tab, Shift+Tab, Escape and `close()` | **0** |
| the tooltip's return of focus removed | T14's Escape and `close()` | 2 | 2 | 2 |
| the return of focus on every close | T14's click | 1 | 1 | 1 |
| the scale's transition removed | T17 | 9 | 6 | 6 |
| the button family's registration removed | T22 | 11 | 11 | 11 |

- **`display: contents` in Firefox** fails T14's Tab rows on Firefox's Tab trap, the witness that the plan's _Engines_ gives the feature proof.
- **`source` set to the host fails no row in WebKit.** The contract says why: `RD-155`'s third amendment read the order of focus broken by that `source` in Chromium and Firefox only, and the same order with and without it in WebKit. The row can't show a defect that WebKit doesn't have.
- **Read from the implementer's record** ([`checks/witnesses.txt`](../../tooltip-1/checks/witnesses.txt)), in Chromium: the persistent tooltip's second click, `close` on a closed tooltip, the list set whatever the anchor has, the list not cleared, the hover delay removed, and the delay applied to focus. Their mechanisms are timers, events and the anchor's property, which no engine implements differently.

## The baselines of #705

The `baselines` pass read each image of #705, at its head `a5485eea7`, recorded at `88e34ee06` on `de806afaa`, against its row in the plan and the test file, and against `m3-spec/pages/components/tooltips.md`'s text. It did not read the page's figure images. Since `88e34ee06`, the source has changed only in import order and in the two `.mdx` pages, so Chromium draws the same.

| Image | Row | Verdict |
| --- | --- | --- |
| `tooltip-plain` | V1 | approved by the pass |
| `tooltip-plain-below` | V2 | approved by the pass |
| `tooltip-plain-long` | V3 | approved by the pass |
| `tooltip-rich` | V4 | approved by the pass |
| `tooltip-rich-one-action` | V5 | approved by the pass |
| `tooltip-rich-rtl` | V6 | approved by the pass. The English text's final period sits at the line's start under `dir="rtl"`, as the fixture's text gives it |
| `tooltip-rich-action-focused` | V7 | approved by the pass |
| `tooltip-forced-colors` | V8 | **not approved**: `reviewer-1`, which the reviewer confirmed by viewing the image |

## Findings

### `reviewer-1` (tier B): V8's frame hides the plain tooltip's anchor under the rich tooltip

- **Finding:** the plan's V8 is _"V1 and V4 in forced colors"_, and V1 is _"a plain tooltip, Settings, above an `mx-icon-button`"_. In #705's `tooltip-forced-colors-chromium-linux.png`, the plain tooltip _Settings_ is drawn on the rich tooltip's supporting text, over _"attention to a particular"_ and _"warrants"_. The `mx-icon-button` is drawn nowhere: it is under the rich tooltip.
- **Current behaviour:** the row (`tests/tooltip/tooltip.visual.browser.test.ts`, _"should match a plain and a rich tooltip in forced colors (V8)"_) puts both tooltips in a 520 × 320 frame. The rich anchor is at the corner, and the plain anchor is given `margin-inline-start: 160px` and `align-self: center`. That place is inside the open rich tooltip's box, about x 93 to 413 and y 68 to 224.
- **Why it is a problem:** the baseline is the visual layer's only record of T4's forced-colors edges. It records no edge of the plain tooltip's anchor, and the overlap would hide a change to either tooltip's text in that region. An instrument that the repository relies on is unsound for half of its row.
- **Evidence:** the image, viewed by the reviewer, and the row's frame at `bae61fa10`.
- **Required property:** V8's image shows the plain tooltip above its `mx-icon-button` and the rich tooltip at its anchor's corner, in forced colors, with neither tooltip covering the other or the other's anchor.

### `reviewer-2` (tier B): T10's release row reads `close` before the task that fires it

- **Finding:** `rich-tooltip.browser.test.ts`, _"should not click the anchor at the release of a long press, and hide 1500 ms after it with one close"_, Chromium's real-touch row, fails now and then. It failed in 2 of about 30 runs in the implementer's record.
- **Current behaviour,** from the [script](probes/t10-repeat.sh) ([readings](checks/feature-proof.txt)): the three real-touch rows passed 30 of 30 times with nothing else running. With 11 busy Node loops on the 12 cores, the release row failed in 1 of 30 runs, and again in the 10th of a second series. The second failure's diff is `closes: 0` where 1 is expected. `states` is `[true, false]` and `clicks` is 0, as expected.
- **Why it is a problem:** the tooltip fires `close` from its popover's `toggle` event, which the platform queues as a task. The row advances the fake timers past 1500 ms and then waits one `nextFrame()`, as its comment says, _"The popover's `toggle`, which fires `close`, is queued as a task"_. An animation frame doesn't wait for a queued task, so under load the row reads the count before the task has run. The row is CI's only real-touch witness of property 4's release, and a run that fails on it blocks the gate with no defect behind it. An instrument that the repository relies on is unsound.
- **Required property:** the row reads `close` after the `toggle` task that fires it, so it fails only when the tooltip fires no `close` or fires more than one.

## Observations for the architect

- **A close that another tooltip causes returns focus.** `RD-155` property 8 says that the tooltip focuses its anchor when it closes _"by Escape or `close()"_ with focus in its slotted elements, and that a press outside leaves focus. The implementation focuses the anchor on any close with focus in those elements. The [probe](probes/replaced-focus.browser.test.ts.txt) tests a transient rich tooltip with focus on its first action, closed when a plain tooltip opens on hover. After the hover delay, and 100 ms later, the rich tooltip is closed, focus is on its anchor, and the plain tooltip is open, in the three engines. The platform would leave focus on a hidden element there. The property doesn't name this close, so this is not a finding. The rich tooltip's page says _"Escape and `close()` with focus on an action put focus on the anchor"_, which stays true.

## Next

- `reviewer-1`: the implementer changes V8's frame so that the plain anchor and its tooltip are clear of the rich tooltip, and records V8 again. The pass then reads the new image.
- `reviewer-2`: the implementer makes the row wait for the `toggle` task, and shows it with the same repetition under load.
- Acceptance: once V8 is approved, #705 merges and `verify` passes on the head.
