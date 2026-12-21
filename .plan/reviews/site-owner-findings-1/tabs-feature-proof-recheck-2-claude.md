# #884 (Closes #852), a component page's tabs: second recheck of the feature proof

**Files read at `da408b93a`**, the head of `repo/site-tabs-1` and of #884, in slot e. The repair `1d4e21d36..da408b93a` is read against `recheck-1` and `recheck-2` of the [recheck](tabs-feature-proof-recheck-claude.md) at `23b89037d`, against `RD-202`, and for the merge of `main`. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#852](https://github.com/ausginer/material-x/issues/852) r3, read with `node .scripts/finding.ts 852 r3`, with decisions at `958f7664b`: [`RD-190`](../../decisions/RD-190.md), all eight properties, [`RD-200`](../../decisions/RD-200.md) properties 1 and 2, [`RD-201`](../../decisions/RD-201.md) properties 1 and 2, and [`RD-202`](../../decisions/RD-202.md) properties 1 and 2. #852's Amendment 3. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _Unit 3's third ruling_. The implementer's [report](../../site-owner-findings-1/tabs-report.md): _The recheck's `recheck-1` and `recheck-2`, and `main` merged_ and _`RD-202`: the hold_, with [its readings](../../site-owner-findings-1/checks/tabs-rd202.txt). Between `958f7664b` and the head, `.plan/decisions/` changes only in `RD-202`'s status sentence.

**Verdict: not accepted at `da408b93a`, because `verify` failed on it.** In the `webkit` job, one row of Home timed out. The unit doesn't change Home, the same row timed out on another branch, and it passes locally in WebKit. The unit's own properties hold in Chromium, Firefox and WebKit, and no finding of tier A or B remains. The two findings of tier C are in the witness.

