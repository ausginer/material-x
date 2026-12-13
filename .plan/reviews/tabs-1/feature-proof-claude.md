# PR #713 — feature proof of the tabs (`repo:RD-160`, #531), with the baselines proposal PR #714

**Files read at:** `d5c109b93`, the head of PR #713 (`material-x/tabs-1`), from `origin`, checked out detached in slot d. The head didn't change during the review. The decisions were read at the same commit.

**Subject:**

- [`repo:RD-160`](../../decisions/RD-160.md), with the owner's answer 531-Q1 (a). Its status reads _"**Implemented** by #713"_;
- [the plan](../../tabs-1/tabs-plan.md): rows T1 to T17, its witnesses, the visual rows V1 to V8, the stopping boundary, and its section _The host's name in the tree_;
- [the implementer's report](../../tabs-1/tabs-report.md), with its section _Firefox and WebKit, and the merge of `origin/main`_;
- the change from `origin/main` (`f59553231`) to `d5c109b93`: 56 files;
- in particular `d5c109b93`, which makes the T9 state rows call `settleAnimations` before they read;
- the nine baselines that PR #714 (`baselines/material-x/tabs-1`, `a6511baac`, recorded on GitHub's runner at `0f1f69614`) proposes into the branch.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict on #713: findings.** The five elements behave as `RD-160` says in the three engines. The tab list, the tabs, the panels and their pairing, the landmark and the links, one tab stop with the arrows for both sets, selection that only the page changes, the indicator's motion in CSS, the scroll into view, and forced colours each have rows that the mutations below fail in each engine. `d5c109b93`'s settle is a real settle, and hides no defect (_T9's settle_ below). Two findings concern what a consumer sees, one is a row that can't fail, and two are internal:

- reviewer-1 (A): a tab's indicator replays its last motion, from a stale place, each time its container is rendered again, with no change of selection. The case is secondary tabs in a primary tab's panel, and it shows in the three engines;
- reviewer-2 (A, routed to the architect): on a focused, selected tab, the focus ring covers the active indicator and the divider. In forced colours (V8), the selected tab is marked only by a two-shade difference under the ring;
- reviewer-3 (B): T11's row for _no scrollbar_ can't fail in any engine. No headless engine draws a scrollbar that takes block size, even with both of the bar's scrollbar rules removed;
- reviewer-4 (C): the scroll-into-view comment says that the engine rounds a scroll position to whole pixels. Firefox doesn't, so the rounding mutations survive there;
- reviewer-5 (C): #713's description and the report's _Not done_ still say that the visual rows have no baselines and that the pull request needs `record-baselines`. The report gives no `verify` state for its head.

**Verdict on #714: the images are approved, as the `baselines` pass read them.** The pass approved six images and held three, the `link-tabs-section-bar` images (V5, V6, V8), for the focus ring that covers the selected tab's indicator. I viewed those three and read their pixels: the ring covers the indicator, as the pass says. The plan names that drawing as the tokens' and leaves it to the owner's judgement in V1 and V5 (_What `RD-110` asks of this unit_, F4's third fix). So it isn't a defect of the images: it is reviewer-2, which is the architect's. The images draw the head as it is. Each of the nine is pixel-identical to what `verify`'s `chromium` job captured on `d5c109b93`, though `origin/main` was merged after the recording ([check](checks/visual.txt)). The pass read the images against the rows and the text of `m3-spec/pages/components/tabs.md`, and opened none of the page's figures (`specs-7`, `specs-8`). Its approval is of the images against the rows and the page's text, without the figures. If the architect changes the focused drawing on reviewer-2, V5, V6 and V8 are recorded again. If reviewer-1 is fixed, no visual row changes, because no row hides and shows a container.

## `verify`

Run [48900349124](https://github.com/ausginer/material-x/actions/runs/48900349124) on `d5c109b93` (`pull_request`):

- passed: `scope`, `static`, `system-deps` (3), `measurements`, `docs` and `webkit`. Skipped: `records` and `deploy`;
- **`chromium` failed**, with 1 failed file of 356: `tests/tabs/tabs.visual.browser.test.ts`. Its nine rows V1 to V8 have no reference screenshot on the branch until #714 merges. Nothing else failed: 12517 passed and 28 skipped;
- **`webkit`** passed: 249 files passed and 2 skipped; 9533 tests passed, 3 expected fails, 684 skipped. The affected files passed: `tabs.browser` (36, 5 skipped), `link-tabs.browser` (10, 2 skipped), `tabs-reduced-motion` (8, 2 skipped), `tabs.spec.browser` (62), `link-tabs.spec.browser` (22), `core/hidden` (331), `parent-child` (30), `parent-child-sequences` (5), `reduced-motion` (94), `traits-baseline` (1), `link-icon-button.spec` (60), `link-fab.spec` (33), `custom-states-collected`, `preflight-restore`, `press-target` and `private-properties`. `axe` runs in Chromium only;
- **`firefox`** passed: 250 files passed and 1 skipped; 9787 tests passed, 1 expected fail, 432 skipped. The same affected files passed, with `tabs.browser` (36, 5 skipped), `link-tabs.browser` (10, 2 skipped) and `tabs-reduced-motion` (8) among them.

The run's conclusion is `failure`, from the `chromium` job's visual rows alone.

The skipped rows are the Chromium tree rows (`describe.runIf(server.browser === 'chromium')`) and the forced-colours rows in WebKit, which the plan's stopping boundary names.

Merging #714 into `material-x/tabs-1` gives #713 a new head, on which `verify` must pass before anything is accepted.

## Readings

1. **The affected files, unmutated, in Chromium:** `tests/tabs/` without the visual file, `axe`, `core/hidden`, `core/parts`, `parent-child`, `parent-child-sequences`, `reduced-motion`, `support/visual-contracts`, `traits-baseline`, the two other users of `link-form-parity.ts` (`link-icon-button.spec`, `link-fab.spec`), `custom-states-collected`, `manifest-exports`, `package-entries`, `preflight-restore` (both), `press-target` and `private-properties`: 22 files, 1566 passed and 11 skipped ([totals](checks/chromium-unmutated.txt)). The visual file is CI's.

2. **Mutations, repeated in the three engines.** [`mutate.py`](probes/mutate.py) applies each mutation to `packages/material-x/src/tabs/`, and [`run-mutations.sh`](probes/run-mutations.sh) runs the row files that the mutation names in one engine and restores the source with `git checkout`. The transcript is [`checks/mutations.txt`](checks/mutations.txt). The table counts the failed rows:

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | M1 `setPanel` gives the button no `ariaControlsElements` | T2, T5 | 4 | 3 | 3 |
   | M2 the tab selects itself on a click | T4 | 3 | 3 | 3 |
   | M3 a focused tab is selected (selection follows focus) | T6 | 6 | 6 | 6 |
   | M4 `getCurrent` returns no item: the tab stop isn't the selected tab | T6 | 9 | 9 | 9 |
   | M5 the indicator moved with `element.animate()` | T12 | 2 | 2 | 2 |
   | M6 the bar brought into view with `scrollIntoView()` | T13 | 2 | 2 | 2 |
   | M7 no forced-colours rule for the indicator | T14 | 1 | 1 | skipped (no emulation) |
   | M8 the primary indicator without its inset | T7 | 6 | 6 | 6 |
   | M9 a panel without `display: none` while its tab isn't selected | T5 | 9 | 7 | 7 |
   | M10 a panel not labelled by its tab | T2 | 3 | 2 | 2 |
   | M11a without `scrollbar-width: none` | T11 | **0** | **0** | **0** |
   | M11b without `::-webkit-scrollbar { display: none }` | T11 | **0** | **0** | **0** |
   | M11c without both | T11 | **0** | **0** | **0** |
   | M12a no pressed layer opacity on `:active` | T9 | 4 | 4 | 4 |
   | M12c no focused layer opacity on `:focus-visible` | T9 | 4 | 4 | 4 |
   | M14 a tab that leaves keeps `tabindex="-1"` | T17 | 1 | 1 | 1 |
   | M15 a joined tab isn't given its container's variant and layout | T17 | 2 | 2 | 2 |
   | M16 the selected link tab's anchor has no `aria-current` | T3 | 1 | 1 | 1 |
   | M17 a panel is shown whenever it has a tab | T5 | 9 | 7 | 7 |
   | M18 the scroll to a tab before the view isn't rounded | T13 (report's choice) | 1 | **0** | 1 |
   | M19 the scroll to a tab after the view isn't rounded | T13 (report's choice) | 1 | **0** | 1 |

   The rows that Chromium alone fails in M1, M9, M10 and M17 are its tree rows. M12b, a selector that no element matches, stopped the file from loading, and M12c replaces it. **Repeated in the three engines:** all of them. Each of the implementer's seven witnesses has its counterpart above (M1, M2, M3, M5, M6, M7, M8), and each fails in the three engines, M7 in the two that emulate forced colours. **Read from the implementer's Chromium record only:** none. M3 is a `focusin` listener that selects the focused tab, not the implementer's `onKeyFocus`, so its count differs from the report's witness 3. The survivors are reviewer-3 (M11a–c) and reviewer-4 (M18 and M19 in Firefox).

