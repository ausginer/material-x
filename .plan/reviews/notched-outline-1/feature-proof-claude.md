# PR #777, an outlined field's notch that follows its label by layout: feature proof

**Files were read at:** `497901ff6`, the head of `material-x/notched-outline-1` and of PR #777, in slot e, clean and equal to `origin`. **Change reviewed:** `d6ff2dd99...497901ff6`, the merge base with `main`.

**Governing records:** #748 r4, decisions at `497901ff6`; the architect's [ruling](../../notched-outline-1/narrow-field-ruling.md) on a field narrower than its notch; the design's [ruling](https://github.com/ausginer/material-x/blob/53e452d95/.plan/site-components-1/notched-outline-ruling.md) at `53e452d95`; [`repo:RD-143`](../../decisions/RD-143.md), properties 2 to 4. The implementer's [report](../../notched-outline-1/notched-outline-report.md).

**Verdict: #777 is not accepted at `497901ff6`.** One finding needs the architect first.

- **#748's five properties and `RD-143`'s properties 2 to 4 hold as they are written,** in Chromium, Firefox and WebKit.
- **An outlined field that takes its width from its content now wraps its supporting text, with room to spare** (proof-1, tier A). The filled field, `main` and the architect's prototype keep it on one line. #748 doesn't cover the case, and the ruling that kept the `0%` column didn't read it.
- **No row reads that an outlined field's prefix has a column** (proof-2, tier B).
- **"No image" is right.** The visual rows' labels are too short to move the arrow.
- **`verify` passes on the head,** in its second attempt.
- **The branch conflicts with `main`** at `de572801c`, in `tests/select/select.browser.test.ts`. `select.ts` and `TextFieldCore.ts` merge without a conflict, but `main` changed both, so the merge needs its own `verify`.

## Findings

### proof-1: a content-sized outlined field wraps its supporting text, and its height changes while the user types

- **Tier:** A. **Recipient:** the architect, because the `0%` column is ruled to stand and the contract is silent.
- **Current behavior:** an outlined element without a width of its own, in a container 1000px wide, draws a supporting text of two or more words on two lines in many ordinary cases. The table has `mx-text-field`, as width × height in px. 76 is one line of supporting text, and 92 is two.

  | Label / supporting text | Value | `main` and the filled field, Chromium | Branch, Chromium and WebKit | Branch, Firefox |
  | --- | --- | --- | --- | --- |
  | Email / Supporting text | none | 120 × 76 | 120 × **92** | 120 × 76 |
  |  | Ann | 135 × 76 | 120 × **92** | 120 × **92** |
  |  | Ann Smith-Jones | 184 × 76 | 163 × 76 | 163 × 76 |
  | Password / At least 8 characters | none | 151 × 76 | 150 × **92** | 150 × 76 |
  |  | Ann Smith-Jones | 215 × 76 | 177 × **92** | 177 × **92** |
  | First and last name / As in your passport | none | 143 × 76 | 178 × 76 | 178 × 76 |
  |  | Ann Smith-Jones | 207 × 76 | 178 × **92** | 178 × **92** |

  `mx-multiline-text-field` reads the same. An `mx-select` with the label _Email address_ and the text _Supporting text_ is 175 × 76 without a value and 175 × 92 with one. On `main` it is 76px high in both states.

- **Why it is a problem:**
  - The content below the field moves by 16px as the user types. In Firefox, the first field goes from 76px to 92px and back to 76px within one value.
  - It is a regression in a common form: a label and a supporting text, in a flex row or another container that doesn't stretch the field.
  - The field also gets narrower than on `main` in these cases, by up to 51px. The pull request's description and the ruling at `53e452d95` say that a field sized by its content gets wider.
- **Cause, from the columns:** while the grid takes its width from its content, the label's column is as wide as the label, and the supporting text spans that column. Once the grid is laid out, the column is zero, and the text has only its share of the two `auto` columns. With _Email address_ and a value, the text needs 88px and gets 85px, while the column of the counter, which the field doesn't have, holds 22px.
- **Against the contract:** no property of #748 is broken. Property 4 covers elements with a width of their own only, and property 5 asks only for the label's room. The rows and the implementer's comparison hold no element that is sized by its content and has a supporting text and a value in a container with room.
- **The architect's prototype doesn't do this.** At `53e452d95`, it draws one line for both text fields in each case that was read, in the three engines. The select wasn't read with it. The [ruling](../../notched-outline-1/narrow-field-ruling.md) prefers the `0%` column for a long counter's room, which is the other side of this choice.
- **Required property:** where its container has the room, an outlined element that is sized by its content draws its supporting text on one line when the filled one does, at rest and with any value. The architect decides whether #748 takes this property.
- **Evidence:** [`checks/content-width.txt`](checks/content-width.txt), from the [probe](probes/content-width.browser.test.ts.txt).

### proof-2: no row reads that an outlined field's prefix has a column

- **Tier:** B. The drawing is right today. The row that names the prefix passes without its column. **Recipient:** the implementer.
- **Current behavior:** the unit gives an outlined field a prefix rule of its own: `minmax(auto, 0px)` for the column, and `min-inline-size: min-content` on `.prefix`. Two mutations of it pass every row:
  - **Without `min-inline-size`** (G), the prefix's column is zero, and the value is drawn over the prefix: the value starts at 18px, and the prefix takes 16px to 48px. It survives in the three engines. In Chromium, the spec rows of the text fields, the select and forced colors pass too.
  - **With the label over its own column only** (K), the resting label starts after the hidden prefix, 34px from its place. It was read in Chromium.