- **`recheck-1` is repaired.** With the HTML stalled after the Playground heading, no engine draws _Playground_ without the tabs, at the bare address, `#playground` or `#playground-title`.
- **`recheck-2` is repaired.** MC fails the three loads of `#accessibility-title` in parts in each engine.
- **`RD-202` holds.** No frame draws the tabs before the section bar's script has run, also while the HTML stalls inside the script. Without scripts and in print, the tabs are drawn. The script ends the hold by disabling the hold's sheet, which no later run enables again. At the bare address, the light DOM is the one that the build wrote.
- **The merge of `main` keeps both sides.**
- **`recheck-3` (C):** no row reads `RD-202` property 2's _"no later run of it restores the hold"_. MI, which enables the hold again on Back, Forward and an address change, passes every row in each engine.
- **`recheck-4` (C):** ME fails rows in WebKit alone, and the rows say that the loads in parts catch such a frame in each engine.

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-3`: no row reads that a later run of the script doesn't restore the hold | C | the implementer's |
| `recheck-4`: ME is caught in WebKit alone, and the rows don't say why | C | the implementer's |

## Scope

- **Read:** the diff `1d4e21d36..da408b93a` of the unit's files: `section-bar.ts`, `[name].astro`, `components.styles.css` and `components-entry.ts` in `packages/site/src`, and `components.node.test.ts`. Also the merge `cf0c8e0a3` against an automatic merge of its parents, #852 r3, `RD-202`, the plan's third ruling, and the report's two sections with their readings and runner.
- **From CI:** `verify` run [50664702353](https://github.com/ausginer/material-x/actions/runs/50664702353) on `da408b93a` failed. Its `webkit` job failed and every other job passed, except `records` and `deploy`, which were skipped.
  - **The affected files pass in both jobs.** In the `firefox` and `webkit` jobs, `components.node.test.ts` passes with 198 rows (2 skipped), `spec-page.node.test.ts` with 63, `snapshot.node.test.ts` with 63 and `output.node.test.ts` with 2.
  - **The failure is outside the unit.** In the `webkit` job, `home.node.test.ts` fails 1 of 64 rows. _HM1: should keep each section of the first screen in its place from its first frame at 320px, while the page arrives in parts_ timed out after 30s. An unhandled `ERR_HTTP_HEADERS_SENT` came from `tests/support/serve.ts` while the file ran. The branch changes neither Home nor `tests/support/` against `main`. The same row timed out in the `webkit` job of run [50648518970](https://github.com/ausginer/material-x/actions/runs/50648518970), on `repo/site-wait-paint-1`. Locally, in WebKit on the head's build, HM1's 22 rows pass.
  - **The previous run.** Run [50655145840](https://github.com/ausginer/material-x/actions/runs/50655145840), on `958f7664b`, has `cf0c8e0a3`'s source. It failed 4 drawn-tab rows of `components.node.test.ts` in WebKit, which is the case that `RD-202` rules on.
- **The affected files** are `components.node.test.ts`, which the repair changes, and the site's rows, because they load the component pages that the repair changes.
- **Ran locally,** one engine at a time, with no other slot's run going on:
  - **Chromium, unmutated:** the site's whole suite, through its own config and global setup, 771 of 771 rows.
  - **CC4, unmutated, in the three engines:** 60 of 60 in each, as the mutations' baseline ([transcript](checks/tabs-recheck2-mutations.txt), B0).
  - **13 mutations in the three engines:** the implementer's 11 and MG and MI of mine, with the implementer's runner ([transcript](checks/tabs-recheck2-mutations.txt)).
  - **Probes of my own in the three engines** ([readings](checks/tabs-recheck2-probes.txt), [probe](probes/tabs-recheck2-probe.ts.txt)). The site was then built again from the head.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the branch changes no file of `material-x` against `main`. Nothing was inspected.
- **Not covered:** Safari, a screen reader and a real network's timing. Home's recolour bar, which `RD-202` names and doesn't ask for. The held and refused scripts are Playwright routes, and the pauses come from the rows' server.

## What had to hold

| What | Reading |
| --- | --- |
| `recheck-1` | **Repaired.** One pause of 400ms after the Playground heading, at the bare address, `#playground` and `#playground-title`, with the entry held and served. No engine has a frame that shows _Playground_ with the bar hidden, and every frame with a section marks its tab ([readings](checks/tabs-recheck2-probes.txt), _inside_). With no script of the probe's and a 3s pause, the bar's opacity is `1` in each engine (_stale_). MG, `recheck-1`'s rule in place of the hold, fails 6 rows in Chromium and 6 in WebKit, and none in Firefox, which applies the relation as the parser goes, as `RD-202`'s _Why_ says. |
| `recheck-2` | **Repaired.** The loads in parts also pause after the section bar's script. MC fails the three loads of `#accessibility-title` in parts in each engine. |
| `RD-202` property 1: on screen with scripts, no frame draws the tabs before the script has run, also while the HTML stalls inside it, and the tabs keep their box. Without scripts and in print, nothing holds them | **Holds.** A pause of 1.5s in the middle of the script's text, at the bare address, `#tokens`, `#accessibility-title` and `#no-such-id`, with the entry held, refused and served: 76 to 90 frames inside the script in each engine, none of which draws the bar. Afterwards no frame marks another tab than `RD-200` property 1 names (_script_). One WebKit load at the bare address with the entry held recorded no frame inside the script, and its frames after it are right. The hold is `opacity`, so the box stays. CC4's 6 stall rows pass, and M1 fails all 6 in each engine. The rows of no scripts and of print pass, and M2 fails both in each engine. |
| `RD-202` property 2: the script ends the hold when it first runs and no later run restores it. It writes no style into a tab and no box. At the bare address, the nodes and attributes are those that the build wrote | **Holds.** After a load, a press, Back, Forward and an address change, with the entry held and served, the hold's `<style>` keeps its text, its sheet is `disabled`, and the bar's opacity is `1` in each engine (_sheet_). The script's only new write is `sheet.disabled`, which changes no node or attribute. The light DOM row passes, M3 fails it in each engine, and M3s fails the build at the snapshot. **No row reads the clause on later runs:** `recheck-3`. |
| `RD-200` and `RD-201` | **Hold, as at the last recheck,** with the rows of revision 2 passing in each engine. MA fails 16 or 17 rows, MB 4, MC 3, MF 6 and M8 2 to 4 in each engine. |
| #852 r3's witness | **Present.** The three items that name `RD-202` are CC4's 6 stall rows, the rows without scripts and in print, and the light DOM row. Each fails under its mutation as the issue says, M1, M2 and M3, in each engine. |
| The merge of `main` keeps both sides | **Holds.** Against an automatic merge of `1d4e21d36` and `a6e4a4d18`, `cf0c8e0a3` differs in four files. The plan's status names `main`'s units 1, 2 and 4 and this branch's rulings. `components-entry.ts`'s comment names `main`'s opening of the extended FABs and the inlined section bar, and keeps `main`'s `setUpUnfolding`. `components.styles.css` and `components.node.test.ts` change by the implementer's repair of `recheck-1` and the adaptation of #853's rows, as the report says. Every other file that only one side changed is that side's version. In the merge, the report and the runner also change, which is the repair's record. |

