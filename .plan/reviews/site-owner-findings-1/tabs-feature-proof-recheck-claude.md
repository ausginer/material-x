# #884 (Closes #852), a component page's tabs: recheck of the feature proof

**Files read at `23b89037d`**, the head of `repo/site-tabs-1` and of #884, in slot e. The repair `0fd5ca6d1..23b89037d` is read against `reviewer-1` to `reviewer-3` of the [feature proof](tabs-feature-proof-claude.md) at `0fd5ca6d1`, and against what the repair adds. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#852](https://github.com/ausginer/material-x/issues/852) r2, read with `node .scripts/finding.ts 852 r2`, with decisions at `b0d7b24db`: [`RD-190`](../../decisions/RD-190.md), all eight properties, [`RD-200`](../../decisions/RD-200.md) properties 1 and 2, and [`RD-201`](../../decisions/RD-201.md) properties 1 and 2, which replace the last sentence of `RD-200` property 2. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _Unit 3's ruling_ and _Unit 3's second ruling_. The implementer's [report](../../site-owner-findings-1/tabs-report.md): _Remediation of the feature proof_ and _`RD-200` and `RD-201`: the repair_, with [its mutations](../../site-owner-findings-1/checks/tabs-rd200-mutations.txt). Between `b0d7b24db` and the head, `.plan/decisions/` changes only in `RD-200`'s and `RD-201`'s status sentences, which name #884.

**Verdict: not accepted at `23b89037d`.** One finding of tier A and one of tier C, both added by the repair. `verify` hasn't run on this head, because #884 conflicts with `main`.

- **`reviewer-1` is repaired for what it found.** With the entry held, refused or served, a load of `#tokens` or `#accessibility-title`, a press, Back, Forward and an address change draw as selected the tab of the section shown, in Chromium, Firefox and WebKit. MA, which removes the marker's write, fails 14 rows in each engine.
- **`recheck-1` (A):** in Chromium, the repair's `opacity: 0` rule can stay applied after the Playground section starts to draw. While the HTML stalls after the section's first child, the page draws _Playground_ with no tabs. #852 r2's row of a press on _Tokens_ with the script held failed this way once in the unmutated Chromium suite.
- **`recheck-2` (C):** the record says that the loads in parts catch MC in each engine. In this run, no load in parts caught MC in Chromium.
- **`reviewer-2` and `reviewer-3` are repaired.**
- The inline script writes only what `RD-200` property 2 and `RD-201` allow, in each engine.

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-1`: Chromium draws the Playground section without the tabs while the HTML stalls in it | A | the implementer's |
| `recheck-2`: the record says the loads in parts catch MC in each engine, and in Chromium they didn't | C | the implementer's |

## Scope

- **Read:** the diff `0fd5ca6d1..23b89037d`. Its source is `section-bar.ts`, `[name].astro` and `components.styles.css` in `packages/site/src`, and its rows are CC4's in `components.node.test.ts`. Also #852 r2, `RD-200`, `RD-201`, the plan's two rulings, the report's sections named above, and its readings and probes.
- **From CI:** none. `verify` has no run on `23b89037d`. GitHub reports #884 as `CONFLICTING`, so no `pull_request` run starts. `git merge-tree` with `origin/main` at `a886982d7` conflicts in `packages/site/src/components/components-entry.ts` and `.plan/site-owner-findings-1/site-owner-findings-plan.md`. The last `verify` run on the branch is [50628039316](https://github.com/ausginer/material-x/actions/runs/50628039316) on `b0d7b24db`, which changes only records. Its source is `21dcde649`'s, without the repair.
- **The affected files** are `components.node.test.ts`, which the repair changes, and the site's rows, because they load the component pages that the repair changes.
- **Ran locally,** one engine at a time:
  - **Chromium, unmutated:** the site's whole suite through its own config and global setup, 697 of 698 rows. The failure is `recheck-1` ([readings](checks/tabs-recheck-probes.txt), at the start).
  - **CC4, unmutated, in the three engines:** 39 of 39 in each, as the mutations' baseline ([transcript](checks/tabs-recheck-mutations.txt), B0).
  - **8 mutations in the three engines:** the implementer's 7, and MG of mine ([transcript](checks/tabs-recheck-mutations.txt)). They ran with the implementer's runner, on one `astro build` of the mutated head each.
  - **Probes of my own in the three engines** ([readings](checks/tabs-recheck-probes.txt), [probe](probes/tabs-recheck-probe.ts.txt)), and a [screenshot](checks/tabs-recheck-bar-hidden-chromium.png) in Chromium. The site was then built again from the head.
- **The machine was shared.** The runs started after another slot's Firefox probe had ended. No row timed out, and each failure under a mutation is an assertion of the row.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the repair changes no file of `material-x`. Nothing was inspected.
- **Not covered:** Safari, a screen reader, a touch press, and a real network's timing. The held and refused scripts are Playwright routes, and the pauses come from the rows' server, which sends a page in parts.

## What had to hold

| What | Reading |
| --- | --- |
| `RD-200` property 1: the tab drawn as selected is the tab of the section shown, in each frame, before and after the upgrade | **Holds for loads of a section after the first, and for presses, Back, Forward and address changes,** with the entry held, refused and served, in each engine. CC4's 14 drawn-tab rows pass, and MA fails all 14 in each engine. My probe reads presses on _Tokens_ and _Accessibility_, Back twice, Forward, and changes to `#variants`, `#accessibility-title` and `#no-such-id`. No frame draws another tab than the section's ([readings](checks/tabs-recheck-probes.txt), _history_). **It doesn't hold in Chromium for the Playground section while the HTML stalls inside it:** `recheck-1`. |
| `RD-200` property 2: the script writes only a tab's `selected`, its `aria-current` and the `selected` state in the marker, keeping the marker's other states, and no style or box | **Holds.** With the entry held, a document-wide observer records the attribute writes of every load, press, Back and address change ([readings](checks/tabs-recheck-probes.txt), _writes_). They are `selected`, `aria-current` and `data-snapshot-state` on `mx-link-tab`s that haven't upgraded, in each engine. The marker changes only by `selected`, and keeps `tabs-scrollable has-default`. With the entry served, a press writes no marker on an upgraded tab. The script's other write is the text of the section's `<style>`, which is `RD-190`'s mechanism and was there before. The `opacity` rule is in the site's stylesheet, and the script doesn't write it. |
| `RD-201` property 1: at an address without a fragment the script changes nothing in the tabs; at an id in no section the tabs are as built once the page is parsed | **Holds.** At the bare address no attribute changes value: `aria-current` is set to the `true` it has, and the marker isn't written. The row of the bare address and the 4 rows of `#no-such-id` pass, and MB fails those 4 in each engine. `#picker`, an id outside the sections, ends as built in each engine. |
| `RD-201` property 2: while no parsed element has the address's id, the script may take the selection off every tab | **Holds.** In each engine, `#no-such-id` and `#picker` draw no section and no tab until the page is parsed, then _Playground_ and its tab. MC fails in each engine, by rows that differ by run: `recheck-2`. |
| #852 r2's witness | **Present, and it reads what the issue lists,** with one gap. The issue names a pause after the tabs and one inside the named section. Under the `opacity` rule the bar isn't drawn at the first pause, so that pause reads no selection: `recheck-2`. |
| `reviewer-2` | **Repaired.** The Back row, the held loads and the address-change row say, in their comments, which engines need the mechanism that M6, M9 and M10 remove. The assertions are unchanged. |
| `reviewer-3` | **Repaired.** The record's [probe](../../site-owner-findings-1/probes/tabs-hidden-variants.ts.txt) puts its style in the first load's served HTML, reports `display block` with it, and reports no style on the comparison load. [Its reading](../../site-owner-findings-1/checks/tabs-hidden-variants.txt) is in the three engines. I read the probe and the reading and didn't run them again. |