3. **T9's settle** (`d5c109b93`). The ripple's `::before` changes `opacity` and `background-color` through a 15ms `linear` transition (`core/animations/ripple/styles/main.styles.css`), and `settleAnimations` finishes running animations under the tab. `observe` reads only that `::before` and the label, so the press wave on `::after`, which the settle also finishes, isn't read. A [probe](probes/review-settle.spec.browser.test.ts.txt) repeats the primary variant's hovered, Tab-focused and pressed rows, active and inactive, with no animation finished, and reads them after 250ms of real time. All six pass in each engine, with the tokens' values ([transcript](checks/probes.txt)). So the end state that the settle jumps to is the one that the engine reaches by itself. With the settle in place, M12a and M12c fail the four rows of their state in each engine. The settle shortens a 15ms wait and can't make a wrong colour or opacity pass. It would hide only a transition that never ends, and no row or contract asks about that.

4. **The indicator after its container is rendered again** ([probe](probes/review-replay.browser.test.ts.txt), [transcript](checks/probes.txt)): reviewer-1.

5. **Scroll position and scrollbars** ([probe](probes/review-scroll.browser.test.ts.txt), [transcript](checks/scroll-probe.txt)). `scrollLeft = 10.4` on a scrollable bar reads 10 in Chromium and WebKit and 10.399999618530273 in Firefox. The bar is 48px tall with a `clientHeight` of 48 in each engine, unmutated and with M11c: reviewer-3 and reviewer-4.

