# A press on a disabled button or link (#559): the second recheck, of recheck-1

**Files read at:** `e1de198fe`, the head of `material-x/disabled-press-1`, pulled in slot e on 2026-12-05. The delta is `e80c01731..e1de198fe`. Each mutation was written into slot e's sources and restored after its run, and the tree is clean. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time.

**Governing records:**

- #166 r2 and #167 r3, read with `.scripts/finding.ts`.
- The [plan](../../disabled-press-1/disabled-press-plan.md)'s paragraph _Ruled again 2026-12-05_, read at `ff129b1dd`.
- The implementer's [notes](../../disabled-press-1/implementation-notes.md), with `checks/witness-connected-group.txt` and `probes/witness-connected-group.sh`.
- `recheck-1` in [the first recheck](recheck-claude.md), at `e80c01731`.

Evidence: [`checks/recheck-2-e1de198fe.txt`](checks/recheck-2-e1de198fe.txt), from [`probes/recheck-mutations.sh`](probes/recheck-mutations.sh), unchanged, and [`probes/connected-inner-corner.browser.test.ts`](probes/connected-inner-corner.browser.test.ts).

**Verdict: `recheck-1` is repaired in the three engines. There is no new finding, and I accept #559 at `e1de198fe`.** `verify` passed on the head.

## `verify`

Run [47564737857](https://github.com/ausginer/material-x/actions/runs/47564737857) on `e1de198fe` (`pull_request`) **passed**. The jobs:

- `chromium` (145814034371): 272 files passed;
- `firefox` (145814034313) and `webkit` (145814034423): 191 files passed and 1 skipped in each.

In each engine, the affected files pass: `button-disabled-press` (159 rows), `fab-disabled-press` (7) and `list-item` (23).

**I accept #559 at `e1de198fe`.** Every property of #166 r2 and #167 r3 holds there, each mutation of the unit fails the same rows in the three engines, and `verify` passes there.

## recheck-1 — repaired

- **The rows.** The delta changes only `button-disabled-press.browser.test.ts`. Its four connected-group cases are the first and the middle `mx-button` of three. Each is read on a group with no `--md-button-group-inner-corner-size`, and on a group where the consumer sets it to 12px, after the fixture is built and before the rest reading. Each case's radius rows read all three members. The cases' names put the variant before vitest truncates them, so each failing row is told apart in the output, as below.
- **Unmutated.** `button-disabled-press` passes 159 rows in each engine. The helper doesn't change, so `fab-disabled-press` and `list-item` read as at `337520e09`.
- **The witness, in the three engines.** The same rows fail in each engine:

  | Removed | Rows that fail, in each engine |
  | --- | --- |
  | Both rules | 4: the radius row while pressed, for each of the four cases |
  | The renderer's pressed path alone | 2: the first and the middle member, on the group's own corner |
  | The connected sheet's `::slotted(:active)` alone | 2: the first and the middle member, on the consumer's 12px |

  `recheck-1`'s survivor, the sheet's rule alone, now fails two rows. Each rule's removal fails the rows of its own path, as #167 r3 property 2's witness says. The probe reads in each engine the values that the first recheck read.

- **The implementer's record.** `checks/witness-connected-group.txt` gives the same counts in each engine, for the 28 connected-group rows. The notes' new paragraph names the path that each rule guards, and their table gives the three modes.

## Mutations

- **Repeated in the three engines:** the three in the table, which are the mechanism of #167 r3 property 2 in the connected group.
- **Read from the implementer's record and not repeated:** none.
- No source changes in the delta. So the feature proof's other mutations stand.

## Scope

- **Covered:**
  - the delta, line by line;
  - `button-disabled-press`, unmutated and under the three mutations, in the three engines;
  - the implementer's record and notes;
  - `verify` on the head.
- **Not covered:**
  - everything that the feature proof and the first recheck covered and that the delta doesn't change;
  - visual rows, which are CI's;
  - Safari, touch and pen.
