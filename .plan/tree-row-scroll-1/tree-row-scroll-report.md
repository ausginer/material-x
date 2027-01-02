# The row of the spec pages' tree waits for the browser's scroll: the report

**Implemented 2027-01-01 by the architect, on `repo/tree-row-scroll-1`,** from `6f0d77d17`, as [the plan](tree-row-scroll-plan.md) for #1384, revision 0, says. Only the row _"should show each of the tree's links whole in the list when Shift+Tab reaches it"_ in `packages/site/tests/rows/spec-page.node.test.ts` changes. The readings are in [`readings.txt`](checks/readings.txt).

## What changed

- **At each stop the row polls** until the focused element is whole in the list or is outside it, with the limit of 1 s that the file's other polls have.
- **The poll reads the text of an element that isn't whole in the list,** and the row stops at the first one. The old failure said `{ name: 'a', isInside: false }`, which names no link.
- **The row still counts the links that the keyboard reaches.**

An implementer's version of the row, which the coordinator passed on, has the same approach. This one was written anew.

## Witnesses

| Property | Case | Result |
| --- | --- | --- |
| 1 | WebKit, 50 runs of the old row | 7 fail |
| 1 | WebKit, 50 runs of the changed row | All pass |
| 2 | Firefox, without the list's `scroll-padding-block` | Fails: _expected 'Navigation rail' to be null_ |
| 2 | Chromium and WebKit, the script's `focus()` with `preventScroll`, so that the last link stays whole under the list's edge | Fails in each: _expected 'manifest.json' to be null_ |

The third case isn't one of the issue's witnesses. It shows that the poll doesn't hide the state that the old row failed on, when that state lasts. Each failure of property 2 came from the poll's limit and not from the row's timeout.

Nothing else is mutated, and the changed row passes in Firefox too. The whole file passes in Chromium: 133 rows.

## How the runs were made

[`rows.config.mts`](probes/rows.config.mts.txt) repeats the row against one build of the site, without the tests' own builds. Each run has a page and a context of its own, and the runs of one case share the browser's process. It uses [`no-build.ts`](../picker-held-page-1/probes/no-build.ts.txt) of #1330's unit.

## Checks

The format, the lint and the package's typecheck pass. The legacy scan names one line of the file, which the unit doesn't touch.

## Not read

- Safari itself.
- The whole file in Firefox and WebKit, which the review and the merge queue run.
- The site's other rows that read a box after a script's `focus()`, which #1384 leaves out.
