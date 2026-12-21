# The docked and floating toolbars — recheck

**Files were read at:** `ab26575f9` (`material-x/toolbars-1`, slot `h`, clean, equal to `origin`), the head of #897. It is `65753f7b9` plus the eight images of proposal #898, which the owner merged. I ran every local check at `65753f7b9`, which has the same sources and rows, and read CI at `ab26575f9`. **Diff reviewed:** `7403ad6d5`, the [feature proof](feature-proof-claude.md)'s record, to `ab26575f9`. **Requested by** the coordinator.

**Governing records:** `repo:RD-198` and `repo:RD-199`, unchanged since the feature proof. The [plan](../../toolbars-1/toolbars-plan.md)'s _Rulings on the feature proof (2026-12-20)_ at `9c2ac2008`. The [report](../../toolbars-1/toolbars-report.md)'s _Remediation of the feature proof_ and _The rulings on the feature proof_, with `checks/feature-proof-remediation.txt` and `checks/feature-proof-rulings.txt`.

**Lens:** recheck of what the remediation and the rulings changed. Each claim comes from my own reading or run, or from the CI run that I cite. The commands and outputs are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt). I changed nothing that I committed in the tree. Each mutation was restored, and `git status` was clean after each one.

**Verdict: not accepted.** `reviewer-1`, `reviewer-2` and `reviewer-3` are closed, each in the engines that show it. The change for `reviewer-4` follows `RD-199` property 4, but it breaks #217's row for `mx-floating-toolbar` in all three engines (`recheck-1`, tier B). `verify` `50672642070` on `ab26575f9` fails on that row alone, one in each engine job. V1 to V7 now pass in `chromium`, and T7 passes in `firefox` and `webkit`.

## Scope

**Covered.**

- The source and row diff from `7403ad6d5`: both link buttons, `toolbar/styles/floating/tokens.ts`, `button-colors.ts`, `toolbar.browser.test.ts`'s new T13 rows, and `default-keywords.browser.test.ts`'s T15 cases.
- The rulings, against `reviewer-3` and `reviewer-4`, and the plan's two corrected sentences.
- Locally in Chromium: the affected files, unmutated, 84 files.
- Locally in Chromium, Firefox and WebKit:
  - the toolbar, default-keywords, parent–child and forced-colors files, unmutated;
  - `private-properties.browser.test.ts`;
  - eight mutations: the old link sources, T7 unsettled, the colour properties not declared, T15's four, and the colour sets back on the host;
  - a probe of which colour properties reach the FAB and a default-slot button ([`probes/recheck-fab-slot-reach.browser.test.ts.txt`](probes/recheck-fab-slot-reach.browser.test.ts.txt)).
- CI's `verify` `50672642070` on `ab26575f9`: every job, and the failing rows.
- #898's images on the head: identical to the recorded commit `55aed5489` that the feature proof's `baselines` pass approved.

**Not covered.**

- What the feature proof covered and the remediation didn't change. That includes its 16 mutations, apart from the colour mutation, which I repeated as T7's detector.
- The link buttons' size, which the report doesn't measure again. CI's `measurements` job passes.
- Format, lint and typecheck: CI's `static` job passes.

## Engines

**From CI** (`verify` `50672642070`, head `ab26575f9`, conclusion failure). `static`, `docs` and `measurements` pass.

- **`chromium`:** 1 failed and 14447 passed. The eight toolbar visual rows now pass.
- **`firefox`:** 1 failed and 11555 passed.
- **`webkit`:** 1 failed and 11312 passed.

The one failure in each job is `private-properties.browser.test.ts`'s row for `mx-floating-toolbar` (`recheck-1`). Every other affected file passes in each engine job: `toolbar/`, `default-keywords`, the button family's, the FAB's and the groups'. CI's run `50672162860` on `65753f7b9` was cancelled when `ab26575f9` was pushed.

**Locally, Chromium, unmutated.** 84 files: 1 failed and 4565 passed. The failure is the same private-properties row.

