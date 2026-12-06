# The landing site's generator unit S1 (#569): recheck of the remediation

**Files were read at:** `0e6172d7c` (`repo/site-1`, slot `f`, detached, clean). **Diff reviewed:** `650838eaa..0e6172d7c`. The [feature proof](feature-proof-claude.md) was committed at `650838eaa`. Since then:

- `58f0dd2e5` records the architect's ruling on the feature proof's finding 3: `RD-139` property 4 binds each element of the chrome, and the plan's G5 measures each one at 599px, 700px and 1280px on `/components/` and at 1280px on Home, with five new witnesses.
- `006980240` remediates findings 1, 2 and 4 to 7.
- `0e6172d7c` remediates finding 3.

**Records read at `161c56cf9`.** That commit came after `0e6172d7c` and is `[noci]`. It records `RD-141`, the owner's ruling that the rail is collapsed on every page, and `RD-142`, the collapsed item's label. It amends G3 and G5. This recheck reviews `0e6172d7c` against the plan as it stood before `161c56cf9` ([After this head](#after-this-head)).

**Governing records:** the [site plan](../../site-1/site-plan.md)'s _Unit S1_, with G5 and its witnesses as amended at `58f0dd2e5`; [`repo:RD-139`](../../decisions/RD-139.md), with property 4's ruling of 2026-12-06; [`repo:RD-138`](../../decisions/RD-138.md). The implementer's [report](../../site-1/s1-report.md), §_Remediation of the feature proof_, and its [witnesses](../../site-1/checks/s1-remediation-witnesses.txt).

**Lens:** a recheck of what the remediation changed, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The remediation changes `chrome.styles.css`, `search-entry.ts`, `Page.astro`, and the chrome, scheme and search row files and `tests/support/site.ts`. So the affected files are the site's five test files. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/), with the prefix `recheck-`.

**Verdict: accepted at `0e6172d7c`.** The feature proof's seven findings are resolved. `verify` run 47691686647 on `0e6172d7c` passes, and the site's five files pass in its `chromium`, `firefox` and `webkit` jobs. Each of the 24 mutations fails its row in each of the three engines. This recheck has no new finding. The owner merges #569, because its new private package's `"version": "0.0.0"` trips the reserved-path check. The owner's rulings recorded at `161c56cf9` change G3, G5 and the rail's expansion after this head. Those changes need their own check.

## Scope

**Covered.**

- Each source and test change in `650838eaa..0e6172d7c`, against the feature proof's seven findings, `RD-139` properties 4, 6, 7 and 9, and the plan's G5, G6 and G8.
- **Unmutated, Chromium, slot `f`:** the site's 5 files, `Test Files 5 passed (5)`, `Tests 100 passed (100)`. Another session's vitest run in slot `c` was running at the same time, and it can affect only timing.
- **24 mutations in Chromium, Firefox and WebKit,** one engine at a time ([`recheck-mutations.txt`](checks/recheck-mutations.txt), [below](#mutations)).
- **A probe in the three engines** against the unmutated build ([`recheck-probe.ts`](checks/recheck-probe.ts), [`recheck-probe.txt`](checks/recheck-probe.txt)):
  - property 4's boxes, by G5's own measure, on all six pages at nine widths;
  - the code font;
  - each engine's own `navigator.platform` and the shortcut that each entry point declares;
  - what `waitForFonts()`'s first poll reads after `goto`, with scripts disabled.
- **CI:** `verify` run 47691686647, a `pull_request` run on `0e6172d7c`, succeeded ([`recheck-ci.txt`](checks/recheck-ci.txt)).

**Not covered.**

- **Visual.** That is CI's, and S1 has no visual row.
- **macOS and real Safari.** The rows and this recheck exercise the Apple path by setting `navigator.platform`. No run is on an Apple host.
- **The unchanged parts.** G1, G2's output clause, G13 and `output.node.test.ts` are unchanged since the feature proof. G2-router and the G13 mutations from the implementer's Chromium record stand.
- **`161c56cf9`'s rulings** ([After this head](#after-this-head)).

## CI on the head

Run 47691686647 on `0e6172d7c`: every job passes, and `verify` succeeds ([`recheck-ci.txt`](checks/recheck-ci.txt)).

| Job        | `chrome` | `scheme` | `search` | `output` | `gates`       |
| ---------- | -------- | -------- | -------- | -------- | ------------- |
| `chromium` | 73 ✓     | 7 ✓      | 13 ✓     | 2 ✓      | 5 ✓           |
| `firefox`  | 73 ✓     | 7 ✓      | 13 ✓     | 2 ✓      | Chromium only |
| `webkit`   | 73 ✓     | 7 ✓      | 13 ✓     | 2 ✓      | Chromium only |

The `firefox` job completes, and `chrome.node.test.ts` takes 20 s there. In the feature proof's run, that file never reported.

## The feature proof's findings

| Finding | Status | Evidence |
| --- | --- | --- |
| 1: WebKit takes the Apple path on Linux | **Resolved** | `search-entry.ts` reads `navigator.platform`, which is `Linux x86_64` in the three engines here ([probe](checks/recheck-probe.txt)). The search file passes in CI's `webkit` job. G8-useragent, which restores the user-agent test, fails G8 in all three engines. |
| 2: Firefox's scripts-off tests hang | **Resolved** | `waitForFonts()` polls `document.fonts.status`. The chrome file passes in CI's `firefox` job. In the probe's 60 scripts-off loads, the first poll never read `loaded` while a face was still loading: every load that read `loaded` already had all 6 faces loaded. |
| 3: the chrome's elements don't keep their boxes | **Resolved** | The probe applies G5's measure to all six pages at 360, 599, 600, 700, 839, 840, 1000, 1280 and 1600px. In each engine, 882 displayed parts are checked, and none moves by more than 1px. The five witnesses that the plan names fail G5 in the three engines, and so do the reserved boxes and two reviewer mutations. |
| 4: G6 passes with the choice applied after parsing | **Resolved** | G6's third test fails with the head's script as `type="module"`, and with the script moved to the end of the body, in the three engines. |
| 5: no row exercises ⌘K | **Resolved** | G8 opens the view with Meta+K and not with Control+K on `MacIntel`, and reads both declarations on each platform. |
| 6: the compact button declares `Control+K` on Apple | **Resolved** | `search-entry.ts` sets the compact button's `aria-keyshortcuts` too. G8-compact fails G8 in the three engines. |
| 7: code isn't in Roboto Mono | **Resolved** | The stub's `<code>` computes `"Roboto Mono", monospace`, and the face loads in the three engines ([probe](checks/recheck-probe.txt)). No row reads it ([observations](#observations-that-arent-findings)). |

## Findings

**None.** The recheck found no defect in `650838eaa..0e6172d7c`, and no mutation that a row catches in one engine and not in another.

## Observations that aren't findings

- **No row reads the code's font.** The plan has no row for `RD-139` property 7, as the implementer's report says. The feature proof's finding 7 asked for the property, not for a row, and the property now holds. Whether property 7 owes a row is the architect's call.
- **G5's measured widths are samples.** The probe found property 4 held at every page and width it tried. So the four sampled cases don't hide a shift at 600px, 839px or 840px, or on the other stubs and `404.html`.
- **The site's undefined styles copy material-x's metrics,** such as the rail item's 96×64 and 220×56 and the FAB's 56px. The ruling of 2026-12-06 leaves the method to the implementer and accepts this coupling. G5 is what tells when the two diverge, and `RD-142` property 3 already names one such change.
- **G6's third test relies on a `MutationObserver` callback running before the parser's deferred scripts.** The three engines agree. The test fails both a deferred script and a script at the end of the body, and passes the head's script.

## Mutations

Each mutation was applied to `packages/site/src`, the row's file run with `-t` on its row, one engine at a time, and the sources restored ([`recheck-mutate.mjs`](checks/recheck-mutate.mjs), [`recheck-run-mutations.sh`](checks/recheck-run-mutations.sh), [`recheck-mutations.txt`](checks/recheck-mutations.txt)). The remediation changed the CSS and the row files of every browser row, so the feature proof's 13 mutations are repeated. They are joined by the remediation's 8 witnesses and 3 of the reviewer's own.

**Repeated in the three engines:** all 24. Each removes a required property's mechanism, or works through layout, focus, first paint or platform detection, which engines implement differently.

| Mutation | Row | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| G3-media: `width < 600px` → `width < 1px` | G3 | fails 4 | fails 4 | fails 4 |
| G4-selected: no `selected` in the HTML | G4 | fails 8 | fails 8 | fails 8 |
| G5-boxes: the undefined rail's 96px and 220px removed | G5 | fails 3 | fails 3 | fails 3 |
| G5-rail-width: the undefined rail's width `auto` (the plan's _reserved boxes_) | G5 | fails 3 | fails 3 | fails 3 |
| G5-rail-item: one rail item's box | G5 | fails 3 | fails 3 | fails 3 |
| G5-bar-item: one bar item's box | G5 | fails 1 | fails 1 | fails 1 |
| G5-fab: the rail's FAB's box | G5 | fails 3 | fails 3 | fails 3 |
| G5-logo: the logo `inline` | G5 | fails 4 | fails 4 | fails 4 |
| G5-trail-control: the switch's box | G5 | fails 4 | fails 4 | fails 4 |
| G5-trail-none (reviewer's): the trailing controls `display: none`, as at `01e2963e8` | G5 | fails 4 | fails 4 | fails 4 |
| G5-fab-expanded (reviewer's): the expanded rail's FAB not extended | G5 | fails 1 | fails 1 | fails 1 |
| G6-inline: the head's script removed | G6 | fails 2 | fails 2 | fails 2 |
| G6-deferred: the head's script as `type="module"` | G6 | fails 1 | fails 1 | fails 1 |
| G6-body-end (reviewer's): the head's script at the end of the body | G6 | fails 1 | fails 2 | fails 1 |
| G7-removal: the match with the system stored | G7 | fails 1 | fails 1 | fails 1 |
| G2-pagefind: results imported at load | G2 | fails 1 | fails 1 | fails 1 |
| G8-focus: no focus on close | G8 | fails 1 | fails 1 | fails 1 |
| G8-shortcut: no keydown listener | G8 | fails 3 | fails 3 | fails 3 |
| G8-useragent: the platform from the user agent | G8 | fails 2 | fails 2 | fails 3 |
| G8-compact: no `Meta+K` on the compact button | G8 | fails 1 | fails 1 | fails 1 |
| G9-body: `data-pagefind-body` on `<body>` | G9 | fails 1 | fails 1 | fails 1 |
| G10-enter: Enter doesn't navigate | G10 | fails 1 | fails 1 | fails 1 |
| G11-anchor: no `position-anchor` | G11 | fails 1 | fails 1 | fails 1 |
| G12-decoded: decoded excerpt by `innerHTML` | G12 | fails 1 | fails 1 | fails 1 |

**Counts that differ between engines** fail the same row for a reason that the row explains. In Firefox, G6-body-end fails the first-frame test too: Firefox's first frame with the body's background comes before the script at the end of the body runs, and in the other two engines it doesn't. With G8-useragent, WebKit fails the three tests that run on `Linux x86_64` (the Ctrl+K opening, Escape's focus and the declarations), because its user agent says Macintosh. Chromium and Firefox fail the two `MacIntel` tests, because their user agents say Linux.

**Read from the implementer's Chromium record:** G2-router and G13-astro-option, G13-astro-glob and G13-astro-check, as in the feature proof. Their files are unchanged, and engines don't apply to them.

## After this head

`161c56cf9` records `RD-141` and `RD-142` and amends G3, G5 and their witnesses. The coordinator relayed that an implementer will change S1 after this head. The changes cover:

- **G3,** whose 840px and 1280px clauses become a collapsed rail with its FAB not extended on every page;
- **G5 at 1280px on `/components/`,** which measures a collapsed rail. G5 drops Home at 1280px;
- **the rail's expansion code,** `src/chrome/rail-expansion.ts`, and the expanded rail's undefined styles, which G5-boxes, G5-rail-width and G5-fab-expanded mutate.

This recheck accepts `0e6172d7c` as it stands. The change needs its own check: G3's new witness and the G5 witnesses against a collapsed rail.

## Routing

- **Owner:** #569 at `0e6172d7c` is accepted, and `verify` passes there. The owner merges it, because of the reserved-path check on `"version": "0.0.0"`. If `RD-141`'s implementation lands on #569 before the merge, the accepted head is no longer the PR's head.
- **Architect:** whether `RD-139` property 7 owes a row ([observations](#observations-that-arent-findings)). This isn't a finding.
- **No finding outlives the branch.**
