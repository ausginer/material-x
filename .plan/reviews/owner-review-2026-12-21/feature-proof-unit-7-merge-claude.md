# Unit 7 of the owner's review: check of the merge of main, and of `reviewer-5`

**Files read at `de1caf3a6`,** the head of `material-x/component-hooks-1` and of #1009, in slot b. It adds only records to `fabcdbccc`, and the merge commit is `3b470e317`. Written by the reviewer on 2026-12-24, on the coordinator's task.

**Governing records:** my [feature proof](feature-proof-unit-7-claude.md), which accepted the unit at `b7b5e810b`, with [`repo:RD-205`](../../decisions/RD-205.md) and [`RD-206`](../../decisions/RD-206.md). The implementer's record is [`unit-7.md`](../../owner-review-2026-12-21/unit-7.md#after-the-merge-of-main).

**Verdict: accepted at `de1caf3a6`.** The merge lost no behaviour of main's or of the unit's. `verify` passes in the three engines at `fabcdbccc`. No finding blocks the unit, and one of tier C is still open.

| Finding | State |
| --- | --- |
| `reviewer-1`: the old paths in `accessibility.md` | **open,** tier C. It needs an owner ([below](#still-open-reviewer-1-tier-c)) |
| `reviewer-4`: the lint message and `RD-206` | closed. #1005 is on main, and the merged `RD-206` has the third case that the message names |
| `reviewer-5`: the record of the select's restore | closed |

There is no new finding.

## The merge

- **The unit's change is the accepted one.** Outside `.plan/`, `git diff -M d80bf83bd b7b5e810b` and `git diff -M 458ef2d87 fabcdbccc` have the same 69 files and the same number of added and removed lines. Apart from line numbers, they differ in five import lines of `input-chip.ts`.
- **So no line of main's is lost.** The second diff is everything that differs from main there, and the unit's accepted change accounts for each line that it removes, except main's old imports in `input-chip.ts`.
- **The conflicts** are in the six files that `unit-7.md` names, and each is resolved as it says.

| Main's change | Where it is now |
| --- | --- |
| #974, a press from one button of the chip to the other | `usePressParts` is called first in `input-chip.ts`, so its `click` listener runs before the one in `useChipActions`, as on main. `split-button.ts` is main's |
| #1047, the page's references and a tooltip's text on the chips | `useButtonARIA` is called where main calls it. `ChipCore.ts` is main's |
| #991, the observer of a tooltip's anchor | `tooltip/hooks/useTooltipBehavior.ts` is main's file, except two import paths and one comment |
| #1005, a read taken out of a hot loop | `RD-206` has main's amendment beside the unit's status sentences |

**The order of the listeners is main's.** I recorded the listeners and the lifecycle callbacks that each of the 57 elements registers in its constructor, on main at `458ef2d87` and on `fabcdbccc`, with the [probe](probes/unit-7-registrations.browser.test.ts.txt) of the first pass. For each target, event and phase, the number of listeners and their order are the same. The slider's callbacks still differ as the first pass describes, and nothing else changes its order.

## The mutations

Each ran in Chromium, Firefox and WebKit.

| What was removed or moved | Rows that fail |
| --- | --- |
| `usePressParts` after `useChipActions` | 13, the same in each engine |
| `useARIA` in place of `useButtonARIA` | 7 in Chromium, and 5 of them in Firefox and WebKit |
| `removeonly` doesn't move the chip's tab stop (`m8`) | 1, the same in each engine |
| The tooltip doesn't observe its anchor | 4, the same in each engine |

- **The two rows that only Chromium runs** read its accessibility tree, and their `describe` block has that condition.
- **The first two are the implementer's,** and his counts in Chromium reproduce. None is read from his record alone.

## The repair of `reviewer-5`

**It is repaired.** `unit-7.md` now says that a navigation needs the hook, on which page and in which engines, and it links the probe. Each statement agrees with my [readings](checks/unit-7-readings.txt) of the restore, in section 5. It also says what the record claimed before.

## Still open: `reviewer-1`, tier C

- **Current behavior.** Lines 55, 178 and 454 of [`accessibility.md`](../../../.agents/docs/accessibility.md) still name `src/button/useGroupMember.ts`, `src/list/useSortable.ts` and `src/tooltip/useTooltipBehavior.ts`. The unit moved the three files to `hooks/`.
- **Why it can be forgotten.** Project documentation has its own pull request, so the correction doesn't belong in #1009. One is already owed for this document, for #950. Its prepared [text](../../chip-references-1/accessibility-text.md) doesn't change these paths, and no record says who does.
- **Required property.** The document names the files where they are once #1009 is on main.
- **Route.** The coordinator can add the three paths to that pull request.

## What ran

- **CI:** `verify`'s run [51590765523](https://github.com/ausginer/material-x/actions/runs/51590765523) on `fabcdbccc` passes in each job that ran, `chromium`, `firefox`, `webkit`, `docs` and `measurements` among them. It is the unmutated pass in Firefox and WebKit.
- **Chromium, unmutated, at `fabcdbccc`:** 121 files of material-x, 6995 rows passed and 8 skipped, and core's 573 rows.
- **Two files needed a second run.** On a machine with a load of about 50, three rows of `sortable-list.spec.browser.test.ts` read an opacity before its transition ended, and `axe.browser.test.ts` skipped all its rows. Each passes alone, and CI passes them.
- **Not repeated:** the sizes, the root lint and typecheck, and the visual rows, which CI ran. The unit changes no baseline, so there is no proposal to inspect.
- **Not covered:** main after `458ef2d87`.

The [readings](checks/unit-7-readings.txt) have this check in section 6.
