# #732, the site's seed picker (S6): feature proof

**Files read at `aaecb81b7`**, the head of `repo/site-picker-1` and of #732, from `origin`, in slot e with a detached head. The last commit that changes more than records is `b57e8b4a5`, whose only changes are `.plan/` files, and the last that changes source is `faa96e827`. Written by the reviewer on 2026-12-13, on the coordinator's task for #174.

**Governing records:** [`repo:RD-170`](../../decisions/RD-170.md) and its [plan](../../site-picker-1/site-picker-plan.md), rows PK1 to PK12, witnesses and _Engines_; [`repo:RD-49`](../../decisions/RD-49.md) as `RD-170` amends it; [`repo:RD-48`](../../decisions/RD-48.md), [`repo:RD-109`](../../decisions/RD-109.md) and [`repo:RD-139`](../../decisions/RD-139.md); the implementer's [report](../../site-picker-1/site-picker-report.md) and its `checks/`. PK12 and `RD-170` property 9 are left to S4 by the decision, and this review doesn't read them.

**Verdict: not accepted at `aaecb81b7`.** `verify` fails in WebKit, on PK10, and two findings of tier A stand.

- **`reviewer-1`, tier A:** in WebKit, a swatch that an arrow key focuses has no focus ring. PK10 fails in CI's `webkit` job and locally.
- **`reviewer-2`, tier A:** the head script applies an entry that lacks two roles when one key names both, joined by a comma. It also sets a property whose name has a comma. That breaks `RD-170` property 5 in the three engines.
- **`reviewer-3`, tier C:** removing the site's return of focus on Escape fails PK3 in Chromium only. Firefox's and WebKit's popovers return focus themselves, and neither the row nor the record says so.
- **Everything else holds.** PK1 to PK11 are present and observe what the plan's table says. The affected files pass unmutated in Chromium. Each plan witness, and three of the review's four mutations, fail their rows in the three engines. No baselines proposal exists, and none is owed.

## Scope

- **Read:** the diff from `origin/main` to `aaecb81b7`, which is `packages/site`'s `astro.config.ts`, `package.json`, `chrome/chrome.ts`, `layouts/Page.astro`, `pages/schemes.json.ts`, `picker/`, `theme/apply-stored-theme.ts`, `theme/scheme-switch.ts`, `theme/schemes.ts`, `theme/seeds.ts` and `tests/rows/picker.node.test.ts`, with the record changes to `RD-49`, `RD-109`, `RD-139`, `RD-170`, the site plan and the landing plan. Also the implementer's `checks/`: `witnesses.ts` and its output, `rows-chromium.txt`, `measure.txt`, `variant-witness.txt` and `s6-readings.txt` §1 and §2. Also `mx-connected-button-group`'s and `mx-switch`'s sources, as far as the picker uses them.
- **Ran,** in slot e at `aaecb81b7`, one engine at a time, with nothing else running:
  - **unmutated, in Chromium:** `picker.node.test.ts`, 33 passed, and then the site's whole suite, 12 files and 329 rows passed. That covers the files that test the changed source: `Page.astro` and `scheme-switch.ts` are read by `chrome`, `scheme`, `snapshot` and `output` ([transcript](checks/unmutated-chromium.txt));
  - **unmutated, in WebKit,** `picker.node.test.ts` alone, to reproduce CI's failure: 32 passed and 1 failed ([transcript](checks/unmutated-webkit.txt));
  - **fifteen mutations in the three engines,** the implementer's eleven witnesses and the review's R1 to R4 ([script](probes/mutations.ts.txt); [Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt), [WebKit](checks/mutations-webkit.txt));
  - **probes P1 to P10 in the three engines** ([probe](probes/review-probe.node.test.ts.txt), [second probe](probes/review-probe-2.node.test.ts.txt), [readings](checks/probes.txt)).