## Mutations

**Repeated in the three engines:** all of them. Each removes a mechanism of `RD-200` or `RD-201` or works on parsing, `:has()`, observer timing or custom element timing, which engines implement differently. ME survived in the implementer's run. MG is mine: the marker keeps `selected` on a tab that is no longer current.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MA: no marker write | 14 drawn-tab rows | the same | the same |
| MB: every tab unselected at an id in no section once parsed | the 4 rows of `#no-such-id` | the same | the same |
| MC: the tabs as built while the element isn't parsed | 1: `#accessibility-title` whole, refused | 3: `#accessibility-title` in parts held and refused, whole served | 2: `#accessibility-title` whole held, in parts refused |
| MD: no `opacity` rule before the script | 6: every load in parts | 9: loads whole and in parts | 6: every load in parts |
| ME: the section shown before the script selects its tab | none | none | none |
| MF: no observer | 4: `#accessibility-title` in parts held, refused and served, and the press with the script held | 3: `#accessibility-title` in parts | the same as Firefox |
| M8: the first section as the fallback while the page parses | 2: `#tokens` in parts held, as two rows | 4: `#tokens` in parts | 1: `#tokens` in parts held, the older row |
| MG: the marker keeps `selected` on a former tab | 19 | 19 | 19 |

**Read from the implementer's record:** none. Every mutation of the record is repeated above.

- **The counts differ from the implementer's** for MC, MD, MF and M8, as the rows' comment says they may: whether an engine draws a frame while the page parses changes the rows that catch these mutations. Each mutation but ME fails one or more rows in each engine in both runs.
- **MF's press row in Chromium** reads a load at the bare address, which MF doesn't change. Its failure is likely `recheck-1`'s frame.
- **ME survives in each engine, here as in the implementer's run.** Under ME the section shows when its element arrives, and the observer selects its tab in a microtask. No engine drew a frame between the two. ME's mechanism shows the section and selects its tab in one write, so that no frame depends on that order. No finding.

## Read, no finding

