# #612, the site serializes each element's upgraded root into its pages: recheck after #626

**Files read at `d00dd9bcd`**, the head of `material-x/prerender-links-1` and of #612, from `origin`, detached in slot c, after `aube install --frozen-lockfile` and `just _package-builds`. The [recheck](recheck-claude.md) accepted the code at `e67207a78`, committed as `5d3d6feb8`. Three commits follow it:

- `07509432d`, a merge of `origin/main` at `de4f4ed88`;
- `bece63536`, PL-4's focus row for `mx-navigation-item` made plain, with the report's [section](../../prerender-links-1/prerender-links-report.md#after-626-the-navigation-items-focus-row-is-plain) and its [runs](../../prerender-links-1/checks/merge-626.txt);
- `d00dd9bcd`, the architect's texts: the plan's PL-4 and status, and item 2 of the first [ruling](../../prerender-links-1/review-ruling.md).

Written by the reviewer on 2026-12-08.

**Governing records:** #570, with `repo:RD-143` as the recheck read it; the plan's PL-4 and the first ruling's item 2, as amended at `d00dd9bcd`; #622, closed by #626 (`f5c1d6de6`) on 2026-12-07. The evidence is [`checks/recheck-626-runs.txt`](checks/recheck-626-runs.txt), [`checks/recheck-626-ci.txt`](checks/recheck-626-ci.txt) and [`probes/recheck-626.sh`](probes/recheck-626.sh).

**Verdict: accepted at `d00dd9bcd`. No findings.** What the recheck said #612 still owed, a row that is plain in Firefox once #626 is on `main`, is done.

## The row

- **The change.** In `packages/site/tests/rows/snapshot.node.test.ts`, PL-4's focus row is one plain `it` for each of the three link elements.
  - The `it.fails` for `mx-navigation-item` in Firefox is gone.
  - The title no longer has _", and fails in Firefox (#622)"_.
  - `ENGINE`, which only that condition read, is no longer imported.
  - The row's body is unchanged.
- **It passes plain in each engine.** The site's `tests/rows/snapshot.node.test.ts` passes 63 of 63 in Chromium, Firefox and WebKit, and the three focus rows pass in each.
- **It fails without #626's change, in Firefox.** I took `navigation-item.ts` as at `f5c1d6de6^`, before #626, and the rows' global setup rebuilt material-x and the site. Firefox then fails the `mx-navigation-item` row alone, with `expected { isKept: true, isCleared: true, …(1) }`. Chromium and WebKit pass it.
- **The engine difference is #622's.** Firefox doesn't delegate `focus()` from the navigation item's `display: contents` host. The other two engines do, which is why the row passed there before #626.

| `navigation-item.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| as at the head (#626's) | 63 passed | 63 passed | 63 passed |
| as before #626 | 63 passed | **the navigation item's focus row fails** | 63 passed |

- **`verify` run 48145670594 on `d00dd9bcd` concluded success,** read after it completed ([CI](checks/recheck-626-ci.txt)).
  - `scope` chose full mode.
  - The site's `tests/rows/snapshot.node.test.ts` ran 63 rows in each engine job. The navigation item's focus row passed in Firefox as a plain pass, not as an expected failure.

## The merge

`07509432d`'s parents are `5d3d6feb8` and `de4f4ed88`. `git merge-tree --write-tree 5d3d6feb8 de4f4ed88` reports no conflict, and its tree, `1bae78801`, is `07509432d`'s tree. So the merge has no hand edit. Against `de4f4ed88`, the branch changes nothing in `packages/material-x` outside its own work. Its `navigation-item.ts` is #626's.

## The texts

- **The plan's PL-4** drops _"For `mx-navigation-item` it is expected to fail in Firefox until #622 is repaired, and its title names #622."_ It quotes the sentence in a dated amendment, which says that #626 repaired #622 and that the row is plain in every engine at `bece63536`. That matches the row and the runs above.
- **The plan's status** adds that PL-4 was amended on 2026-12-08, after #626 repaired #622.
- **The ruling's item 2** keeps its text and gains a _Superseded_ note that says the same and points to the plan's PL-4. Item 3 asks the report for _"the expected failure"_. That stays as history, because the report's sections before the new one describe the row as it was, and the new section says so.
- **The links resolve.** Both notes link the report's anchor `#after-626-the-navigation-items-focus-row-is-plain`, and the report's heading _"After #626: the navigation item's focus row is plain"_ gives it.
- **No other expected-failure text is left.** At `d00dd9bcd`, neither the plan nor the site's tests has an `it.fails` or an expected failure for the row.

## Scope

**Covered:** the three commits after `5d3d6feb8`, the site's `tests/rows/snapshot.node.test.ts` in the three engines with and without #626's change, the merge's tree, and `verify` on the head.

**Not covered:** the site's other row files locally, which the implementer ran on the merge and CI passed; Safari.

**#612 changes `.github/workflows/verify.yml`,** so the owner merges it.
