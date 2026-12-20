# #885 (Closes #881), the FAB page's token set: feature proof

**Files read at `e3c05b7ef`**, the head of `repo/site-fab-tokens-1` and of #885, in slot c. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#881](https://github.com/ausginer/material-x/issues/881) r0, read with `node .scripts/finding.ts 881`. No decision governs it. The unit has no plan and no record entry of its own. The implementer's reading of the fault is in the pull request's description only.

**Verdict: accepted at `e3c05b7ef`.** No finding.

- #881's required property holds: the entry names `md.comp.fab` alone, and the built page's _Tokens_ section shows that set and not `md.comp.fab.small`.
- The witness's row fails in Chromium, Firefox and WebKit when the entry names the small set again, and when it names both sets.
- `verify` passed on this head.

## Scope

- **Read:** the unit's commit `5890ad549..e3c05b7ef`, which changes `packages/site/src/components/content/floating-action-button.ts` and adds one CC8 row to `packages/site/tests/rows/components.node.test.ts`. Also #881 r0 and its comment, the pull request's description, tproc's sets `md.comp.fab*`, and `mx-fab`'s `fab-like.ts` and `styles/default/tokens.ts`. The branch's other commits, up to `5890ad549`, are on `main` and aren't the unit's.
- **From CI:** `verify` run [50618029423](https://github.com/ausginer/material-x/actions/runs/50618029423) on `e3c05b7ef`. Every job passed, except `records` and `deploy`, which were skipped. In its `firefox` and `webkit` jobs, `components.node.test.ts` passes with 137 rows, the new row among them: the file holds 137 rows at this head.
- **The affected files** are `components.node.test.ts`, which the unit changes and whose CC8 rows read the entry's sets on the built page, and `snapshot.node.test.ts` and `gates.node.test.ts`, which read the build that the entry feeds.
- **Ran locally** ([transcript](checks/mutations.txt)), one engine at a time:
  - **Chromium, unmutated:** the three affected files, 174 of 174 rows.
  - **The two mutations below** in the three engines, with only the new row selected.
  - **A reading of the built page** after a clean `just build`: the _Tokens_ section's sets are `["md.comp.fab"]`, the page names `md.comp.fab.container.height`, `.width` and `.shape`, and it doesn't name `md.comp.fab.small`.
- **The machine was shared** with other slots' runs. Each failure of a mutation is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** the other content entries, which #881 leaves unread too, such as the extended FAB's `md.comp.extended-fab.small`.

## What had to hold

| What | Reading |
| --- | --- |
| Property 1: the entry names `md.comp.fab` in place of `md.comp.fab.small`, and no token set of a FAB size that `mx-fab` doesn't draw | **Holds.** The entry reads `tokenSets: ['md.comp.fab']`. `mx-fab`'s `FABSize` is `'medium' \| 'large'`, its regular size is drawn while `size` is absent, and its default styles read `md.comp.fab`. The built page shows that set alone. M1 and M2 fail the row in the three engines. |

**The witness** is the reading of the entry above and the new CC8 row, which reads the set name of each `token-set` table on `components/floating-action-button` in the built site, and expects `md.comp.fab` and not `md.comp.fab.small`, as #881 asks. The row reads the built HTML with parse5 and opens no browser, so its reading doesn't depend on the engine.

**Repeated in the three engines:** both mutations. M1 removes the property's mechanism. M2 checks the row's second assertion, which M1 doesn't reach.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `tokenSets: ['md.comp.fab.small']`, the entry before the unit | fails: `expected [ 'md.comp.fab.small' ] to include 'md.comp.fab'` | the same | the same |
| M2: `tokenSets: ['md.comp.fab', 'md.comp.fab.small']` | fails: `expected [ 'md.comp.fab', 'md.comp.fab.small' ] to not include 'md.comp.fab.small'` | the same | the same |

**Read from the implementer's record (Chromium, at `5890ad549` with only the row added):** the row fails with `expected [ 'md.comp.fab.small' ] to include 'md.comp.fab'`, as the pull request's description says. That is M1's reading, and my M1 runs at `e3c05b7ef` agree.

**Read, no finding:**

- tproc's store also holds `md.comp.fab.primary.small`, `md.comp.fab.secondary.small` and `md.comp.fab.tertiary.small`, the small size's colour sets. The row doesn't read their absence, so an entry that named one of them beside `md.comp.fab` would pass it. #881's witness asks the row for `md.comp.fab.small` only and leaves the rest of the clause to the reading of the entry, which names none of them. The row is the witness that #881 states.
- CC8's first row compares each page's tables with its entry's sets, so it passes under M1 and M2. The new row is the one that reads the FAB page's choice of set.

## Findings

None. The pass found no defect in the unit at `e3c05b7ef`.

## Next

The unit is ready for the architect's acceptance of #881 and for merging. No obligation stays open.
