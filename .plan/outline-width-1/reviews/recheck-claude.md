# Outlined buttons, icon buttons and split buttons draw their size's outline width (#400 r1) — recheck

**Files were read at:** `7524e93df` (`material-x/outline-width-1`, the head of #402, detached in slot g, equal to `origin`). **Diff rechecked:** `829d9c9f5`, the [feature proof](feature-proof-claude.md)'s commit, to `7524e93df`. No source file changed in that range. `git diff --stat 02758cde3 7524e93df` lists only records and `tests/button/outline-width.spec.browser.test.ts`.

**Governing records:**

- #400 at revision 1, tier A, read with `node .scripts/finding.ts 400 r1`: properties 1, 2 and 3 and their witnesses. The body names no decision and no plan.
- The [feature proof](feature-proof-claude.md) at `829d9c9f5` (moved by `68bdcb332`): r0 met, `reviewer-1`, and two questions. Amendment 1 of #400 answers both questions: Q1 became property 3, and Q2 became #403.
- The unit's record: [`outline-width-report.md`](../outline-width-report.md) and [`checks/witnesses.txt`](../checks/witnesses.txt).

**Lens:** recheck of a feature proof. I read each claim below myself or ran it, and each run is saved in [`checks/recheck-checks.txt`](checks/recheck-checks.txt) (§1 to §7). I repaired nothing and amended no record. I reverted each mutation, and the tree was clean after each revert.

**Verdict: the implementation meets #400 r1.** Property 3 holds in Chromium, Firefox and WebKit. Its witness reproduces in the three engines: with `ac06b84c6`'s source, 14 rows fail and 21 pass, and property 3's four large and xlarge rows are among the failures. The mutations that remove property 3's mechanism are caught in the three engines. Properties 1 and 2 stand from the feature proof, because no source changed and their 25 rows still pass. **`reviewer-1` is closed.** One new Tier C finding, about commit messages, for the owner.

## Scope

**Covered:**

- The diff since the feature proof: 10 new rows in `outline-width.spec` for property 3, the `// A switch button is unchecked` comment, the unit's report and its witness reading, and `68bdcb332`'s move of the review files.
- Property 3's path: `mx-split-button` sends `color` and `size` to its `mx-connected-button-group`. The group provides `BUTTON_GROUP_CTX`. The `mx-button` and `mx-icon-button` in its template consume that context in `useButtonCore` (`ButtonCore.ts:119`–`136`) and switch their `:state(<size>)`. `useContext` in `src/core/utils/useContext.ts` reads each attribute from the provider when the consumer connects. The emitter covers only later changes.
- The affected files, unmutated, in Chromium: `outline-width.spec`, `button.color.spec` and `split-button.browser.test.ts`, 115 of 115 ([§1](checks/recheck-checks.txt)). In Firefox and WebKit, I read them from `verify` run 46668325748 ([§7](checks/recheck-checks.txt)).
- The witness in the three engines ([§2](checks/recheck-checks.txt)), and four mutations in the three engines ([§3–§6](checks/recheck-checks.txt)).
- The implementer's claims in the report.

**Not covered:**

- The rest of the suite and the visual rows. Those are CI's. Run 46668325748 is `success` on `7524e93df`, and both its `firefox` and `webkit` jobs report 153 test files passed and 1 skipped.
- Format, lint and typecheck: the `static` job of the same run passed.
- A `size` change after an outlined split button connects. No property of #400 r1 names it, and no row exercises it. See [§3](#mutations).
- The checked switch buttons, which are #403's.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 3. With `color="outlined"`, at each `size` (none means small), the `mx-button` in an `mx-split-button`'s shadow root draws `md.comp.button.<size>.outlined.outline.width`, and the `mx-icon-button` draws `md.comp.icon-button.<size>.outlined.outline.width` | **Holds.** 10 rows, one per part and size, read the part's `.host` border width after a frame and compare it with the Material token resolved by `resolveMaterialTokens`. All 10 pass in each engine: 1px at none, xsmall and medium, 2px at large, 3px at xlarge | Chromium locally ([§1](checks/recheck-checks.txt)). Firefox and WebKit: run 46668325748, jobs 142716867068 and 142716867093, `outline-width.spec` 35 of 35 ([§7](checks/recheck-checks.txt)) |
| Property 3's witness: before the repair, the large and xlarge rows fail in Chromium, and the others pass | **Reproduces, in the three engines.** With `ac06b84c6`'s `styles/utils.ts`, `outlined/tokens.ts` and `outlined/main.styles.css`, 14 rows fail and 21 pass in Chromium, Firefox and WebKit. The failures are the large and xlarge rows of the five elements and of the two split-button parts: `1px` against `2px` and `3px` | [§2](checks/recheck-checks.txt) |
| 1 and 2, now naming the unchecked switch buttons | **Hold.** The switch rows create the element without `checked`, and the new comment says so. Their 25 rows pass in the three engines. The feature proof's mutations for these properties were run on the same source and stand | [§1](checks/recheck-checks.txt), [§7](checks/recheck-checks.txt). Feature proof §3–§6 |

The rows name the token from the part's own set: `button` for `mx-button` and `icon-button` for `mx-icon-button`, as property 3 requires. The store gives both sets the same widths, so the rows can't tell the two sets apart. The feature proof already found the `icon` mutation equivalent for this reason, and the same holds for the trailing part.

## Mutations

**Repeated in the three engines.** Each engine has the same result.

- **`both`:** the size and icon packages drop `outlined.outline.width`. This removes the repair's mechanism for both parts. All 35 rows fail, the 10 split-button rows with `0px` ([§4](checks/recheck-checks.txt)).
- **`consumer-size`:** the button's context effect ignores `size` from the group (`} else if (attr !== 'size') {` in `ButtonCore.ts:129`). This removes property 3's own path, the size that the parts take from the group. Property 3's four large and xlarge rows fail with `1px`, and the other 31 pass ([§6](checks/recheck-checks.txt)). The mechanism is custom-element and context timing, which is on the list of mechanisms that engines implement differently.
- **`no-frame`:** the split-button rows don't wait for a frame. I doubted that the wait was needed. It is: the 10 split-button rows fail with `0px`, so the parts haven't taken the outlined colour yet when the rows read them. The other 25 pass ([§5](checks/recheck-checks.txt)). The test's comment, "The parts take the group's colour and size through its context, after they connect", agrees with this.
- **`ctx-size`:** the group stops forwarding `size` changes (`.filter((attr) => attr !== 'size')` on the provider's attribute list). **It survives:** 35 of 35 pass ([§3](checks/recheck-checks.txt)). The consumer reads `size` from the provider when it connects. The provider's list covers only later changes, and the rows set `size` before they connect. So this mutation is equivalent for property 3, which names a size and not a change of size. `consumer-size` removes the path that the rows take. This isn't a finding.

No mutation is caught in one engine and missed in another.

**Read from the implementer's record:** none. The report and `checks/witnesses.txt` record the witness before and after, and no mutation. The feature proof's `fixed`, `size`, `icon` and `both` for properties 1 and 2 were run on the same source in the three engines, and stand.

## The implementer's claims

| Claim (`outline-width-report.md`) | Reading |
| --- | --- |
| `mx-split-button` needs no source change, and each part draws its own element's size set's width | **Confirmed.** No source changed since `02758cde3`, and the 10 rows pass in the three engines ([§1](checks/recheck-checks.txt), [§7](checks/recheck-checks.txt)) |
| The split-button rows read after a frame, because the parts take the group's colour and size through its context once they connect | **Confirmed:** without the frame, the parts draw no border in the three engines ([§5](checks/recheck-checks.txt)) |
| Against `ac06b84c6`'s source, in Chromium: 14 rows fail and 21 pass, the large and xlarge rows of each element and part, 1px against 2px and 3px | **Confirmed**, and also in Firefox and WebKit ([§2](checks/recheck-checks.txt)) |
| After the repair, 35 of 35 pass in Chromium, Firefox and WebKit | **Confirmed:** locally in Chromium, and in run 46668325748 for Firefox and WebKit |
| Size: `complete` 29713 → 29640 B, read at `02758cde3`, and the source hasn't changed since | **Confirmed**: the table is the one the feature proof read on #402, and no source changed since that commit |

## Findings

### reviewer-1 — Tier C: the unit commits no record of its readings — **closed**

`7524e93df` adds [`outline-width-report.md`](../outline-width-report.md) and [`checks/witnesses.txt`](../checks/witnesses.txt) at `.plan/outline-width-1/`. They hold the witness before the repair (the saved Chromium output), the result after the repair in the three engines, and the size reading. That is the required property. `findings.md` (_Evidence_) allows `.plan/<unit>/` for the record. The record has no mutation readings. That is not part of the required property, and this recheck ran the mutations itself.

### reviewer-2 — Tier C: a commit message names a change that the commit doesn't contain

- **Current behaviour:** `68bdcb332`'s subject is "outlined split-button parts draw their size's outline width, with the unit's record at the root". The commit only renames the three review files from `packages/material-x/.plan/outline-width-1/reviews/` to `.plan/outline-width-1/reviews/` (`git show --stat 68bdcb332`: 3 files, 0 insertions, 0 deletions). The rows and the report are in `7524e93df`. #402's title, "outlined buttons and icon buttons draw their size's outline width", doesn't name the split button, which property 3 now covers.
- **Why it is a problem:** `handoff.md` (_Commit the finalized state_) says that a commit message describes the substance of the commit. A squash merge's message is made of the commit messages, so `main`'s history would carry a subject that claims the repair for a commit that only moves files.
- **Evidence:** `git show --stat 68bdcb332`, `git show --stat 7524e93df`, `gh pr view 402 --json title`.
- **Required property:** the message that `main` receives for #402 describes what the unit changes.
- **Consequence:** none for a consumer. Changing `68bdcb332` would rewrite history, which needs the owner's request. The owner can edit the squash message and the title when merging. Neither is a reason to hold the acceptance.

## Next

The architect's acceptance of #400 at `7524e93df`, or at this record's commit, revision 1. `verify` passed on `7524e93df` (run 46668325748), and this record's commit is `[noci]`. The coordinator routes `reviewer-2` to the owner.
