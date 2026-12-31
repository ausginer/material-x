# Recheck of the scroll field after #1270 (repo:RD-262, repo:RD-276, #956, #1205)

**Verdict at `3cb2c519a`: no finding. Nothing holds the unit, and `verify` passes on this head.** The resolution keeps both sides, each address of the branch is under `/material-x/`, and `RD-262` changes in two words.

**Read at** `3cb2c519af9df03fddc5b35c14d3e74f983312bd`, against `ee1850c63` and `main` at `2c1e243f7`, the two parents of the merge `703e9ca13`. **Contract:** [_After #1270_](../../scroll-field-1/closure-acceptance.md#after-1270), [`RD-262`](../../decisions/RD-262.md) and [`RD-276`](../../decisions/RD-276.md).

**Scope:** the merge's resolution, the new addresses and the two words of `RD-262`. **Not covered:** the units that `main` brought, which have their own reviews; and the element's own files in Firefox and WebKit on the merged tree. The [last recheck](recheck-3-claude.md) ran those at `a0fdd9d38`, and the reason that it still holds is below.

## The merge

- **One file conflicted, and only it was written by hand.** `git show --remerge-diff 703e9ca13` differs from Git's own merge in `packages/site/tests/rows/components.node.test.ts` alone.
- **The resolution keeps both sides:** #1270's `BUTTONS_PATH` and its paths in CG1's list, and this branch's `SCROLL_FIELDS` and its entry in that list. `SCROLL_FIELDS_PATH` is new, written as `BUTTONS_PATH` is.
- **Git merged three more files that both sides changed:** `components-entry.ts`, `roadmap.node.test.ts` and `spec-page.node.test.ts`. Against `main`, each has this branch's change and nothing else.
- **The field itself is as accepted.** Its source, its tests and its images are the same files as at `90fd0395f`. No module that it imports directly is among those that `main` changed, and `main`'s one change in the source of `@ydinjs/core` removes a function that nothing used.
- **`main` has one more commit since, `eee5b7d84`.** It merges into this head without a conflict, read with `git merge-tree`. Nothing was run on that result.

**So the diff outside `.plan/` is the merge of `main` and the acceptance's list alone,** which is the acceptance's condition for no new acceptance.

## The addresses

- **`3cb2c519a` changes the lines that the acceptance lists, and no other line of the rows:** the tile's `href`, _previous_ and _next_, CS1's link and All buttons' page, and CG1's two paths. The Storybook link stays at `/storybook/`.
- **No old address is left** in what the branch adds outside `.plan/`. The other `components/…` there are the spec copy's addresses and Material 3's own pages.
- **The built site agrees.** The tile, the spec page's status fact and the sitemap name `/material-x/components/scroll-fields/`. The component page links `/material-x/spec/components/scroll-fields/` and `/storybook/?path=/docs/selection-scroll-field--docs`. None of these pages links an address under `/components/`, `/spec/` or `/get-started/`.
- **`/components/scroll-fields/` has no redirect, and none is due.** The page was never published there, and the old sitemap doesn't list it. The old address of its spec page has one.

## RD-262

**Properties 1 and 4 say `/material-x/spec/` where they said `/spec/`, and nothing else in the file changes.** It is a re-pointed address, which [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decision-is-atomic) lets be made in place. No other `/spec/` is left in `RD-262`, `RD-225` or `RD-264`.

## Runs

- **`verify` passes** ([run 52832024494](https://github.com/ausginer/material-x/actions/runs/52832024494)): `chromium` with 439 of 439 files, the field's visual file among them, `site-chromium`, `docs`, `static`, `windows` and `measurements`. `firefox`, `webkit`, `site-firefox` and `site-webkit` are skipped there.
- **The site's rows in the three engines, here:** 65 rows, and each passes in Chromium, Firefox and WebKit ([output](checks/recheck-4-site.txt)). They are the rows of #956 and each other row that names the scroll field, CP1, CS1, CG1, RM5 and SP12, and all of `move.node.test.ts`. The other rows of the first three files ran in `verify`'s Chromium alone.
- **Mutations:** none repeated and none read from the record. The commits change addresses in rows and no mechanism, and the acceptance asks for none.
- **Images:** no proposal is owed. The merge and `3cb2c519a` change no image, and the 8 of #1206 pass in `verify`.