6. **Code read against the plan's rows.** The panel's rendering is a custom state given by the container, and the parent writes no style or attribute on a child. The indicator keeps its box while hidden (`visibility`), so the order in which a page deselects and selects doesn't change the motion's start. The motion's start is read before the scroll, from boxes in the same bar. `hidden` on a tab is covered by `core/hidden.browser.test.ts`, which lists every runtime entry. The documentation page and the stories say what the elements do.

## Findings

### reviewer-1 (A) — the indicator replays its last motion when its container is rendered again

- **Current behaviour.** The motion is a CSS animation that the custom state `indicator-motion` or `indicator-motion-again` turns on, and the state stays on after the motion ends (`TabCore.ts`, `moveIndicatorFrom`; `styles/tab/main.styles.css`). An element whose box comes back after `display: none` starts its CSS animations again. So each time the selected tab's container is rendered again, its indicator runs the last motion again, from `--_from-x` and `--_from-scale`, which the tab measured against the layout of that earlier selection.
- **Evidence.** In the probe, the third tab is selected after the first and the motion is finished. Then:
  - **secondary tabs in a primary tab's panel, after the primary selection leaves and returns:** the indicator has a running animation, and its left edge is at 78.8px in Chromium, 82.9px in Firefox and 74.9px in WebKit, against 624px at rest. That is the plan's _Placement_ and the page's second level of tabs, and the shown panel is the only one that has a box;
  - **the container set to `display: none` and back:** the same in Chromium (140.6px against 502.3px) and WebKit (142.1px against 502.3px). Firefox doesn't restart it.
- **Why it is a problem.** `RD-160` property 8: the indicator moves _"when the page selects another item of a container that had a selected item"_, and _"the first selection draws the indicator in place"_. Here it moves with no selection at all, from a place that may no longer be the former tab's. Each return to the primary tab shows the secondary indicator sliding in from the wrong side.
- **Required property.** The indicator moves only when the page changes the selection. A container that is rendered again draws its selected tab's indicator in place.

### reviewer-2 (A, routed to the architect) — the focus ring covers the selected tab's indicator

