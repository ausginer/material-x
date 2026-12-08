# #643, the select's reduced-motion witness and three test headers: feature proof

**Files read at `ffa7c5bed`**, the head of `material-x/reduced-motion-witness-1` and of #643, from `origin`, detached in slot e. Diff reviewed: `origin/main...ffa7c5bed`, all of it.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #630 r0, tier B. It names no decision.
- The implementer's [report](../../reduced-motion-witness-1/report.md) and [witness transcript](../../reduced-motion-witness-1/checks/witness.txt).

**Verdict: not accepted at `ffa7c5bed`,** because `verify` failed on the head. There is one finding, `reviewer-1` (tier C), a record file's format.

- **`verify` run [48149896808](https://github.com/ausginer/material-x/actions/runs/48149896808) failed in `static`** ([CI](checks/ci.txt)). `chromium`, `firefox` and `webkit` passed, and the unit's three files passed in each.
- **What holds.** Properties 1 and 2 hold as #630 states them. In WebKit without #401's repair, the witness row that property 1 names fails with the durations from before the change. It passes in Chromium and Firefox with the repair and without it.
- **The implementer's different reading is confirmed, and it needs no ruling** ([below](#the-reading-that-differs-from-630)).
- **No baselines proposal is owed.** The unit changes no visual row, and #643 carries no `record-baselines` label.

## Scope

- **Read:**
  - The three test files at the head, and their diff from `main`.
  - `useCore.ts`'s listener, whose `insertRule` and `deleteRule` are #401's repair.
  - The implementer's report and transcript.
  - `verify`'s jobs on the head.
  - #617's feature proof transcript on `main`, `.plan/reviews/reduced-motion-webkit-1/checks/runs.txt`, which #630 cites.
- **Ran,** in slot e, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - the three files unmutated in Chromium: 6 rows pass;
  - NOREPAIR in the three engines;
  - in WebKit: NOREPAIR with the select's rows in `main`'s order, and NOREPAIR on each #401 row alone (`-t`).
- **Not read:**
  - Safari on macOS and iOS, and a real change of the system setting, as #630 says.
  - Why, in WebKit without the repair, a select drawn earlier in the document with reduced motion on keeps a later select from reading stale durations.

## Properties

### Property 1, a select opened under reduced motion has no duration, whatever select came before

- **Rows.** The new row, _"should open with no duration in a select connected after reduced motion was turned on after a select had opened and closed its menu and was removed (#401)"_, follows the witness that #630 describes:
  - it connects a select, opens its menu, and waits until no animation runs;
  - it closes the menu, then waits for `toggle` and until no animation runs;
  - it removes the select and turns reduced motion on;
  - it connects a select, opens it, and reads the menu's animation and transition durations and the `::after`'s transition duration.

  The title names #401. The waits use `toggle` and the `finished` promises of `getAnimations({ subtree: true })`, repeated until none is left, with no timer. The row whose earlier select only draws stays, as #630 allows.

- **Witness.** With NOREPAIR, both #401 rows fail in WebKit, in the file's order and each alone. They read the menu's animation `0.138s, 0.348s`, its transition `0.138s, 0.348s, 0.348s, 0.348s`, and the `::after`'s `0.348s`. In Chromium and Firefox, every row passes with NOREPAIR and at the head. This repeats the implementer's transcript.
- **The plain rows** now come after the #401 rows. With NOREPAIR they fail in WebKit too, because an earlier row has drawn and removed a select before they turn reduced motion on.

### Property 2, the three headers state no WebKit fault

- **`select-motion.browser.test.ts`:** what the rows read, with #401's sequence named.
- **`navigation-item-reduced-motion.browser.test.ts`:** a selected item shows its full indicator at once.
- **`navigation-rail-reduced-motion.browser.test.ts`:** the rail changes its width at once.

None states a WebKit fault or gives a reason for a file of its own. The comment above the #401 rows describes WebKit without #401's repair, a fault that the package repairs, and it isn't a header.

## The reading that differs from #630

#630's _What happens_ says that the existing #401 row passes without the repair because its earlier select never opens its menu. Its _Not read_ asks whether the earlier menu has to close, or only to open.

**What the runs show, in WebKit with NOREPAIR:**

| The select's rows | The drawn-only #401 row | The new row |
| --- | --- | --- |
| The head's order, the #401 rows first | fails | fails |
| `main`'s order, the two plain rows first | passes | passes |
| Each alone | fails | fails |

So the earlier menu has to neither open nor close. What hides the fault is a select drawn under reduced motion earlier in the same document: the plain rows do that when they run first. #617's probe, which #630 cites, ran its select sequence first in its own file, with the earlier menu opened and closed, and read stale durations. On `main`, the #401 row ran after the plain rows and passed. #630 put the difference down to the opened menu, and these runs put it down to the rows that ran before.

**Does it need the architect? No ruling.** Both required properties hold as stated: the witness row that property 1 asks for exists and fails without the repair, and property 2 is met. The difference is in _What happens_ and _Not read_, which explain the defect and don't change what the repair must do. The architect may note the corrected cause in #630's record when it closes. That's information, not a contract question.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| NOREPAIR: `useCore.ts` without `insertRule` and `deleteRule` (property 1) | passes | passes | the 4 select rows fail |
| NOREPAIR, with the select's rows in `main`'s order | not run | not run | passes |
| NOREPAIR, each #401 row alone | not run | not run | each fails |

- **Where NOREPAIR passes, #630 says why.** Chromium and Firefox read `0s` with the repair and without it. The repair is for WebKit.
- **The order and alone runs are WebKit's,** because the question is about WebKit's fault.
- **From the implementer's record:** NOREPAIR in the three engines, the same order run, and the new row alone, with the same results. The drawn-only row alone is mine.
- **No mutation is owed for property 2,** which is about text.

## Findings

### `reviewer-1`

**Tier C. `verify`'s `static` job fails, because `.plan/reduced-motion-witness-1/report.md` isn't formatted.**

- **Current behavior.** In job 147774090647, `oxfmt --check . '!packages/**'` reports the file. Locally at the head, `aube exec oxfmt --check` on it fails too. The formatter adds a blank line after line 14, between a list item's paragraph and the next item.
- **Evidence:** [checks/ci.txt](checks/ci.txt).
- **Why it is a problem.** The gate fails on a record file, and #643 can't be accepted until `verify` passes on its head.
- **Required property.** Every file that the branch adds passes the repository's format check.

## Limits

- **The witness depends on its place in the file.** In WebKit without the repair, both #401 rows pass when a row earlier in the file draws a select under reduced motion. A row added above them, or a reorder, would make them stop discriminating, and nothing would fail. The comment above them says so. This isn't a finding, because property 1 asks for a row that fails, and it does.
- One run of each state. The timing of the waits wasn't stressed.
