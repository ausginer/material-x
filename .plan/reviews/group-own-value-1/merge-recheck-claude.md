# A button's own colour, size and shape win over its group's — recheck of the merge with `main`

**Files were read at:** `1556e3af4` (`material-x/group-own-value-1`, slot `i`, clean, equal to `origin`), the head of #868. **Changes reviewed:** `93424cfab` to `1556e3af4`: `9a4d061b5` (the merge of `origin/main` at `65106b900`, resolved by the implementer), `89fdcb0f7` (the plan's ruling on `main`'s second #848 row), `d10dbea98` (that row rewritten, and [`merge-site-mutations.txt`](../../group-own-value-1/checks/merge-site-mutations.txt)), `97bb1bce5` (the note) and `1556e3af4` (`RD-195`'s status sentence). **Requested by** the coordinator, after the [recheck](recheck-claude.md) at `93424cfab` didn't accept the unit: its `recheck-1` was the conflict with `main`, and its `recheck-2` went to the architect. Both have since been resolved.

**Governing records:**

- #802 r3, read with `node .scripts/finding.ts 802 r3`, which accepts it as the current revision.
- `repo:RD-195` as amended, `repo:RD-194` and `repo:RD-191` at `89fdcb0f7`. Between `89fdcb0f7` and the head, only `RD-195`'s amendment paragraph changes, which gains _"**Implemented** by #868 for property 3's second item"_.
- The [plan](../../group-own-value-1/group-own-value-plan.md)'s [_Ruling on the recheck_](../../group-own-value-1/group-own-value-plan.md#ruling-on-the-recheck): readings 19 to 22, _The merge's properties_, _Checks_ and _The review owes_.

**Lens:** recheck of the merge, under the ruling. The commands and outputs are in [`checks/merge-recheck-checks.txt`](checks/merge-recheck-checks.txt). Nothing in the tree is changed. The [feature proof](feature-proof-claude.md) and the recheck stand for the rest. The merge changes no file in `packages/material-x/src/button` or `src/button-group`.