- **An id outside the sections,** `#picker` at the page's end: the tabs stay unselected until the page is parsed, after the element is parsed too. `RD-201` property 2 allows that for an id in no section until the page is parsed.
- **An id in the first section,** `#playground-title` in parts, draws no tab while the heading isn't parsed, then _Playground_ with its tab, in each engine.
- **A load of `#tokens` in parts** draws in Firefox 16 frames with no section and _Tokens_ marked. `RD-200` property 1 allows the address's tab in a frame that draws no section, and the rows allow it too.

## Findings

### Local recheck-1 — tier A — Chromium draws the Playground section without the tabs while the HTML stalls in it

- **Finding.** At an address whose section is _Playground_ (no fragment, `#playground` or `#playground-title`), with the entry held or served, Chromium draws the start of the Playground section and doesn't draw the tabs, for as long as the HTML stalls after the section's first child.
- **Current behaviour.** `components.styles.css` gives `.section-bar:not(:has(+ style + script + *))` `opacity: 0`. Once the section's start tag is parsed, the bar matches `:has(+ style + script + *)` (`matches()` is `true`), but Chromium keeps its computed `opacity` at `0` until the parser inserts the section's next child. Firefox and WebKit draw the bar from the section's start.
- **Evidence** ([readings](checks/tabs-recheck-probes.txt), [screenshot](checks/tabs-recheck-bar-hidden-chromium.png), [probe](probes/tabs-recheck-probe.ts.txt)):
  - **The witness, unmutated.** In the site's Chromium suite, CC4's row _"should draw as selected only the tab of the section shown in each frame of a press on Tokens, with the script held"_ failed on one frame of its load at the bare address: `{ loading: true, shown: ["playground"], current: ["#playground"], drawn: [] }`. B0's three CC4 runs passed. Of 40 bare loads one at a time, none had such a frame, and of 60 loads six at a time, 2 did, each with `opacity "0"` and `matches true`.
  - **With one pause of 400ms after the Playground heading:** in Chromium, 23 or 24 frames show _Playground_ with the bar at `opacity 0`, at the bare address, at `#playground` and at `#playground-title`, held and served. Firefox and WebKit draw _Playground_ with its tab in each frame. At `#tokens` and `#accessibility-title`, after the whole Playground section has been parsed, no engine has such a frame.
  - **Where it ends:** the bar is drawn when the section gets its second child, not at the section's end (_flip_).
  - **Without a script of the probe's:** with a 3s pause after the heading and nothing added to the page, Chromium reports `opacity "0"` and `matches true` before and after a screenshot. The [screenshot](checks/tabs-recheck-bar-hidden-chromium.png) shows the header card and the _Playground_ heading, and empty space where the tabs are. With a second pause after the tabs, before the script, Chromium draws the bar at the heading's pause (_stale_).
- **Why it is a problem.** `RD-200` property 1 asks for the tab of the section shown to be drawn as selected in each frame, _"however slowly the page's HTML arrives"_, and lets only a frame that draws no section draw no tab. #852 r2's witness reads the drawn tab as the indicator with opacity counted, and its row fails on such a frame. `RD-200` rejects tabs held invisible while the page loads. The `opacity` rule is there for the break between the tabs and the script, and here it outlasts that break in Chromium. The case is the commonest load, a component page at its bare address. The witness passes or fails on the head depending on when Chromium's parser yields, so CI can fail on it.
- **Required property.** In each frame that draws the Playground section, the Playground tab is drawn as selected, in Chromium as in Firefox and WebKit, however the HTML arrives (`RD-200` property 1). #852 r2's rows read such a frame in each engine whatever the parser's timing, and pass on the head. If `RD-200` property 1 places no constraint on a frame whose tabs are hidden, the witness's reading is wrong, and that call is the architect's.

### Local recheck-2 — tier C — the record says the loads in parts catch MC in each engine, and in Chromium they didn't

- **Finding.** The report's _Discrimination_ says that _"the loads in parts catch MC and MD in each engine"_. In this run, MC failed in Chromium only on the whole load of `#accessibility-title` with the script refused, and on no load in parts.
- **Current behaviour.** The loads in parts pause after the tabs and after the named element. MC's frames, which draw _Playground_ with no section shown, can come between the script and the named element. The tabs are already drawn there, and the rows have no pause there. At the pause after the tabs, the `opacity` rule doesn't draw the bar, so that pause reads no selection. Whether MC is caught depends on a frame drawn while the parser works, as for the whole loads.
- **Why it is a problem.** MC is `RD-201`'s rejected reading. Its catch rests on parser timing, and the record states a reading that this run didn't reproduce. MC still failed rows in each engine in both runs, and no consumer sees a difference.
- **Required property.** The record states which rows catch MC in each engine as the runs show it. Or a row with a pause between the script and the named element reads MC's frames in each engine.

## Next

`recheck-1` and `recheck-2` are the implementer's. If `recheck-1`'s repair needs another mechanism than `RD-200` and `RD-201` allow, or if a hidden bar is to be read as a frame that draws no tabs, that is the architect's call. #884 conflicts with `main` in `components-entry.ts` and the plan, so `verify` can't run until the branch merges `main`. The next recheck reads `recheck-1` in the three engines, with a row that reads the stall inside the Playground section and the `opacity` rule's mutation, and reads `verify` on its head.