## Mutations

**Repeated in the three engines:** all of them. Each removes a mechanism of `RD-200`, `RD-201` or `RD-202`, or works on parsing, `:has()`, observer timing, media or custom element timing.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `cf0c8e0a3`'s rule alone | the 6 stall rows | the same | the same |
| M2: the hold also without scripts and in print | 2: without scripts, in print | the same | the same |
| M3: the hold ended by rewriting its text, in the built page | the light DOM row | the same | the same |
| M3s: the same in the source | the build fails at the snapshot |  |  |
| MD: no hold | 12 | 12 | 12 |
| MA: no marker write | 17 | 16 | 17 |
| MB: every tab unselected at an id in no section once parsed | the 4 rows of `#no-such-id` | the same | the same |
| MC: the tabs as built while the element isn't parsed | 3: `#accessibility-title` in parts | the same | the same |
| ME: the section shown before its tab while the element arrives | none | none | 5: `#accessibility-title` whole held, and in parts held, refused and served; `#playground-title` served |
| MF: no observer | 6: `#playground-title` and `#accessibility-title` in parts | the same | the same |
| M8: the first section as the fallback while the page parses | 4 | 4 | 2 |
| MG (mine): `recheck-1`'s rule in place of the hold | 6: the bare address and `#playground-title` in parts | none | 6: the bare address and `#tokens` in parts |
| MI (mine): Back, Forward and an address change enable the hold again | none | none | none |

**Read from the implementer's record:** none. Every mutation of the record is repeated above.

- **The counts of MA, ME and M8 differ from the implementer's by one or two rows.** As the rows' comment says, the rows that catch them depend on when an engine draws while the page parses.
- **MG differs by engine** for the reason that `RD-202`'s _Why_ gives: Firefox applies a `:has()` relation to an element that the parser adds, and Chromium and WebKit apply it only at a script's write. No finding.
- **ME and MI** are `recheck-4` and `recheck-3`.

## Findings

### Local recheck-3 — tier C — no row reads that a later run of the script doesn't restore the hold

- **Finding.** `RD-202` property 2 says _"no later run of it restores the hold"_. MI enables the hold's sheet again in `followAddress`, which runs on Back, Forward and an address change. MI passes all 60 rows in each engine.
- **Current behaviour.** The head doesn't restore the hold. My probe reads the sheet `disabled` and the bar's opacity `1` after a press, Back, Forward and an address change in each engine. The rows that read Back, Forward and the address change read `readView`'s selection and place, and not the bar's drawing. The drawn-tab rows read loads and a press only.
- **Why it is a problem.** The [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks for each required property's mechanism to be caught by a row. #852 r3's witness doesn't name this clause, so the witness is complete as the issue words it. No consumer sees a difference at this head.
- **Required property.** A row reads, after Back, Forward and an address change, that the tabs are drawn with the tab of the section shown. Or the architect rules that #852's witness doesn't owe one.

### Local recheck-4 — tier C — ME is caught in WebKit alone, and the rows don't say why

- **Finding.** ME displays the address's section when its element arrives, before the observer's callback selects its tab. It fails 5 rows in WebKit and none in Chromium or Firefox. The implementer's run reads the same: 4 rows in WebKit alone.
- **Current behaviour.** The comment above the drawn-tab rows says that the whole loads catch a frame drawn too early in some engines alone, and that _"the loads in parts, which pause after the tabs and after the named element, catch it in each"_. For ME, the loads in parts catch it in WebKit alone. The reason is in the report's _A note on the mechanism_, and in no row or decision: WebKit draws a frame after the parser adds an element and before the observer's microtask. The same comment doesn't name the pause after the script that the loads in parts now make.
- **Why it is a problem.** The [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) makes a mutation that a row catches in one engine and not in another a finding, unless the row or the contract says why. The rows read the property correctly, and no consumer sees a difference.
- **Required property.** The rows say that the section's rule stays empty until the script has found the element because WebKit can draw a frame before the observer's callback, so ME is caught in WebKit alone. The comment's account of the loads in parts matches the pauses that they make.

## Next

The coordinator reads `verify` again on `da408b93a`, or on the head that repairs `recheck-3` and `recheck-4`. Before anything is accepted, `verify` must pass there. If HM1 fails in WebKit again, that is Home's, outside this unit. `recheck-3` and `recheck-4` are the implementer's. Whether #852's witness owes `recheck-3`'s row is the architect's call. Neither finding changes the source, so a recheck of the rows' change and of `verify` closes the unit.
