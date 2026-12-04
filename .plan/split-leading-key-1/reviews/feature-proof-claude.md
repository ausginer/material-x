# The split button's disabled event rows observe the part's native button (#393 r1) — feature proof

**Files were read at:** `2ae21127f` (`material-x/split-leading-key-1`, the head of #396, detached in slot d, clean and equal to `origin`). **Diff reviewed:** `b065504db`, the merge base with `main`, to `2ae21127f`.

**Governing records:**

- #393 at revision 1, read with `node .scripts/finding.ts 393 r1`: properties 1 and 2 and the witness, M3. The body names no decision.
- The architect's [plan](../split-leading-key-plan.md), with its [probe](../probes/disabled-host-click.browser.test.ts.txt) and [reading](../checks/disabled-host-click.txt).
- The implementer's [report](../split-leading-key-report.md) and [M3 reading](../checks/m3-split-button.txt), whose claims I checked.

**Lens:** feature proof. Each claim below is my own reading, or a run saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §4). I repaired nothing and amended no record. Both mutations were reverted, and the tree is clean.

**Verdict: the implementation meets #393 r1.** Properties 1 and 2 hold. The witness reproduces in Chromium, Firefox and WebKit, with the implementer's figures. `verify` passed on the implementation's last commit before the `[noci]` head. **No findings.**

## Scope

**Covered:**

- The diff: one test file and `.plan/split-leading-key-1/`. No source file changed.
- Property 1 against the four changed `it.each` rows in each `disabled` block, and `recordEvents`.
- Property 2 against the comment above those rows.
- The affected file, `packages/material-x/tests/button/split-button.browser.test.ts`: unmutated in Chromium, and read from CI in Firefox and WebKit.
- M3 in the three engines, and one mutation of my own, R1, in the three engines.
- The implementer's three claims, the report, and the description of #396.

**Not covered:**

- The rest of the suite, and the visual rows: they are CI's, and `verify` passed.
- Format, lint and typecheck of the test file: CI's `static` job passed on `b13b4dbbb`, and I didn't repeat them.
- The plan's probe: the architect's evidence for the finding, which this unit doesn't change.
- Whether Chromium's dispatch of a key's click through a disabled form-associated host conforms to HTML: outside #393's scope (its _Not read_).

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. In each `disabled` block, the click and key rows expect no `click` at the part's native button, and no event at the host | **Holds.** `:440` and `:454` record events at the host and at `getNativeButton(splitButton, part)`, and assert `{ host: [], nativeButton: [] }`. `recordEvents` now takes the target that it observes (`:346`). The native button's listener records `click` and `secondaryaction`, which is stricter than the property and passes unmutated. The `enabled` rows call `recordEvents` with the host, as before. | Read. Unmutated: 59 of 59 in Chromium ([§1](checks/feature-proof-checks.txt)), and the file passes in CI's `firefox` and `webkit` jobs ([§2](checks/feature-proof-checks.txt)) |
| 1, the witness: M3 fails the leading key row and the leading click row in the three engines | **Reproduces.** In each engine and in each of the three ways, the leading click row reads `{ host: [], nativeButton: ['click'] }`. The leading key row reads `{ host: [], nativeButton: ['click', 'click'] }` in Firefox and WebKit. In Chromium it reads two `click` events at the host and two at the native button. 24 rows fail in each engine. | [§3](checks/feature-proof-checks.txt) |
| 2. A comment above the rows names #393 and says why they observe the native button | **Holds.** `:433`–`:438` say that a disabled form-associated host stops a click from user input before the click reaches the host: a pointer's in Chromium, Firefox and WebKit, and a key's in Firefox and WebKit. They say that the host's events alone therefore don't show whether the part's native button is disabled, and they end with `(#393)`, the one bare pointer that `findings.md` allows. | Read. The engine facts match the plan's reading 1 and the M3 diffs in [§3](checks/feature-proof-checks.txt): under M3 the host gets the key's clicks only in Chromium, and the pointer's click in no engine |

## Mutations

**Repeated in the three engines:**

- **M3**, the split button without `DISABLEABLE_ATTRS` in its transfer of attributes to its group: the mutation that removes property 1's mechanism. Its mechanism is also one that engines implement differently, because it involves forms, pointer and focus. Each engine fails the same 24 rows: both native buttons not disabled, a tab stop, the four event rows, and the drawn-disabled rows, in each of the three ways. Firefox and WebKit skip the Chromium-only describe at `:199` (4 rows), as they do unmutated.
- **R1, my own:** the member doesn't set its native button's `disabled` from the group's context (`ButtonCore.ts:135`). The split button and its group stay disabled, and each member gets `:state(disabled)`, but both native buttons stay enabled. It removes the same mechanism one link further on, where the member, like the host, is a form-associated element. Each engine fails the same 12 rows: _should disable both native buttons_, _should leave no tab stop_, and both key rows, in each way. The key rows fail at the native button in the three engines, and at the host too in Chromium. The click rows pass in all three engines, because `:state(disabled)` gives the native button `pointer-events: none` (`disabled.styles.css:1`–`16`), so no pointer reaches it. The engines agree, the row's outcome is what a consumer sees, and #393's witness is M3, so this isn't a finding. The drawn-disabled rows pass, because the member's state is set.

**Read from the implementer's record:** none other. The implementer's record has only M3, and its three-engine reading matches mine row for row.

## The implementer's claims

| Claim | Reading |
| --- | --- |
| Under M3, the leading click row and the leading key row fail in Chromium, Firefox and WebKit | **Confirmed**, in each of the three ways ([§3](checks/feature-proof-checks.txt)) |
| Unmutated, every row passes | **Confirmed:** 59 of 59 in Chromium locally. In run [46636035625](https://github.com/ausginer/material-x/actions/runs/46636035625) on `b13b4dbbb`, `verify` succeeded, and the file passes 59 rows with 4 skipped in the `firefox` job (142603064593) and the `webkit` job (142603064611). `2ae21127f` adds only records, so that run is the reviewed head's ([§2](checks/feature-proof-checks.txt)) |
| Only the test file and `.plan` changed | **Confirmed:** `git diff --stat b065504db 2ae21127f` lists `split-button.browser.test.ts` and five files under `.plan/split-leading-key-1/` |

**One addition to the record, not a finding.** The report says that in Chromium under M3, the leading key row's assertion message doesn't print the native button's events. The one-line message truncates them as `…(1)`, but vitest's diff prints them: two `click` events at the native button, as in Firefox and WebKit ([§3](checks/feature-proof-checks.txt)).

**#396's description** says `Closes #393`, names the changed file and the records, and describes M3 as the reading does.

## Findings

**None.** No property fails, no mutation is caught in one engine and missed in another, and no claim of the implementer's is contradicted.

## Next

The architect's acceptance of #393 at `2ae21127f`, or at this record's commit, revision 1, routed by the coordinator. `verify` has passed for the reviewed head's test change.
