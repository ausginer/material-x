# #612, the site serializes each element's upgraded root into its pages: recheck

**Files read at `e67207a78`**, the head of `material-x/prerender-links-1` and of #612, from `origin`, detached in slot f. Core was rebuilt there first. The remediation read is `a0cea2de3..e67207a78` outside `.plan`, the branch's own commits: `f8bbafcca`, `2d65e0f82` and `e67207a78`. The merges of `main` are outside it.

Written by the reviewer on 2026-12-07.

**Governing records:**

- #570, with decisions at `932a639ab`: [`repo:RD-143`](../../decisions/RD-143.md) as amended a fourth time.
- The [feature proof](feature-proof-claude.md) at `c29a72e34` and its four findings.
- The architect's [three rulings](../../prerender-links-1/review-ruling.md): at `d93d4b8b1`, `845478f3f` and `932a639ab`.
- The implementer's [report](../../prerender-links-1/prerender-links-report.md), its three remediation sections.

**Verdict: accepted at `e67207a78`.** The four findings are resolved, and every item that the three rulings owe is in the code, the rows or the report.

- **`verify` run [47923016161](https://github.com/ausginer/material-x/actions/runs/47923016161) on `e67207a78` passed** ([CI](checks/recheck-ci.txt)).
  - In `firefox` and `webkit`, the site's six row files ran in their engine and passed. `firefox` counts the #622 row as its expected failure.
  - `chromium` passed its eight. `static` passed, the site's lint included.
- **#612 changes `.github/workflows/verify.yml`,** so the owner merges it (`AGENTS.md`, and the first ruling).
- **#622's expectation is owed a change once #626 is on `main`** ([below](#the-622-expectation-and-626)).

## The findings

### `reviewer-1`: resolved

- **The change.** `verify.yml`'s `firefox` and `webkit` jobs install Chromium through `.github/actions/browser` with `engine: chromium`, after their own engine and before their tests.
- **The run.** Each job's log shows that step. Each job ran `chrome`, `snapshot`, `search`, `snapshot-fixture`, `output` and `scheme` under `rows/site/<engine>`, and passed them.
- **The required property holds:** both jobs build the site with its snapshot and run the site's rows in their engine.

### `reviewer-2`: resolved as ruled

The first ruling found the behaviour pre-existing (`RF-33`) and registered it as #622, outside #570.

- **PL-4's focus row as ruled.** The row focuses a `<button>` appended outside the host. It reads `isCleared`: the document's focus on that button, and the root's `null`. Then it calls `host.focus()`.
- **The navigation item's row is `it.fails` in Firefox,** and its title ends _"…, and fails in Firefox (#622)"_. The other two link elements' rows stay plain.
- **D1, read again with the new row** (table below):
  - Chromium and WebKit fail the navigation item's row.
  - In Firefox, no row fails. Under the expected failure, the row can't tell D1 from #622, as the report says.
  - The PL-2 build rows on `shadowrootdelegatesfocus` catch D1 in the build, which runs only in Chromium.
  - The ruling accepts this, so the engine difference isn't a finding.

### `reviewer-3`: resolved

- **The code follows the second and third rulings.**
  - `serialize` prepends each root's `<style>`s.
  - `splice` writes `:not(:defined){transition:none}` before each page's `</head>`, beside the `@property` rules, on every page.
  - `useShadowDOM`'s focus restore skips the root's `<style>`s when it counts the focused element's place.
  - `readAnimations` reads the document and every root. `compareWithUpgraded` and `defineAndRead` expect no animation on the page that hasn't upgraded.
  - `readArrivalAnimations` serves a page cut after each host's start tag and each root's first child.
  - `refuseOtherOrigins` covers every page that the snapshot's rows open. That is `openState`, which opens PL-1's to PL-4's and PL-7's pages, `readArrivalAnimations`, and the build rows' recording page. No row file opens a page another way.
- **The required property holds.** PL-3's and PL-4's rows pass on every run on correct code, in each engine, and read a page that has settled:
  - the implementer ran the two snapshot row files six times each in Chromium and Firefox with the refusal, and all passed;
  - this recheck ran them twice in each of Chromium, Firefox and WebKit, and all passed;
  - `verify` ran them once in each engine, and all passed.

  No row waits out the roots' animations. The rows expect none, as the second ruling requires.

### `reviewer-4`: resolved

The six fixture pages have the empty line after their import. `verify`'s `static` ran `@ydinjs/site:lint` and passed. The report corrects its claim about `.astro` files: oxlint reads them, and ESLint ignores them.

## The rulings' owed items

| Ruling, item | Where it is |
| --- | --- |
| First, 1: the focus row focuses an outside element, and reads that neither host nor anchor is focused | `rows/snapshot.node.test.ts`, PL-4 |
| First, 2: the navigation item's row fails in Firefox, titled with #622 | the same row, `it.fails` when `ENGINE === 'firefox'` |
| First, 3: the report gives the change, D1 in three engines and the expected failure | report, _`reviewer-2`: PL-4's focus row_ |
| Second, 1 and 2: the styles first, and the rule in `<head>` | `page.ts`, `snapshot.ts` |
| Second, 3: PL-2's third row, PL-3's and PL-4's animation reads, the page that arrives in parts, PL-7's rule row | `snapshot.node.test.ts` (build), the two engine files, `support/snapshot.ts` |
| Second, 4: the witnesses, with their engines | report, _Witnesses_, and the table below |
| Second, 5: six runs each in Chromium and Firefox | report, _The runs_ |
| Second, 6: `RD-143`'s fourth amendment says _"**Implemented** by #612"_ | `RD-143.md`, line 11 |
| Third, 1: every page that the rows open refuses other origins | `refuseOtherOrigins`, as above |
| Third, 2: the reading with and without the refusal, and the markers left out still fail PL-3 | report, _The reading_: 0 of 120 and 0 of 60 with it, and 19 PL-3 rows fail per engine |
| Third, 3 and 4: six runs each, and the report | report, _The runs_ |

## Readings

[Script](probes/recheck-mutate.py), [transcript](checks/recheck-mutations.txt). Each state ran the two per-engine snapshot row files in each engine. In Chromium, the build rows of `tests/snapshot.node.test.ts` ran too: 127 rows there, against 97 in the other two engines.

| State | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated, run 1 | 127 passed | 96 passed, the #622 row as expected | 97 passed |
| unmutated, run 2 | the same | the same | the same |
| S1: each root's `<style>`s after its nodes | PL-2's third row on the site and the fixture; both arrival rows; PL-3 `/contexts/` off | both arrival rows; PL-4 `/contexts/` with the containers first | both arrival rows |
| S2: no rule on undefined elements | PL-7's two rule rows; the `/contexts/` arrival row; other build rows that read what the snapshot adds | the `/` arrival row | the `/contexts/` arrival row |
| D1: no `shadowrootdelegatesfocus` | PL-2's two build rows on the attribute; PL-4's navigation item | none: the #622 expectation | PL-4's navigation item |
| F4: the focus restore counts the leading `<style>`s | PL-4's three focus rows; core's new row | the link button's and the link FAB's focus rows; core's new row | PL-4's three focus rows; core's new row |

- **Unmutated, in Chromium:** the site's `rows` project passed 230 rows in 8 files, and core's `useShadowDOM.browser.test.ts` passed 7.
- **S1 fails the arrival rows in every engine.** It also brings back `reviewer-3`'s symptoms in Chromium and Firefox.
- **S2 is caught in every engine, though by a different arrival row in each.**
  - The report read it in Chromium only, and wrote that in Firefox both arrival rows pass without the rule. Here, Firefox failed the `/` row. WebKit, which the report left to CI, failed `/contexts/`.
  - Without the rule, each engine failed an arrival row in this run. Which page showed it differs between engines and from the report's run, and I didn't read why.
  - That is a difference of reading between two runs, not a defect.
- **F4 fails the focus rows in every engine,** and core's row too. In Firefox, the #622 expectation covers the navigation item.

## The #622 expectation and #626

#626, which makes `mx-navigation-item` forward `focus()` (#622), is open at this recheck and is being armed.

- At `e67207a78`, the navigation item's row is `it.fails` in Firefox, titled with #622.
- Once #626 is on `main`, the row passes in Firefox, and `it.fails` then fails it. So #612 owes a merge of `main` that makes the row plain in Firefox and drops _"and fails in Firefox (#622)"_ from its title.
- That merge's head then needs `verify` again.

## Scope

- **Covered:**
  - The four findings and the three rulings' owed items.
  - The remediation's code: `page.ts`, `snapshot.ts`, `useShadowDOM.ts`, `support/snapshot.ts`, `support/serve.ts`, the three row files and `chrome.node.test.ts`'s G3 and G5.
  - `verify` on the head.
  - Four mutations, unmutated runs in three engines, and the site's rows and core's rows in Chromium.
- **Not covered:**
  - The refusal's reading, which the third ruling makes the witness. It is taken from the report.
  - PL-5's size bench. The report's core +29 B wasn't re-measured.
  - Safari.
  - The material-x changes that the merges of `main` brought, which their own pull requests reviewed.
