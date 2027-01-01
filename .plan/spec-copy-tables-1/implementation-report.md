# The M3 column under a bold head, and the token tables' titles: implementation report

**Written 2027-01-01 by the architect, who also wrote the [plan](spec-copy-tables-plan.md),** on `repo/spec-copy-tables-1`, for [#1288](https://github.com/ausginer/material-x/issues/1288) at revision 1 and [#1346](https://github.com/ausginer/material-x/issues/1346) at revision 0. The base is `main` at `80de3c542`.

## What changed

- **The converter** compares a head cell with the two columns' names without its bold marks. A table with a bold head loses its _M3_ column and its rows marked _Not recommended_, and its page's head names it.
- **The build** writes a token table's title without the spaces at the ends of its set's name. The converter does the same with a caption's custom label.
- **The copy:** the four pages were pulled again at the copy's release, `2026-12-17_12-20-16` ([reports](checks/pull-reports.md)). Their diff is the table, the line in the page's head and the date of the pull. Typography's diff is the title. Besides these, only the manifest's dates and hashes changed.
- **The store** is as it was.

## Witnesses

| Plan's row | Where | Before the repair | After it |
| --- | --- | --- | --- |
| 1 | `convert.node.test.ts`, _with a bold head (#1288)_, two rows | Both fail: the column and the row stay, and no part is named | Pass |
| 2 | The copy, with the [probe of the heads](probes/variant-heads.mjs.txt) | [Four tables](checks/before.txt) have the column | [None](checks/after.txt) has it, and each of the four heads names its table |
| 3 | `build.node.test.ts`, _should write a table's title in bold…_ | Fails: the parser gives the asterisks as text | Passes |
| 4 | The site's `spec-rendering.node.test.ts`, _#1346: bold text_, two rows | On a build of the old copy, both fail, and the first names Typography's title alone | Both pass |
| 5 | `convert.node.test.ts`, _should write a caption's custom name in bold…_ | Fails | Passes |

The [probe of the marks](probes/marks-as-text.mjs.txt), with another CommonMark parser, finds one text with bold marks before and none after.

## Checks

- The tool's tests: 111 pass. `just m3-spec-check`: the copy matches the store. The root's `just typecheck` passes, and so does lint on each changed file.
- The site's rows that read the copy, `spec-rendering`, `spec-files` and `spec-page`, in Chromium on a fresh build: 139 pass.
- The site's other rows, and Firefox and WebKit, didn't run here.

## Notes for the review

- **The caption's label isn't named by #1346.** Its text says that the tool keeps the spaces of the pages' own text outside the marks, which was false for this one field. No label in the copy has such a space, so the repair changes no page.
- **No table of the copy shows a dropped row.** None of the four has a row marked _Not recommended_, so only witness 1 covers that part.
- **The lockfile's diff is long and changes no version.** `satteri` and its parts moved from the site's `node_modules` to the root's.
