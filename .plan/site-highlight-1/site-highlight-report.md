# Syntax highlighting of the site's code examples: the implementer's report

The implementer's report for #1081, on `repo/site-highlight-1`, from `36c835b4a` with `origin/main` at `3ba4feb34` merged. It implements [`repo:RD-245`](../decisions/RD-245.md) on its [plan](site-highlight-plan.md). Written on 2026-12-24.

## What was built

- **The highlighter** is `packages/site/src/code/highlight.ts`, which only the build imports. Shiki's grammars read the code. A theme of the site's own maps their scopes to the six kinds, so Shiki chooses each part's kind and the site has no scope matching of its own. A missing or unknown language fails the build with the example's text.
- **An example names its languages** in `snippets.ts` and `pre-release.ts`: a snippet's `code` is now a list of files, each with its language. `snippetText` gives the same text as before.
- **The colors** are in one sheet, `src/styles/code.styles.css`.
- **The _Markdown_ view** loads `/spec/<address>.highlighted.txt`, which an endpoint beside the `.md` one writes. The view draws it once and keeps it.
- **The playground's script** writes a start tag from the parts that `start-tag.ts` gives it, each with its kind.
- **`shiki` 4.6.0** is in the site's `devDependencies`. The lockfile gains that one line and no package.

## One defect that the pictures showed

Home's spec band gives the role `on-surface-variant` another color, for its buttons. The excerpt in the band inherited it, so its comment was teal, against `RD-245` property 7. The sheet now takes the role's color at the root. SH7 read Get started alone and missed this. It now reads Home too, and fails without the repair.

## Sizes

With gzip, the base against the branch ([output](checks/sizes.txt), [probe](probes/sizes.ts.txt)):

|  | More than before |
| --- | --- |
| Get started | 448 bytes |
| Home | 241 bytes |
| A component's page, median | 164 bytes |
| A spec page, median | 168 bytes |
| `/spec/` | 143 bytes |
| The components' script, which has the playground | 98 bytes (190 without gzip) |
| The spec pages' script | 29 bytes (44 without gzip) |
| The _Markdown_ view, when it is opened | 215 bytes in the median, 679 at most |
| The deployed site | 79 more files, 2.9 MB, or 0.55 MB with gzip |

Pagefind indexes the same 112 pages and 24,690 words.

## The build's time

**The step that writes the pages takes about 2 seconds more:** 5.1 and 4.0 seconds before, 6.7 and 6.1 after ([output](checks/build-time.txt)). The whole build took 69 and 63 seconds before, and 65 and 97 after. The snapshot is most of it, and from one build to the next it varied by more than these 2 seconds, so the whole build's time doesn't show the unit's cost.

## The largest Markdown view

`styles/typography` has 842 colored parts. In Chromium, writing and laying it out took 27 to 38 ms, against 19 to 28 ms for plain text ([output](checks/markdown-view.txt), [probe](probes/pictures.ts.txt)). A second series under a higher load read 37 to 89 ms against 28 to 66.

## Rows

SH1 to SH7 are in `packages/site/tests/rows/highlight.node.test.ts`, 58 tests.

- **Each of the plan's mutations fails its row** ([output](checks/witnesses.txt)).
- **Firefox and WebKit:** the file passed in both, 56 tests in each, before the repair above and its two tests. CI's run reads the rest.
- **The whole site suite in Chromium,** at `fb6256b29`: 946 of 951 passed.
  - **Three failures were this unit's,** in rows that the plan doesn't name. SP1 allows no file under `/spec/` that it doesn't list, twice, and #850's row of a Markdown that can't load made only the `.md` file fail. SP1 now lists the highlighted files, and #850's row makes them fail.
  - **Two were time limits,** one of FN3 and one of PK12, at a load average of about 43. Both passed when they ran again at a lower load.
  - SP8's first row now also refuses a request for the highlighted file. After these changes, the two spec files' 85 tests pass.

## The pictures

In [`screenshots/`](screenshots/), each kind of block from the finished build, one sheet for each theme and width ([probe](probes/pictures.ts.txt)): 1280px [light](screenshots/light-1280.png) and [dark](screenshots/dark-1280.png), 400px [light](screenshots/light-400.png) and [dark](screenshots/dark-400.png), and [forced colors](screenshots/forced-1280.png) at 1280px. At 400px the site's bottom bar covers the end of a tall block, because the picture is of the window. In forced colors every part has the one system color.

## Differences from the plan

- **SP1 and #850's row changed,** as above. The plan names SP8 alone.
- **The build costs less** than the plan's 4 to 6 seconds, because Shiki applies the theme itself and doesn't explain each part's scopes.
- **`:root` in the CSS example has the attribute's color,** as in the plan's trial. The grammar calls a pseudo-class an attribute name, and the table of `RD-245` doesn't list it.

## Not checked

- A real forced-colors mode of an operating system: Playwright emulated it in Chromium only.
- GitHub Pages' own compression of the `.highlighted.txt` files. The sizes are from gzip here.
