# The live example in the site's code card: report

**Written 2026-12-25 by the architect, who did the whole unit, on `repo/code-card-1`,** for [#1131](https://github.com/ausginer/material-x/issues/1131) revision 0, by [`repo:RD-250`](../decisions/RD-250.md) and the [plan](code-card-plan.md). The code is `be0919206`, from `main` at `8e055f61b`. The plan held, and nothing in it changed.

## What changed

- **The card's last part is a preview:** the label _Preview_ on a line of its own, and under it the example in the middle. Its class is `code-preview`.
- **The dotted grid has a sheet of its own,** `dot-grid.styles.css`, which the playground and the card use. The playground looks as it did.
- **No script changed,** and neither did the snippets, the code's colors or the example's source. In the search index the label is a word apart from the example, as _Renders_ was.

## Pictures

Of the built site in Chromium, at 320px, 840px and 1280px in both schemes: [Home](pictures/implemented-home.png) and [Get started](pictures/implemented-get-started.png). [In forced colors](pictures/implemented-forced.png), Get started at 320px in Chromium and Firefox. Firefox draws the same forced colors for both schemes. [The probe](probes/pictures.ts.txt) takes them.

## Rows

New, in `packages/site/tests/rows/code-card.node.test.ts` under _"#1131: the preview"_: ten rows, on both pages.

**The runs,** one engine at a time, of the eight files that read the card, the playground, the search and the built pages:

| Engine | Build | Result |
| --- | --- | --- |
| Chromium | the recipe's own, with `gates`, `snapshot` and all the rows' builds | 542 of 542 pass |
| Firefox | the build of Chromium's run, not built again | 496 pass, 3 are skipped, 6 fail |
| WebKit | the same | 494 pass, 5 are skipped, 6 fail |

The new rows pass in the three. No failure in Firefox or WebKit is the unit's:

- **Four in each** read the output of a build that must fail, which a run without the builds doesn't have. They pass in Chromium's run, and don't depend on the engine.
- **Two in each** failed once on a loaded machine, whose load average was about 20 over the last 15 minutes of the run, and passed five times of five alone: in Firefox, the section bar's frames with the script refused (CC4) and Enter in the search field (G10); in WebKit, the filter after a reload (CP4) and Tab over the links of `/components/` (PL-1).

**The mutations,** each made in the built pages and read in Chromium:

| Mutation | Rows that fail |
| --- | --- |
| The example at the row's start | The six of the middle, and the one with the text at 200% |
| The label laid over the example | The one with the text at 200% |
| The label at the end | The six of the middle, and the one with the text at 200% |
| The card without the shared grid | The grid's |
| The card with a grid of another size | The grid's |
| The preview with square corners | The grid's |
| The label _Renders_ | The two of the label |

**The scan** of `repo:RD-247` has no finding in the six files.

## Not read

- `verify`'s run on the pull request.
- A phone, and Safari itself, in forced colors too.
- A screen reader. The label is text before the example, as _Renders_ was.