- **From CI:** `verify` run [49043117228](https://github.com/ausginer/material-x/actions/runs/49043117228) on `aaecb81b7`, the head ([readings](checks/ci-verify.txt)).
- **Not read:**
  - **The engines' own accessibility trees.** Playwright's `getByRole` computes its own tree. P4 finds the dialog named _Recolour this page_, the radio group _Seed colour_ and the switch _Dark_ in the three engines. It finds no group named _Scheme_ in any engine, because the group's role comes from `ElementInternals`, which that computation doesn't read. The name _Scheme_ isn't a property of `RD-170`.
  - **PK11's mechanism.** The plan names no witness for PK11, and this review adds none. PK11's three rows pass in Chromium, Firefox and WebKit.
  - **The measurement,** read as recorded in [`measure.txt`](../../site-picker-1/checks/measure.txt).
  - **Material's colour pages,** which the plan doesn't read either. PK1 holds the variant witness.

## `verify`

**Failed on `aaecb81b7`, on one row:** run [49043117228](https://github.com/ausginer/material-x/actions/runs/49043117228). `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium` and `firefox` passed. `records` and `deploy` were skipped.

- **`firefox`:** 257 files passed and 1 was skipped, `axe.browser.test.ts`, which skips itself in Firefox. Every file of the site passed, `picker.node.test.ts` with 33 rows among them. So the affected files pass unmutated in Firefox.
- **`webkit`:** 255 files passed, 2 were skipped and 1 failed. The failure is `picker.node.test.ts`, PK10's _"should draw a focus ring on an element that is not clipped"_. The other site files passed. The local run reproduces it ([`reviewer-1`](#in-webkit-a-swatch-that-an-arrow-key-focuses-has-no-focus-ring-reviewer-1-tier-a)).

## Rows

PK1 to PK11 are in `picker.node.test.ts`, and each observes what the plan's table says:

- **PK1** reads `schemes.json` from the build: twelve keys, the export's roles in light and dark, `#rrggbb` values, Green _Tonal spot_ equal to the export role by role, and the version that the head's script carries. The implementer's witness reports _Tonal spot_ with specification `2021` as exact, with 0 of 98 values different, so the owner has no question under `RD-49` property 4.
- **PK2** looks for two names of the library's colours, which a minifier keeps, in every built `.js`, `.html` and `.css` file. It also reads the server's requests and the definitions of the picker's elements before a press.
- **PK3 to PK10** drive the built site in the engine of the project. PK7 reads the body's background at its first animation frame and the root's `--md-sys-color-surface` when the parser inserts the body.
- **PK4's variant** reads the group's `value`, which the picker sets. P2 reads each member as well. When the popover opens, the member whose `value` is the group's is `checked` and matches `:state(checked)`, and the others don't, with no entry and with a stored Violet _Vibrant_, in the three engines.

## Mutations

All fifteen are repeated in Chromium, Firefox and WebKit. Each is written into the source, the site is built, the plan's row group runs, and the file is restored. The number of rows that fail:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| a fourth variant, Content, generated as the starting one | PK1 | 1 | 1 | 1 |
| the picker's module imported at the top of `chrome.ts` | PK2 | 2 | 2 | 2 |
| the library imported into the picker's script | PK2 | 1 | 1 | 1 |
| the focus not moved on opening | PK3 | 1 | 1 | 1 |
| the stored entry written but not applied to the root | PK5 | 1 | 1 | 1 |
| the starting selection stored like any other | PK6 | 1 | 1 | 1 |
| the entry applied by a script that runs after parsing | PK7 | 1 | 1 | 1 |
| the entry's style placed where `theme.css` overrides it | PK7 | 1 | 1 | 1 |
| the head script writes the stored values without checking them | PK8 | 4 | 4 | 4 |
| the popover's _Dark_ switch with a state of its own | PK9 | 1 | 1 | 1 |
| the focus ring drawn on the clipped element | PK10 | 1 | 1 | 1, also failed unmutated |
| R1: Escape returns no focus to the palette icon | PK3 | 1 | **0** | **0** |
| R2: the icon's press reads the popover's state at `click` rather than at `pointerdown` | PK3 | 1 | 1 | 1 |
| R3: `aria-expanded` not updated on `toggle` | PK3 | 1 | 1 | 1 |
| R4: the picker ignores the stored selection | PK4 | 1 | 1 | 1 |

- **The first eleven are the plan's witnesses,** with the implementer's edits. The plan names a witness for every row except PK4 and PK11, so no mutation is read from the implementer's record alone.
- **R1 to R3** are mechanisms that engines implement differently: the popover's focus on closing, light dismiss before the invoker's `click`, and `toggle`. **R4** is PK4's, which has no plan witness.
- **"the focus not moved on opening"** fails one row in each engine, where the implementer's record has two in Chromium. The row that sees the focus on opening fails. The Escape row passes, because the press has left focus on the icon.
- **PK10's witness in WebKit** proves nothing, because the row fails there unmutated.
- **R1 survives in Firefox and WebKit,** which is `reviewer-3`.

## Findings

### In WebKit, a swatch that an arrow key focuses has no focus ring: `reviewer-1`, tier A

- **Current behavior.** The ring is `.swatch:has(:focus-visible)`'s outline on the label. In WebKit, a radio that an arrow key focuses doesn't match `:focus-visible`, so the newly selected swatch has no ring:
  - opened by a press: on opening the green swatch has no ring, which is right after a pointer. After ArrowRight, blue is focused and checked, with `:focus-visible` false and the label's `outline-style` `none`. Tab and then Shift+Tab bring the ring back;
  - opened from the keyboard, with Enter on the focused palette icon: green has its ring on opening. After ArrowRight, blue has none.

  Chromium and Firefox show the ring after the arrow key in both cases (P7).

- **The cause is the engine's, not the site's code.** On a page with no site code, a native radio group reached by Tab matches `:focus-visible` in the three engines. After ArrowRight it still matches in Chromium and Firefox, and doesn't in WebKit (P10).
- **Why it is a problem.** PK10 and `RD-170` property 8, with `RD-110` property 5: _"With keyboard focus, an arrow key selects the next swatch and recolours the page, and the focused swatch has a visible focus ring outside its clipped outline."_ A WebKit visitor who moves through the seeds with the arrow keys can't see which swatch has focus. The row fails, so `verify` fails, and the unit can't be accepted.
- **Evidence.** CI's `webkit` job: `expected { focusVisible: false, … } to deeply equal { focusVisible: true, … }`, with the label's `outlineStyle` `none` ([readings](checks/ci-verify.txt)). The local run reproduces it in WebKit ([transcript](checks/unmutated-webkit.txt)). P7 and P10 are in [`probes.txt`](checks/probes.txt).
- **Required property.** In the three engines, a swatch that has keyboard focus after an arrow key has a visible focus ring outside its clipped outline. A swatch that a pointer focuses keeps having none.
- **Routing.** This is the implementer's. `RD-170` property 8 requires the seeds to be _"a native radio group"_. If the ring can't be shown in WebKit with that group, the conflict is a contract question for the architect.

### The head script applies an entry that lacks two roles when one key names both: `reviewer-2`, tier A

- **Current behavior.** `applyStoredTheme` checks the entry's names with `Object.keys(colors).join() !== roles`, where `roles` is the build's role list joined by commas. A key that holds a comma stands for two roles in that comparison. Consider an entry with the build's version and the colours of Blue _Vibrant_, whose first two roles, `primary` and `surface-tint`, are replaced by one key `"primary,surface-tint"` with a valid pair. In Chromium, Firefox and WebKit, it is:
  - kept in `localStorage`;
  - applied as 48 properties on the root, where the build has 49 roles, with `--md-sys-color-primary` and `--md-sys-color-surface-tint` left at the default theme's values;
  - written as a property named `--md-sys-color-primary,surface-tint` on the root's style (P1).
- **Why it is a problem.** `RD-170` property 5: the head script _"writes only custom properties named `--md-sys-color-` followed by lowercase words joined by hyphens"_, and _"an entry with another version, a missing role, or any other name or value is removed whole, and the page has the default theme"_. PK8 asks the same of an entry with a missing role. The page shows a mix of the picked scheme and the default, and the picker then shows the starting selection. Such an entry comes only from another writer of the origin's storage, which is the case that property 5 exists for (`RD-170`, _Why_, _The stored theme is data_). The values are still checked colours, so no CSS text reaches the page.
- **Evidence.** P1 in [`probes.txt`](checks/probes.txt): `"entryKept":true,"rolesSetOnRoot":48,"rolesInBuild":49,"missing":["primary","surface-tint"],"oddNames":["--md-sys-color-primary,surface-tint"]`, identical in the three engines. PK8's _"a missing role"_ entry deletes a key, so the row doesn't reach this case.
- **Required property.** The head script applies an entry only when its names are exactly the build's roles, one per key. It removes any other entry whole, and the page has the default theme. PK8 observes an entry like this one.

### Removing the site's return of focus on Escape fails PK3 in Chromium only: `reviewer-3`, tier C

- **Current behavior.** R1 removes `palette.focus()` from the popover's `toggle` listener. PK3's _"should close on Escape and return focus to the palette icon"_ then fails in Chromium and passes in Firefox and WebKit. In those two engines the popover returns focus itself. P8 shows it: a plain `popover="auto"` that is shown while the icon has focus, and then given focus inside, returns focus to the icon on Escape in the three engines. In the row's flow, where a press loads the module and the popover is shown afterwards, Chromium leaves focus elsewhere without the site's call.
- **Why it is a problem.** [Engines in development and in review](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review): _"A mutation that a row catches in one engine and not in another is a finding, unless the row or the contract says why."_ Neither the row, the plan's C-readings nor the report says why. The plan lists the question as not read: _"Whether each engine's popover returns focus to an invoker that a script names. PK3 reads the result."_ The behavior is right in the three engines, so the consequence is the record's.
- **Evidence.** R1's lines in the [Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt) and [WebKit](checks/mutations-webkit.txt) transcripts, and P8 in [`probes.txt`](checks/probes.txt).
- **Required property.** The record says why PK3's Escape row witnesses the site's return of focus in Chromium alone.

## The implementer's three points for the architect

- **The picker adopts its CSS itself, with `?inline`.** This is consistent with `RD-170` property 4: no page that isn't recoloured has the styles. The sheet is pushed onto `document.adoptedStyleSheets`, so material-x's document sheet stays, as [accessibility.md](../../../.agents/docs/accessibility.md) requires (`repo:RD-153` property 8). Its selectors are global classes, `.controls`, `.seeds`, `.swatch`, `.shape`, `.dark`, `.selection` and `.picker`. In the built site each occurs only inside the picker's template and popover: once a page for the first five and `.picker`, and four times a page for `.swatch` and `.shape`, across 85 pages. No finding.
- **The selected swatch also shows the board's `check` icon.** The board has it: [`s6-readings.txt`](../../site-picker-1/checks/s6-readings.txt) §1 reads _"rotated by 40deg when selected, with a white "check" icon"_. `RD-170` property 8 neither names nor excludes it. No finding.
- **The head script carries the role list.** Property 5's check needs the build's roles, and the report measures the script at 746 B gzipped, against 173 B before. No record sets a limit for it. No finding about its size. How the list is compared is `reviewer-2`.

## Baselines

**No proposal exists at `aaecb81b7`, and none is owed.** The unit adds no visual row, and the site has none. It changes no fixture or style that a material-x visual row reads, and #732 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

`reviewer-1` and `reviewer-2` return to the implementer on this branch. `reviewer-1` goes to the architect only if `RD-170` property 8's native radio group can't show the ring in WebKit. `reviewer-3` is the record's, and the implementer or the architect can answer it with a reading. A recheck reads the remediation, repeats its mutations in the three engines, and reads `verify` on the new head.
