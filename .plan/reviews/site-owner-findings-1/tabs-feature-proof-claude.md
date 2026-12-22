# #884 (Closes #852), a component page's tabs: feature proof

**Files read at `0fd5ca6d1`**, the head of `repo/site-tabs-1` and of #884, in slot e. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#852](https://github.com/ausginer/material-x/issues/852) r0, read with `node .scripts/finding.ts 852`, with decisions at `c246f4efe`. [`RD-190`](../../decisions/RD-190.md), all eight properties. Between `c246f4efe` and the head, `.plan/decisions/` changes only in `RD-190`'s status sentence. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s point 1 and unit 3. The implementer's [report](../../site-owner-findings-1/tabs-report.md), its [transcript](../../site-owner-findings-1/checks/tabs-mutations.txt) and [mutations](../../site-owner-findings-1/probes/tabs-mutations.js.txt).

**Verdict: not accepted at `0fd5ca6d1`.** One finding of tier A and two of tier C.

- **`reviewer-1` (A):** while the page's entry is held, or after it fails, the tab drawn as selected stays _Playground_, whatever section is shown. In the three engines.
- The eight properties otherwise hold in Chromium, Firefox and WebKit. Of the 17 mutations below, 16 fail #852's rows in one or more engines. M11 is equivalent, as the report says. Where a row catches a mutation in only some engines, the source gives the reason.
- The adapted rows still read what they read.
- `verify` passed on this head.

## Scope

