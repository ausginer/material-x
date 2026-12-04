# `mx-loading-indicator` (#382, #392) — recheck

**Files were read at:** `da1c5f75f` (`material-x/loading-indicator-1`, the head of #392, detached in slot d and clean). **Diff reviewed:** `a3bbba0e5`, the [feature proof](feature-proof-claude.md)'s commit, to `da1c5f75f`.

**Governing records:**

- The feature proof's findings proof-1 to proof-6.
- #401 at revision 0, read with `node .scripts/finding.ts 401`: property 3, the loading indicator's half, which #392 carries on the owner's decision.
- `RD-84` as amended on 2026-12-01, and the [plan](../loading-indicator-plan.md)'s revisions and Q5.
- The implementer's [report](../loading-indicator-report.md) and [witnesses](../probes/checks/witnesses.txt).

The owner's answers to Q1 to Q5, and #392 carrying #401's property 3 half, aren't reopened.

**Lens:** a recheck: what the remediation changed, in the three engines. Each claim below is my own reading, or a run saved in [`checks/recheck-checks.txt`](checks/recheck-checks.txt) (§1 to §6), with the probes in [`probes/`](probes/). I repaired nothing and amended no record. Each local edit was reverted, and the tree is clean.

**Verdict: the feature proof's findings for this unit are closed, and #401's property 3 half has one defect.**

- **Closed:** proof-1 and proof-3 to proof-5. proof-6 is closed in the record and still open in the description of #392 (recheck-3).
- **recheck-1 (B), for the implementer:** WebKit fails the _turned on_ #401 row only because of the rows that run before it. Run alone, WebKit passes it, so `it.fails` reports a failure.
- **recheck-2 (B), for the architect:** the component page's Safari sentence, which is #401's prescribed wording, is broader than the behaviour.
- **CI:** `verify` run 46659748143 passed on `da1c5f75f`, the visual row included.

## Scope

**Covered:**

- The diff's source and tests: `main.styles.css`, `loading-indicator.mdx`, and the three changed test files.
- The record changes, where they bear on the findings: the report, `witnesses.txt`, `RD-84`, and the plan's revisions and Q5.
- The visual baseline.
- The nine affected files of the feature proof:
  - unmutated in Chromium, 221 rows (§1);
  - read from CI in Firefox and WebKit (§2).
- Seven mutations of what the remediation changed, in the three engines (§3).
- The two #401 rows: run alone, and without the expected failure (§4).
- Scenario A, run again in a fresh file (§5).
- The size (§6).

**Not covered:**

- The visual row's run: it is CI's, and it passed.
- Format, lint and typecheck: CI's `static` job passed.
- The feature proof's other mutations: the remediation didn't change their mechanisms, and CI passes their rows.
- Safari itself, and a real change of the system setting: the evidence is Playwright's emulation.

## The feature proof's findings

| Finding | Reading |
| --- | --- |
| proof-1, the contained shape under forced colours | **Closed.** The contained form now sets `--_active-indicator-color` on the host (`main.styles.css:15`), so the shape has one colour rule, which the forced-colours rule follows. Both forced-colours rows pass in Chromium and Firefox. WebKit skips them, and the row says why. Putting back the defect's contained `::before` rule fails the contained row in Chromium and Firefox (§3 `defect-back`). |
| proof-3, the 1.5 px tolerance | **Closed.** `TOLERANCE` is `Math.SQRT1_2`, the furthest a partly covered pixel's centre can be from the edge (`spec.browser.test.ts:40`–`45`). Without the scale factor, the rows of the Pentagon (1.27 px over) and the Pill (1.03 px over) fail in each engine, as do the Cookie4Sided's and the Oval's (§3). Cookie9Sided's row also fails in Chromium, at 0.57 px over: under the row's stated resolution, so the engines' difference is explained. |
| proof-4, rows named for the wrong shape | **Closed.** Shape _k_'s rest row reads tick _k_ − 1 at 500 ms, with a comment. The visual fixture's comment says that its columns are shapes 1 to 6 and then 0, and the baseline shows that order. |
| proof-5, no rows for forced colours and the contained overrides | **Closed.** New rows cover the contained container's override, the shape's override in both forms, and forced colours in both forms. Each mutation fails its row in each engine that runs it (§3). |
| proof-6, record figures | **Closed in the record.** The report reads 3967 B and 29639 → 33107 (+3468), as I read at the head (§6). `witnesses.txt` is refreshed. The description of #392 isn't (recheck-3). |
| proof-2 | #401, not this unit's. Its property 3 half is below. |

## #401's property 3 half

- **The rows' titles name #401,** and they pass in Chromium and Firefox in CI and locally (§2, §4).
- **They are expected-fails in WebKit in the whole file,** and with the expected failure removed, WebKit reads each the wrong way: all four animations after the setting was turned on, the rotation alone after it was turned off (§4).
- **The _turned off_ row fails in WebKit on its own,** for #401's mechanism. It awaits two frames with its earlier indicator connected before removing it (`browser.test.ts:285`).
- **The _turned on_ row doesn't** (recheck-1).
- **Without the reduced-motion rule,** the _turned on_ row fails in Chromium and Firefox. In WebKit its expected failure holds, and the _turned off_ row passes, so `it.fails` reports it (§3 `T5`). That is the mutation removing what WebKit fails on, and the row can't do otherwise.

## The visual baseline

**It matches what the code draws.** The baseline was recorded on GitHub's runner at `d7f65aaa7`, before the remediation. The remediation doesn't change any colour outside forced colours: the spec colour rows pass in the three engines. The image is 464 × 144, the fixture's grid. Its top row is uncontained and its bottom row contained, with seven shapes each, in the comment's order: Cookie9Sided, Pentagon, Pill, Sunny, Cookie4Sided, Oval, SoftBurst. CI's visual row passes against it at `da1c5f75f`.

## Findings

**recheck-1 — tier B — WebKit fails the _turned on_ #401 row because of the rows before it, not because of its own setup.**

- **Current behaviour:** the row's earlier indicator is `createIndicator().remove()` (`browser.test.ts:271`). It is never styled, so WebKit has no earlier result to keep. The comment at `:266` says _"an earlier indicator has used the stylesheet and gone"_, which is true in the _turned off_ row and not in this one.
- **Evidence:**
  - The two #401 rows alone (`-t 401`), unmodified: WebKit reports `Error: Expect test to fail` for the _turned on_ row, twice. The _turned off_ row is an expected fail (§4).
  - The same two rows without the expected failure: WebKit passes the _turned on_ row and fails the _turned off_ one.
  - Run in the whole file, WebKit fails both rows (§4).
  - Scenario A agrees: with no indicator drawn since load, WebKit applies the change (§5).
- **Why it matters:**
  - #401's property 3 asks for a witness row that WebKit fails until the repair.
  - This row's failure is borrowed from the state that the reduced-motion rows leave. Reordering the file, running the row alone or changing an earlier row turns CI red in WebKit for no change in the component.
  - After #401's repair, the row can't show that the repair holds for its own sequence.
- **Required property:** the row builds #401's sequence itself: an earlier indicator drawn while connected and removed, reduced motion turned on, then a new indicator. WebKit fails it today whatever runs before it.

**recheck-2 — tier B — the component page's Safari sentence is broader than the behaviour.** Routed to the architect, because the sentence is #401 property 3's prescribed text, and `loading-indicator.mdx:75` follows it.

- **Current behaviour:** the page says that _"in Safari, an indicator added after the setting changed, while no indicator was on the page, keeps the motion from before the change."_
- **Evidence:**
  - In WebKit, with no indicator drawn since the page loaded, an indicator added after reduced motion was turned on has the rotation alone (§5).
  - So does one added after an undrawn indicator was added and removed (§4, the _turned on_ row alone).
  - The stale result needs an indicator to have been drawn before the change, as #401's own _What happens_ says: _"while no connected shadow root adopts the sheet"_, after one had.
- **Why it matters:** a page whose first indicator appears after the user changed the setting works in Safari, and the sentence says it doesn't.
- **Required property:** the page's Safari sentence states the condition WebKit has: an indicator drawn earlier on the page, and none connected at the change.

**recheck-3 — tier C — the description of #392 is from before the remediation.**

- **Current behaviour:** it still gives 3964 B and 29747 → 33166 B, and says each row comes with its witness. It names axe and the main-thread cost as open for the architect, and it doesn't mention the #401 rows or the Safari sentence, beyond `Refs #401`.
- **Evidence:** `gh pr view 392` at head `da1c5f75f`, and the report's _Size_.
- **Required property:** the description gives the head's size and the dispositions that the record now holds.

## Observations, not findings

- **Shape 5's rest row has a thin margin in Chromium.** Cookie4Sided's furthest pixel is 19.61 px against an allowance of 19.71 px, a margin of 0.10 px (the feature proof's §4, the same frame). Its polygon reaches 19.01 px after rounding, at a pulse scale of 1.00041. The row is deterministic and passes in the three engines.
- **The implementer's mutation _a contained shape rule over the forced-colors rule_ differs from mine.** It fails a row in WebKit (`witnesses.txt:136`). My `defect-back`, the feature proof's rule as it was, fails none there, because WebKit skips the forced-colours rows. Both fail the contained forced-colours row in Chromium and Firefox.

## Next

- **The implementer:** recheck-1 on this branch, and recheck-3 in the description.
- **The architect:** recheck-2. The wording is #401's, and its select half has the same sentence to come.
- **Acceptance:** `verify` has passed on `da1c5f75f`. A change for recheck-1 needs it again on its head.