- **Why it is a problem:** _"should place the value after a prefix where a label of one letter does"_ compares two outlined fields, so it passes when both draw the value over the prefix. On `main`, one rule gave the filled and the outlined field their column, and _"should open the prefix column with the prefix gap while prefix has content"_ guards it, on a filled field. That row still catches the filled rule's removal (P), and doesn't read the outlined one.
- **Required property:** a row fails when an outlined field's value starts before its prefix ends, and one fails when its resting label doesn't start where it starts without a prefix.
- **Evidence:** [`checks/mutations.txt`](checks/mutations.txt), and the boxes in [`checks/geometry.txt`](checks/geometry.txt).

## "No image" is right

#748 expects changed images for an outlined select without a value. Run 49503460171 recorded at `e71dad413`, passed all 150 visual rows with no mismatched pixel allowed, and proposed nothing. The commits after it change rows and records only. The `chromium` job on the head passes the visual rows as well.

**The arrow moves only when the notch is wider than the columns that it spans.** The visual rows draw selects 200px wide with the labels _Fruit_ and _Label_ and a supporting text. There the columns are the same on `main` and on the branch, in the three engines, and the arrow's is 40px on both. With the label _A label here_, `main`'s is 48px and the branch's 40px, so the change is real, and no visual row draws it. The row on the arrow in `select.browser.test.ts` reads it. No baselines inspection is owed, because no proposal exists.

## The properties

| Property | Result |
| --- | --- |
| 1, no script measures the notch | Holds. The hook, its observer and its custom property are gone, and the row on the same bytes fails with `main`'s source in the three engines |
| 2, the notch follows its label | Holds after a change of the text. A font that arrives, which the report leaves unread, holds too: the notch keeps 4px on both sides of the label for the three kinds, in the three engines |
| 3, the columns | Holds. The rows fail with `main`'s source in the three engines, the three of r4 included |
| 4, a width of its own | Holds in what was read. The 162 filled fields of my probe are the same, pixel for pixel, in Chromium. Of the outlined ones with a width of their own, only three selects without a value differ, by the arrow |
| 5, room for the label at rest | Holds. The rows fail with `main`'s source and without the label's column |
| `RD-143` 2 to 4 | Hold. With `main`'s source, PL-4's two rows on `/fields/` and the row on the same bytes fail in the three engines, and PL-3's two rows fail in Firefox and WebKit. In Chromium PL-3 can't fail, because the build measured in the same engine |

My probe draws cases that the implementer's comparison doesn't: disabled, with an error, zoomed, scaled, in vertical writing, hidden and then shown, in a size container, and with a label that wraps, has padding, is empty, or is made of two elements.

## The mutations

**Repeated in Chromium, Firefox and WebKit:** `main`'s source (A), the notch without `anchor-size()` (B), the label's column at `0px` (C) and at `auto` (D), the prefix's column at `min-content` (E), the label without its zero block size (F), the prefix without its minimum (G), the label without `min-inline-size: 0` (J), and the notch without the label's scale (N). The implementer's three are D, E and F, so **none is read from the implementer's record alone.** Each gives the same result in the three engines.

**In Chromium only,** as probes of the rows: K, L, M, O and P.

| Mutation | Result |
| --- | --- |
| A | 20 rows fail, and on the fixture 3 in Chromium and 5 in Firefox and WebKit |
| B | 8 rows fail. The fixture's rows pass, because the padding alone leaves a notch 8px wide |
| C, D, E, F, N | 5, 2, 2, 2 and 5 rows fail |
| G, K | No row fails: proof-2 |
| J | No row fails, and no box of 324 fields changes in any engine. The declaration has no effect that was found, which is an observation for a cleanup pass |
| L, M: the sections without their block place, and the last one over the notch | No behavior or spec row fails. Both change the outline that the visual rows draw, so those rows should fail. That is inferred and wasn't run, because visual is CI's |
| O, the outline without its anchor name | 14 rows fail, the select's menu among them |

## Scope and runs

- **Locally,** in a detached worktree at `497901ff6`, one engine at a time, while other slots' sessions ran. The affected files pass unmutated in Chromium: 27 files of material-x with 1906 rows, and 5 of the site with 211.
- **CI:** [`verify` run 49509101304](https://github.com/ausginer/material-x/actions/runs/49509101304), attempt 2, passes on the head, and the affected files pass in its `firefox` and `webkit` jobs ([`checks/ci.txt`](checks/ci.txt)). The forced colors spec is skipped in WebKit. Attempt 1 failed on #753's row in WebKit, which #764 has repaired on `main`, and on a crash of Firefox's page with no failed row.
- **Not covered:** Safari; the visual rows locally; right-to-left text beyond its equality with `main`, whose defect the ruling at `53e452d95` reports apart; the site's rows on `/components/`, which are the components unit's.

**Next:** the architect rules on proof-1. The implementer then repairs what the ruling asks and proof-2, and merges `main`. A recheck reads those changes.