- **Read:** the diff `c246f4efe..0fd5ca6d1`. Its source is `section-bar.ts`, `components-entry.ts`, `[name].astro` and `components.styles.css` in `packages/site/src`. Its rows are CC4 and the adapted rows in `components.node.test.ts`, G2 in `output.node.test.ts` and #850's in `spec-page.node.test.ts`. Also #852 r0, `RD-190`, the plan, the report and its records, and the pull request's description.
- **From CI:** `verify` run [50616846884](https://github.com/ausginer/material-x/actions/runs/50616846884) on `0fd5ca6d1` passed. `records` and `deploy` were skipped. In its `firefox` and `webkit` jobs, `components.node.test.ts` passes with 149 rows, `spec-page.node.test.ts` with 63 and `output.node.test.ts` with 2 ([readings](checks/tabs-probes.txt), at the start).
- **The affected files** are the three test files that the unit changes, and the site's rows, because they load the component pages that the unit changes.
- **Ran locally,** one engine at a time:
  - **Chromium, unmutated:** the site's whole suite, 19 files and 678 of 678 rows.
  - **CC4, unmutated, in the three engines:** 19 of 19 in each, as the baseline of the mutations ([transcript](checks/tabs-mutations.txt), B0).
  - **17 mutations in the three engines** ([transcript](checks/tabs-mutations.txt), [runner and mutations](probes/tabs-mutations.js.txt)). Each ran on one `astro build` of the mutated head. CC4 then ran against that build through the site's row projects with the global setup removed.
  - **Probes of my own in the three engines** ([readings](checks/tabs-probes.txt), [probe](probes/tabs-probe.ts.txt)), the implementer's [`tabs-hidden-variants`](../../site-owner-findings-1/probes/tabs-hidden-variants.ts.txt) in the three engines, a corrected copy of it ([probe](probes/tabs-hidden-variants-fixed.ts.txt)), and a [screenshot](checks/tabs-refused-press-chromium.png) in Chromium.
- **The machine was shared** with another slot's Vitest run. No row timed out, and each failure under a mutation is an assertion of the row.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** Safari, a screen reader's speech, a touch press, and a real network's timing. The held and refused scripts are Playwright routes.

## What had to hold

| Property of `RD-190` | Reading |
| --- | --- |
| 1. One section is shown, that of the selected tab, and _Playground_ when the address names none. The selected tab alone has `aria-current` | **Holds for `aria-current` and `selected`,** in each press, Back, load and address-change row. M3 fails 12 rows in each engine. **The drawing doesn't follow while the entry is held or has failed:** `reviewer-1`. |
| 2. A press shows its section in place, and the tabs don't move, also to a shorter section | **Holds.** The press and Back rows read the tabs' place. My probe puts the tabs right under the top bar, the highest place from which they can be pressed, and presses Tokens, Accessibility, Playground and Accessibility on Buttons and Divider at 1280px, 840px and 412px. The tabs stay at 64px in each engine. M1 and M2 fail in each engine. |
| 3. Each section has its address. Back and Forward and a new tab show its section | **Holds.** M4 and M5 fail in each engine. M6 fails in Chromium alone: see `reviewer-2`. |
| 4. An address that names a section or an element in one shows it, on a load and on a change, with no other section drawn first | **Holds.** M7, M7b, M8 and M14 fail in each engine. M9 fails in Chromium and WebKit, and M10 in Firefox and WebKit: see `reviewer-2`. |
| 5. A switch changes nothing else | **Holds.** M11b and M12 fail in each engine. My probe reads every instance of the 27 pages after a press, against a load of its address, in each engine: see _Read, no finding_. |
| 6. Without scripts and in print, every section | **Holds.** M13 fails both rows in each engine. |
| 7. No entry needed to change the section | **Holds for the section.** M14 fails 10 rows in each engine. The tab's drawing is `reviewer-1`. |
| 8. The HTML holds every section, and search as before | **Holds.** M15 fails 11 rows in each engine. The search rows pass in Chromium locally and in CI's three engines. |

**#852's witness** is CC4's 19 rows. Their readings match the issue's list, and a repair that only hides the sections (M1) and one that relies on `:target` alone (M7) fail them in each engine, as the issue asks.

## Mutations

**Repeated in the three engines:** all of them. Each removes the mechanism of a property, or works on scrolling, history, `:target` or custom element timing, which engines implement differently. M11 was called equivalent by the report. M7b and M11b are the implementer's second pass. The implementer's runs were made on `section-bar.ts` before its last edit, so mine are at the head.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: no `min-block-size`, a repair that only hides the sections | press, Back | the same | the same |
| M2: the press follows the link | press, Back, press held, press refused | the same | the same |
| M3: `aria-current` stays on a tab | 12 rows: press, Back, new tab, six loads, address change, press held and refused | the same | the same |
| M4: no `popstate` or `hashchange` listener | Back, playground, address change | the same | the same |
| M5: a press with a modifier key is cancelled too | new tab | the same | the same |
| M6: `scrollRestoration` stays `auto` | Back | **none** | **none** |
| M7: `:target` alone | 12 rows: press, six loads, both parts, press held and refused, instances | 6 rows: press, both parts, press held and refused, instances | 13 rows: as Chromium, and Back |
| M7b: `:target` alone while the page parses | 7 rows: five loads, both parts | both parts | 4 rows: `#accessibility-title` refused and served, both parts |
| M8: the first section as the fallback while the page parses | both parts | the same | the same |
| M9: no scroll at the end of parsing | both held loads | **none** | both held loads |
| M10: no scroll after an address change | **none** | address change | address change |
| M11: the playground rebuilt by `outerHTML` on a switch | none | none | none |
| M11b: a switch puts back the playground's instance as built | playground | the same | the same |
| M12: `.component-section:target { display: grid !important }` | instances | the same | the same |
| M13: the sections hidden in every medium | scripts disabled, print | the same | the same |
| M14: the script waits for `mx-link-tabs` | 10 rows: six loads, both parts, press held and refused | the same | the same |
| M15: the HTML has no Tokens section | 11 rows: links, press, Back, new tab, three `#tokens` loads, `#tokens` parts, press held and refused, scripts disabled | the same | the same |

**Read from the implementer's record:** none. Every mutation of the record is repeated above.

**Why the engines differ,** and why it isn't a defect of the mechanism:

- **M7 and M7b in Firefox.** Firefox matches `:target` at once on a load with the script held, as `RD-190`'s _Why_ says, so only the rows of a page that arrives in parts and the press rows catch them there.
- **M6, M9 and M10.** Each mechanism repairs one engine's behaviour, and the source says which one: `scrollRestoration` repairs Chromium's scroll on Back, the scroll at the end of parsing repairs Chromium and WebKit, and the scroll after an address change repairs Firefox and WebKit. In the other engines the mutation is equivalent, and the rows pass. The rows don't say so: `reviewer-2`.
- **M11 is equivalent,** as the report says. `outerHTML` writes the current attributes, so the subject, the code and the controls read the same.

## The adapted rows

Each still reads what it read, and each passes in Chromium locally and in CI's `firefox` and `webkit` jobs.

- **CG1 with scripts disabled** compares the page with the upgraded page with every section displayed in both, through `openState`'s `style`. Before the unit, both showed every section. The other CG1 states compare without the style.
- **CC7** at `#variants`, **CC8**, **#851's rows** and **#850's row** at `#tokens`. Each reads the elements of that section, now shown.
- **CC14** presses Variants before an instance's tab, because a locator's press needs a box. Its reading of `selected` doesn't depend on the display.
- **CC16** reads the playground at the bare address and the variants at `#variants`: the same elements as one load read before.
- **G2** adds one inline script for `components/<name>/` alone, not for `/components/`.

I also read the rows that the unit didn't adapt for a reading that a hidden section would make vacuous. CG4 reads computed fonts and text, which don't depend on the display. `pressOn` presses in the playground only. Neither is affected.

## Read, no finding

- **An element shown later is drawn as on a load (property 5), on every page.** After a press on Variants, the boxes of every element of the instances, roots included, are the same as on a load of `#variants`, on each of the 12 pages that have Variants. After a load of `#tokens` and a press on Playground, the playground's are the same as on a load at the bare address, on all 27 pages. Both hold in each engine. The exception is the indeterminate circular indicator of Progress indicators. Its boxes also differ between two loads at the same address, by up to 6px, because the endless rotation doesn't stop for the probe.
- **The implementer's off-screen reading holds, with another probe:** `reviewer-3`. With the style in the served HTML of the first load alone, a Variants section laid out off-screen at 300px, or at 0 by 0px, before the press draws every instance as a load of `#variants` does. That holds on the 8 pages with Variants that the record lists, in each engine.
- **A press on the current tab at the bare address** adds an entry at `#playground`, as a link does, and nothing moves.
- **The keyboard.** An arrow key moves the focus only, and Enter on _Variants_ shows its section with the tabs in place, in each engine.
- **Leaving the page and coming Back** to `#tokens`, with no back/forward cache in Playwright, shows Tokens with its start under the tabs (`scrollY` 545 or 546), not the place that the visitor left (425 or 426). The entry's `scrollRestoration` is `manual`. Property 4 holds, and `RD-190` sets no scroll for Back.
- **A link in an instance,** such as a navigation item's `href="#playground"` in Variants, doesn't change the section or the address.
- **Ids in the sections.** The built pages have no id in a section but its heading's, so no address names an element far into a long section. The tabs aren't sticky, so for such an element they couldn't both be in the window.

## Findings

### Local reviewer-1 — tier A — the drawn selection stays on Playground while the entry is held or has failed

- **Finding.** On a component page whose entry is held or has failed, a load of `#tokens` or a press on _Tokens_ shows the Tokens section, while the _Playground_ tab is still drawn as selected, with its indicator and its primary label.
- **Current behaviour.** The build's snapshot draws each tab from its `data-snapshot-state`: `:host([data-snapshot-state~="selected"]) .indicator{visibility:visible}`. The inline script moves `selected` and `aria-current` and leaves that attribute, so the drawing changes only when `mx-link-tab` upgrades.
- **Evidence** ([readings](checks/tabs-probes.txt), mode `drawn`, [screenshot](checks/tabs-refused-press-chromium.png)). On Buttons, the probe records the shown section and the tab whose indicator is visible in each frame.
  - **Held or refused entry:** in each engine, the load and the press show Tokens with `aria-current` on Tokens. Playground's indicator is visible in every frame after the change, 47 to 53 frames in 800ms, and still at the end.
  - **Served entry:** a load of `#tokens` from the local server draws Playground's indicator over Tokens in 5 frames in Chromium and in 2 in Firefox and WebKit, before the upgrade moves it.
  - **The screenshot,** in Chromium with the entry refused, shows _Playground_ marked and the token tables under it.
- **Why it is a problem.** `RD-190` property 1 shows _"that of the selected tab"_. Property 7 asks for a press to show the section while the script loads or after it fails, and property 4 asks the same of a load. A visitor reads the selected tab from its drawing, and here the drawing names another section than the one shown. With a failed entry this lasts for the page's life. `RD-190` accepts one cost, _Find in page_. The report lists the drawing as a limit (_"The tab's selected drawing waits for the upgrade"_), and no decision accepts it. #852's rows read `aria-current` and the attribute, as the issue words them, so they pass.
- **Required property.** From the first frame that shows a section, the tab drawn as selected is that section's tab, while the entry loads and after it fails (`RD-190` properties 1, 4 and 7). If property 1's _"selected tab"_ means the attribute alone, the drawing is a cost that the decision doesn't list, and accepting it is the architect's call.

### Local reviewer-2 — tier C — three rows catch their mutation in some engines and don't say why

- **Finding.** M6 fails only in Chromium (the Back row), M9 only in Chromium and WebKit (the two held loads), and M10 only in Firefox and WebKit (the address-change row).
- **Current behaviour.** The reason is in `section-bar.ts`'s comments and in the report: each mechanism repairs those engines. The three rows' comments name no engine.
- **Why it is a problem.** The [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) makes a mutation that a row catches in one engine and not in another a finding, unless the row or the contract says why. The rows read the properties correctly, so no consumer sees a difference.
- **Required property.** Each of the three rows says which engines need the mechanism that it guards.

### Local reviewer-3 — tier C — the off-screen reading of the record applies no mutation in Chromium

- **Finding.** [`tabs-hidden-variants.ts.txt`](../../site-owner-findings-1/probes/tabs-hidden-variants.ts.txt) adds its style from an init script with `document.documentElement.append`. In Chromium and WebKit, `documentElement` is `null` when an init script runs, so the call throws and the page isn't mutated. In Firefox the style lands, but the init script also adds it to the comparison load of `#variants` (_tabs-initcheck_ in the [readings](checks/tabs-probes.txt)).
- **Current behaviour.** [`tabs-hidden-variants.txt`](../../site-owner-findings-1/checks/tabs-hidden-variants.txt), read in Chromium, reports 0 differences for _offscreen_ and _zero_. Those runs read the unmutated page. The report rests its _"Two mutations read nothing"_ on it.
- **Why it is a problem.** The cited reading doesn't apply the condition that it names. Its conclusion holds by the corrected probe of this proof, in the three engines, so no claim of the unit is wrong.
- **Required property.** The record's reading applies the condition that it names, or the record cites one that does.

## Next

`reviewer-1` is the implementer's, as a defect against `RD-190` properties 1, 4 and 7. If its repair needs a change to `mx-link-tab` or to the snapshot, or if the drawing is to be accepted as a cost, that is the architect's call. `reviewer-2` and `reviewer-3` are the implementer's. The recheck reads `reviewer-1` in the three engines, with a row and a mutation that removes its mechanism. `verify` passed on `0fd5ca6d1`.