- **Current behaviour.** The ring is an outline of `focus.indicator.thickness` (3px) at `focus.indicator.outline.offset` (−3px). So it covers the three pixels inside the tab's edge, at the bottom too. The primary indicator is 3px tall at the tab's bottom, so on a focused, selected tab the ring covers it entirely, with the divider below it.
- **Evidence.** In #714's V5 image, under _Colours, sizes and shapes_, rows 45–47 are `#576245`, the ring's colour, at x = 108, 200 and 298 alike. No pixel of the indicator's colour remains ([check](checks/visual.txt)). In V8, under forced colours, rows 45–47 are `#37336d` where the ring is alone and `#04003a` where the indicator lies under it. That two-shade difference inside the ring is the only mark of the selected tab, since the four labels share one colour.
- **Why it is a problem.** Property 7 places the ring inside the tab, following its shape, and the tokens give its offset. Property 10 says that in forced colours _"the selected item's indicator and the divider stay visible"_. On a focused, selected tab, the two properties can't both hold as drawn. The plan sent the ring's place to the owner's judgement in V1 and V5, and says that the tokens govern. It didn't name the covered indicator, or property 10. The pass held V5, V6 and V8 on the same reading.
- **Required property.** The architect decides whether property 10, and the indicator of property 7, hold while the selected tab has the focus ring. If they do, the selected tab's indicator stays visible beside the ring in both modes.

### reviewer-3 (B) — T11's row for _no scrollbar_ can't fail

- **Current behaviour.** _"should scroll a scrollable bar along its inline axis, with no scrollbar, the first tab at its leading edge"_ (`tabs.spec.browser.test.ts`) reads that the bar's height and `clientHeight` are the container's height. The plan says the row _"fails with a scrollbar that takes block size"_.
- **Evidence.** With `scrollbar-width: none`, the `::-webkit-scrollbar` rule or both removed (M11a, M11b, M11c), the row passes in Chromium, Firefox and WebKit. With both removed, the bar is 48px tall with a `clientHeight` of 48 in each engine. No headless engine here draws a scrollbar that takes block size.
- **Why it is a problem.** `RD-160` property 7: _"the bar scrolls along its inline axis and draws no scrollbar"_. No row fails when either rule, or both, is lost, so a regression of the property in a browser with classic scrollbars reaches consumers unseen.
- **Required property.** A row on the scrollbar fails, in at least one engine of the gate, when the bar draws one.

### reviewer-4 (C) — the scroll's rounding is explained by a reason that doesn't hold in Firefox

- **Current behaviour.** `useTabsBehavior`'s comment says that _"the engine rounds a scroll position to whole pixels, so the shift is rounded away from the item's edges"_. The report says the same.
- **Evidence.** Firefox keeps `scrollLeft = 10.4` as 10.399999618530273. M18 and M19, the shifts unrounded, fail T13's row in Chromium and WebKit and pass in Firefox, which needs no rounding.
- **Why it is a problem.** A mutation that a row catches in two engines and not in the third needs a reason in the row or the contract. The comment gives one that is true of two engines. No consumer sees a difference.
- **Required property.** The comment, or the row, names the engines that round.

### reviewer-5 (C) — the pull request and the report describe a state before #714

- **Current behaviour.** #713's description says: _"The visual rows have no baselines yet: this pull request needs `record-baselines`."_ The report's _Not done_ says that V1 to V8 have none and that the pull request needs the label. Its last section names `ee2260f30`'s run, not `verify`'s state on `d5c109b93`.
- **Why it is a problem.** The plan's _Work_ 7 asks for `verify`'s state on the head, and the owner reads the description when he merges. #714 exists and holds the nine images.
- **Required property.** The record names #714 and `verify`'s state on the head that it reports.

## Scope

**Covered:** T1 to T17 against the rows and the source; the mutations above in the three engines; the T9 settle; the indicator's restart; scroll rounding and scrollbars; `verify`'s `chromium`, `firefox` and `webkit` jobs; the nine images of #714, through the `baselines` pass, with the three held images viewed and read pixel by pixel here, and all nine compared with the head's captures.

**Not covered:** Firefox's and WebKit's accessibility trees, which the plan reads only through the reflection getters and axe; a screen reader; the Storybook page in a browser; the size reading, which wasn't repeated; the plan's ruling on the host's name, which is the architect's and is `RF-94`'s (#148); the page's figures, which neither the pass nor this review opened.

## Handoff

- **Reviewed:** `d5c109b93`. `verify` run 48900349124: `chromium` failed on the nine visual rows only, and `firefox` and `webkit` passed. The affected files pass in the three engines.
- **#714:** approved as the pass read it, with V5, V6 and V8 dependent on reviewer-2's answer.
- **Next:** reviewer-1, reviewer-3, reviewer-4 and reviewer-5 go to the implementer. reviewer-2 goes to the architect, for property 7 and property 10 on a focused, selected tab. Merging #714 gives #713 a new head, on which `verify` must pass before acceptance.
