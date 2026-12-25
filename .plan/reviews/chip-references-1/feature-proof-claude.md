# #950, the four chips pass a page's references and a tooltip's text on to their buttons: feature proof

**Files were read at:** `31bd7ce37`, the head of `material-x/chip-references-1`, in slot q. **Change reviewed:** against its base `46a493889`, the head of #974. The unit has no pull request yet.

**Governing records:** #950 r1, [`repo:RD-155`](../../decisions/RD-155.md) property 16, the unit's [plan](../../chip-references-1/chip-references-plan.md) and its [report](../../chip-references-1/chip-references-report.md).

**Lens:** feature proof, of the plan as well as the code, because no other architect has read either.

**Verdict: accepted at `31bd7ce37`, with no finding.** `RD-155` property 16 and #950's properties 1 to 4 hold. Two things are pending: `verify`, which hasn't run on this branch, and property 5, whose text goes into another pull request.

## Scope

- **Read:** the whole diff, core's `useARIA`, `useAttributes` and `useMutationObserver`, the tooltip's behavior, the other callers of `useARIAReferences`, and the rules of `CONTRIBUTING.md` on hooks at `be900149d`.
- **Ran, one engine at a time** ([readings](checks/feature-proof.txt)):
  - `tests/chip`, `tests/core/utils` and `tests/tooltip`, unmutated, in Chromium: 750 rows pass and 2 are skipped;
  - eleven mutations in the three engines;
  - my own [probe](probes/chip-references.browser.test.ts.txt) in the three engines;
  - the new rows on the base's source, in Chromium: 42 fail, as the report says;
  - the sizes before and after, which are the report's to the byte;
  - `typecheck` in `packages/material-x`, and `lint` and `fmt-check` on the six changed TypeScript files. All pass.
- **CI is pending.** The unmutated pass in Firefox and WebKit is `verify`'s, on the pull request's head. As the control of the mutations, the two changed files pass here in both.
- **Baselines:** the unit changes nothing that is drawn and records no proposal, so no inspection is owed. The visual rows are CI's.
- **Not covered:** the accessibility trees of Firefox and WebKit, Safari and a screen reader. I didn't repeat the author's whole run of 1481 rows.

## The properties

| Property | Reading |
| --- | --- |
| `RD-155` 16, the assist, suggestion and filter chips | Holds. The five rows for each relation pass for each chip, and Chromium's tree has the page's name and description on the button |
| #950 1, the input chip | Holds for the primary button. The remove button has neither attribute |
| #950 2, `removeonly` | Holds. The description is on the remove button alone, its name stays `removelabel`, and a change moves the description there and back |
| #950 3, a tooltip's text | Holds in Chromium's tree for each chip and for a remove-only input chip |
| #950 4, `aria-label` | Holds, on the same button as before |
| #950 5, `accessibility.md` | Pending. Its [text](../../chip-references-1/accessibility-text.md) says what the property asks for. Each text that it replaces is in `accessibility.md` once at `be900149d`, and no other section there names the chips as an exception |

**The probe reads sequences that the rows don't have,** and each ends right in the three engines:

- both tooltips, with a text added and `removeonly` changed in both directions while the chip is in the tooltip, and the chip taken out of it;
- `removeonly` changed three times in the task that also changes the description;
- a description that the page changes or removes while the chip is out of the document;
- a chip that a script creates with the list set before `removeonly`, and a clone.

## The mutations

All eleven were repeated in the three engines, and none is read from the author's record. The numbers are failed rows.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1. Core: no `useARIAReferences` | 27 | 24 | 24 |
| M2. Core: `useARIA` without `withoutReferences` | 0 | 0 | 0 |
| M3. Hook: both buttons described | 5 | 4 | 4 |
| M4. Hook: a change of `removeonly` doesn't write the list | 6 | 5 | 5 |
| M5. Hook: the old button keeps the description | 2 | 2 | 2 |
| M6. Hook: no update after the list is written | 1 | 1 | 1 |
| M7. Hook: `useARIA` without `withoutReferences` | 4 | 4 | 4 |
| M8. Hook: both buttons named by the host | 3 | 3 | 3 |
| M9. Hook: no `aria-label` for the primary button | 2 | 2 | 2 |
| R1. Hook: the primary button gets no `aria-labelledby` elements | 4 | 4 | 4 |
| R2. Core: `useARIAReferences` before `useARIA` | 27 | 24 | 24 |

M1 to M9 are the author's, and Chromium's numbers are his. R1 and R2 are mine. The engines differ only by the rows that read Chromium's tree. **M2 survives in each engine,** and the report's reason is right: the elements are written over the copied text in the same microtask, so no result changes.

## The plan

- **The design is the package's own.** The three chips do what `ButtonCore.ts` does. The input chip's hook has state of its own and a file in `chip/hooks/`, as `CONTRIBUTING.md` asks.
- **The list that the hook writes and the helper reads again** is stated in the helper's documentation, and changes nothing for the other callers. The plan's reasons against its three alternatives hold.
- **The merge order is right.** A trial merge with `origin/main` at `be900149d`, with #991's branch and with #1013's is clean. With #1009's branch, git reports a conflict in `input-chip.ts`, so the line that the plan names can't be lost silently. A resolution that keeps the old call in the hook's place fails the new rows.

## Observations, not findings

- **No row has an `mx-rich-tooltip` around a chip.** #950 names both tooltips. The two share the code that writes the list, and the probe reads the rich one right for each chip.
- **An element that the page adds after the chip's `aria-describedby` names it** doesn't reach the button until the chip updates again. The helper documents it, and every container that uses the helper does the same.

## Findings

None.