**Verdict: accepted.** The merged `readControls` and `checkContent` implement `RD-195` properties 1 to 4 and 6, including property 3's second item, together with `RD-191` property 1. Each of the seven mutations in the plan's _Checks_ fails its rows in Chromium, Firefox and WebKit. `verify` [50604958349](https://github.com/ausginer/material-x/actions/runs/50604958349) passes on the head, and #868 merges with `main` at `06323d474` without a conflict. No finding.

## Scope

**Covered.**

- A reading of the merged `ContentEntry`, `readControls`, `checkContent` and `extended-fab.ts` against each item of _The merge's properties_.
- A reading of `d10dbea98`'s second #848 row against that section's item on the row.
- `components.node.test.ts` unmutated, in Chromium, built from the head's material-x source.
- The seven mutations in `merge-site-mutations.txt`, each run alone in each of the three engines.
- `verify` on the head, its `firefox` and `webkit` jobs for the affected files, and the pull request's merge state.

**Not covered.**

- The site's typecheck, format and lint: CI's `static` job passes on the head.
- The rest of the suite: `verify` runs it in the three engines and passes.
- Baselines: no proposal exists. #868 has no `record-baselines` label, `origin` has no `baselines/*group-own-value*` branch, and the note says that no visual row changes what it draws. So no `baselines` pass was launched, and no inspection is owed or pending.

## Engines

- **CI:** `verify` 50604958349 runs on `1556e3af4` and passes. `d10dbea98` is the last commit that changed more than records. In the `chromium`, `firefox` and `webkit` jobs, each affected file passes: `button-group-leave.browser.test.ts` (134 rows), `button-default-keywords.browser.test.ts` (27 rows) and `tests/rows/components.node.test.ts` (124 rows).
- **Locally, Chromium, unmutated:** `components.node.test.ts` passes all 124 rows.
- **Mutations repeated in the three engines:** all seven. Each removes the mechanism of a required property: `RD-195` properties 1, 2 and 4 (M1), each of property 6's refusals (M2 to M4), `RD-191` property 1's control and _Variants_ row (M5) and its check of the markup (M6), and property 3's first item, an attribute whose absence the entry offers (M7). Each mutation fails the same rows in each engine. These are the rows in the implementer's Chromium record:

| Mutation | Rows that fail | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| M1: `readControls` ignores `defaults`, and the label check is off | CC5's three, CC6's first, CC7's first | 5 | 5 | 5 |
| M2: no check that a default is a literal of the type | CC11's refusal of a default outside the type | 1 | 1 | 1 |
| M3: no check of a default and an absence's label | CC11's refusal of both for `color` | 1 | 1 | 1 |
| M4: no check of two choices with one label | CC11's refusal of _Filled_ as the absence's label | 1 | 1 | 1 |
| M5: `readControls` ignores `alwaysPresent` | #848's first row | 1 | 1 | 1 |
| M6: `checkContent` without `RD-191`'s check of the markup | CC11's #848 row | 1 | 1 | 1 |
| M7: every attribute gets `alwaysPresent`'s choices, none with value `null` | #848's second row | 1 | 1 | 1 |

No mutation was read from the record alone.

## Property by property

| Property | Reading |
| --- | --- |
| `ContentEntry` has both `defaults` and `alwaysPresent` | Holds. Each field is documented as its decision describes it. `alwaysPresent`'s documentation says that its control and its _Variants_ row have only its values, and that the playground's markup gives the subject one of them. |
| `RD-195` 1: one choice per literal, in the type's order | Holds. `readControls` maps the type's literals in order and labels each one with its capitalized keyword. An attribute with a keyword in `defaults` gets those literals alone. CC5 reads the Buttons page's three controls, and M1 fails CC5. |
| 2: the default's keyword is the absence where the absence is offered | Holds. The keyword's choice has the value `null`. The second #848 row reads _Xsmall, Small, Medium, Large, Xlarge_, where only _Small_ has no value, as the ruling says. The row's title is _"should still offer the absence of Buttons' size, as its default's keyword"_. M7 fails it. |
| 3, first item: an attribute without a keyword, whose absence is offered, has the absence first | Holds. When `defaults` names no keyword for an attribute and `alwaysPresent` doesn't name it, the absence comes first, labelled by `absences` or _Default_. The extended FAB's `color` keeps _Tertiary_. |
| 3, second item: an attribute in `alwaysPresent` has only its literals | Holds. With no keyword and the attribute in `alwaysPresent`, `readControls` returns the literals, none with the value `null`. `extended-fab.ts` names `alwaysPresent: ['extended']` and no label for `extended`'s absence, and its markup writes `extended`. `checkContent` refuses a markup that lacks an attribute in `alwaysPresent` (M6). #848's first row reads _Open_ and _Closed_ (M5). The case of an attribute in both `defaults` and `alwaysPresent` is left to a later unit, as the ruling says: the code then keeps the keyword's `null`, and no entry has such an attribute. |
| 4: variants once per choice | Holds. CC7 is unchanged and fails under M1. #848's first row reads the extended FAB's _Variants_ row. |
| 6: the build's three refusals | Holds. `checkContent` keeps all three, and each message names the page's address, the attribute and the entry's file. M2 to M4 each fail one CC11 row. |
| `checkContent` keeps every check from both sides | Holds. The attributes of `omitted`, `absences`, `defaults` and `alwaysPresent` are checked against the declaration by name, and `RD-191`'s markup check uses `cutAtSubject`. The JSDoc lists both sides' failures. |
| `RD-172.md` keeps both status paragraphs | Holds. `main`'s paragraph of 2026-12-17 comes first, then the branch's of 2026-12-19, and the branch's markers on properties 7 and 8 stay. |
| The rows of both sides pass unchanged, except the second #848 row | Holds. `git diff --cc 9a4d061b5` of `components.node.test.ts` has no hunk, so each row of the merge is one parent's row, and `d10dbea98` changes only the second #848 row. The file passes 124 rows locally in Chromium and in all three CI jobs. |
| `RD-195`'s amendment gets its status | Holds. `1556e3af4` adds _"**Implemented** by #868 for property 3's second item"_ in a commit after the merge. |
| #802 r3 property 9 | Holds. The recheck at `93424cfab` read the five witnesses, and the merge leaves CC5 to CC7 and CC11 unchanged. They pass in the three engines. |
| #802 r3 properties 1 to 8 | Hold, as the feature proof read them. The merge changes no source or row of the button family. `button-group-leave.browser.test.ts` and `button-default-keywords.browser.test.ts` pass in CI's three jobs on the head. |

## Findings

None. The merge resolves the recheck's `recheck-1`: #868 merges with `main` and `verify` passes on its head in Chromium, Firefox and WebKit. `recheck-2` is answered by `RD-195`'s amendment, which the merge implements.
