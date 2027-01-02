# The text fields' new token set: implementation report

**Written 2027-01-01 by the implementer,** on `tproc/text-fields-set-1`, for [#1287](https://github.com/ausginer/material-x/issues/1287) at revision 1, under [`repo:RD-28`](../decisions/RD-28.md) properties 2 and 6. The base is `main` at `123f97c75`, with `2992e0828` (#1361) merged into the branch.

## What changed

- **The store** is converted from Material's release `2026-12-17_12-20-16`, database 42.1.24. On 2027-01-01 that is the site's current release, and every page of the copy is at it.
- **The [update report](checks/update-report.md):** 50 tokens added, all in `md.comp.text-fields`; 0 removed, 0 deprecations added, 0 selected values changed, 0 conflicts.
- **The store's files:** `manifest.json`, the new `sets/md.comp.text-fields.json`, and `sets/md.sys.measurement.json`, where `space25` moved to another place in the list with the same content. The update report doesn't show a move.
- **The copy** was built again with `just m3-spec-build`, and no page was pulled. The Text fields page has the new set's table in place of its gap. Every other changed line names the store's release or is a page's hash.
- **No source file changed.** The converter accepts the release as it is.

## Properties of #1287

| Property | Reading |
| --- | --- |
| 1. The store's release and set | `manifest.json` names the release, the database and the set. The store's reader lists 50 tokens in `md.comp.text-fields`, none deprecated, and selects a value for each |
| 2. The page's table | `m3-spec/pages/components/text-fields.md` has 50 rows of the set and no line that starts with _Gap:_. The built site's page names the same 50 tokens |
| 3. Nothing adopted in material-x | No file of `packages/material-x` changes. **The difference in material-x's generated CSS is empty:** its 853 built files, 93 of them `.css.js`, are byte-identical before and after the update |

For property 3, the whole package was built before the update and again after it, with `just _test-builds`, `just build-prepare` and `just build-lib`. Every `.js`, `.d.ts`, `.css` and `.map` file outside `src`, `tests` and `node_modules` was compared with `diff -rq`. The second build wrote every `.css.js` file anew.

A second run of the update leaves the store byte-identical.

## Checks

Before #1361 was merged into the branch, in Chromium:

- tproc's tests: 379 pass, and its typecheck passes.
- The site's rows, all files: 1356 pass.
- material-x's spec project: 4604 pass, 2 fail and 1 is skipped. The failures aren't from this update, as [below](#a-row-that-fails-under-load).

After it: the copy's tool, 111 pass; tproc, 379 pass; the site's three files that read the copy, `spec-rendering`, `spec-files` and `spec-page`, 139 pass; and `just m3-spec-check` says that the copy matches the store. The merge changes no file of material-x or tproc, so their builds weren't compared again.

Firefox and WebKit didn't run here.

## A row that fails under load

`packages/material-x/tests/list/sortable-list.spec.browser.test.ts`, _should render the state layer on … in a pointer drag_, reads the ripple's opacity once after the lift and doesn't wait for its animation. On a busy machine it reads a value below the token's 0.1, such as 0.067.

The file ran 14 times, with the old store and with the new one:

| Order | Store | Load average | Failed rows |
| --- | --- | --- | --- |
| In blocks | New, 2 runs | Not read | 1 in each run |
| In blocks | Old, 2 runs | 44 after the last run | 0 |
| Alternating | Old | 43 | 2 |
| Alternating | New | 51 | 2 |
| Alternating | New | 57 | 3 |
| Alternating | Old | 62 | 1 |
| Alternating | Old | 58 | 0 |
| Alternating | New, New, Old, Old, New | 47 to 29 | 0 |

It fails with the old store too, so the update isn't the cause. That the animation is still running is inferred from the values. It isn't repaired here, and it is proposed for registration.

## Gaps that stay

The copy has two other token gaps, _Icon button_ and _Spacing_. Both were there before this update, and the new release has no set for either.
