# Descriptions and link previews: the implementer's report

**Status: in progress, stopped on 2026-12-24 for a restart of the container.** For #1036, [`repo:RD-240`](../decisions/RD-240.md) and the [plan](site-descriptions-plan.md), on `main` at `458ef2d87`. No pull request is open.

## Done

- **The code** of all seven properties, with rows SD1 to SD4 in `packages/site/tests/rows/descriptions.node.test.ts`. `listPages` is in `tests/support/site.ts`, with the same text as in #1054.
- **The picture:** `link-preview.png`, drawn by `src/preview/integration.ts`, is [here as built](preview-built.png), 64,873 bytes.
- **The 79 `/spec/` descriptions** are equal to those in [`readings.txt`](checks/readings.txt), compared by a script.
- The site's `typecheck` passes. `fmt` and `lint` were clean before the last edit of `Page.astro`, which was formatted after it.

## Read in part

The site's suite in Chromium was stopped before it ended. Its builds passed. **SD1 to SD4 had given no result.** Three files had reported failures:

| File                    | Failed                                         |
| ----------------------- | ---------------------------------------------- |
| `fonts.node.test.ts`    | 13 of 41                                       |
| `home.node.test.ts`     | 4 of 64                                        |
| `snapshot.node.test.ts` | 2 of 32, the two that serialize the site again |

Most of them ended at about 30 s, or at 120 s or more, and the machine's load average was near 80 shortly before. An earlier build also failed in the snapshot, on a 30 s limit for `/spec/components/menus/`, and that page serialized when it was read with one other page. So the load is the likely cause, but **no run has shown it: these rows must pass before the unit is done.**

## Left

1. Run SD1 to SD4, and then the suite, in Chromium: `just test --project rows` in `packages/site`.
2. The plan's mutations for SD1 to SD4, and by hand that a build whose font file is missing fails.
3. The table with each page's title and description, in this folder, for the owner.
4. The time that the picture adds to the build, and the HTML that a page gains.
5. Merge `main` if #1054 has landed, whose `listPages` is the same.
6. The pull request, with _Closes #1036_, and then the status sentence of `RD-240`.