**Mutations repeated in the three engines.** Each one fails the same rows in each engine, except for `reviewer-2`'s timing, which shows only in Firefox and WebKit.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The link buttons' sources at `7403ad6d5` | 4: the new T13 rows | same 4 | same 4 |
| T7's `enter()` ends with one `nextFrame()` | 0 | 7 focused rows | 8 focused rows |
| No button or FAB colour properties declared | 50 | same 50 | same 50 |
| The docked colour set on `:host([color])` | 1: T15 docked `color` | same | same |
| `[arrangement]` for `centered` | 1: T15 `arrangement` | same | same |
| The floating colour set on `:host([color]) .host` | 1: T15 floating `color` | same | same |
| `[layout]` for `vertical` in the floating sheet | 1: T15 `layout` | same | same |
| The floating colour sets on the host, as at `181811b1e` | 2: the probe's rows only | same | same |

The controls, unmutated, pass in each engine: Chromium 440, Firefox 437 with 3 skipped, and WebKit 222 with 218 skipped. In WebKit those are the forced-colors suite. In Firefox and WebKit they are also Chromium's tree rows.

## The findings

### reviewer-1: closed

Both link buttons keep the last tab stop that their parent gives them, while they are disabled too, and they write it whenever they are enabled. The new T13 rows cover `mx-link-button` and `mx-link-icon-button` in each toolbar, with Tab from a button before the link. They pass in each engine, and they fail with the sources at `7403ad6d5` in each engine. Outside a toolbar, a link's tab stop is `true` and enabling writes no `tabindex`, as `useDisableableLinkable` did before. The link buttons' own files pass in Chromium locally and in CI's three jobs.

### reviewer-2: closed

`enter()` ends with `settleAnimations(button)`. T7 passes in each engine locally and in CI. With one `nextFrame()` again, the focused rows fail in Firefox and WebKit, as the feature proof found, and not in Chromium. With the colour properties not declared, T7 and T6 still fail 50 rows in each engine, so the settled rows still detect a missing property.

### reviewer-3: closed

The architect ruled that the unit owes the rows (T15). `default-keywords.browser.test.ts` has the four cases in the suite's shape, and they pass in each engine. Each of T15's four mutations fails its own case and no other row of the suite, in Chromium, Firefox and WebKit. That repeats the report's Chromium readings.

### reviewer-4: closed, with a regression (`recheck-1`)

The architect ruled that the code follows `RD-199` property 4. `floating/tokens.ts` now renders the standard set on `.host` and the vibrant one on `:host([color='vibrant']) .host`.

- **What it fixes.** In each engine, the FAB in the `fab` slot no longer has `--_toolbar-icon-color` or `--_toolbar-button-container-color`, and a default-slot button has both. With the sets back on the host, the FAB has them again, and only the probe's two rows fail.
- **What the rows read.** T1 to T8 pass in each engine, as before. No row is owed, as the ruling says.
- **The regression.** The container's own colour moved with the set (`recheck-1`).

## Findings

### recheck-1

**`mx-floating-toolbar` reads `--_container-color` without declaring it on `:host`, and #217's row fails in all three engines.**

- **Tier:** B. `verify` fails on the head, and the instrument behind #217 reports the floating toolbar. By reading, no consumer sees a different element: `.host` declares `--_container-color` unconditionally, so an ancestor's value never reaches what `.host` reads.
- **Current behaviour:** `toolbar/styles/floating/tokens.ts` renders the whole colour set on `.host`, the container's `container.color` included. `floating/main.styles.css` reads `var(--_container-color)` on `.host`, and no `:host` rule declares that property. `tests/private-properties.browser.test.ts` requires each element to declare on its host, unconditionally, every private custom property that its stylesheets read (#217). Its row for `mx-floating-toolbar` reads `['--_container-color']`.
- **Why it is a problem:** the row fails in Chromium, Firefox and WebKit, locally and in CI, so `verify` can't pass. The ruling says the floating toolbar declares _"its colour set on its `container`: the buttons' `--_toolbar-` properties and the container's colour"_. #217's rule asks for the container's colour on the host. The ruling's wording and the suite's rule can't both hold as they are written.
- **Evidence:** CI job logs `firefox`, `webkit` and `chromium` of `50672642070`. Sections 1, 2 and 5 of the checks. With the colour sets rendered on the host again, the row passes in Chromium.
- **Required property:** the floating toolbar meets #217's rule, or the suite records why this element is an exception. The buttons' `--_toolbar-` properties stay off the `fab` slot, as the ruling on `reviewer-4` requires.
- **Routed to** the architect first, because the ruling names the container's colour. Then the implementer.

## Next

The architect rules on `recheck-1`, and the implementer applies the ruling. A recheck then reads `recheck-1` and `verify` on the new head. Nothing else is open in this recheck's scope.
