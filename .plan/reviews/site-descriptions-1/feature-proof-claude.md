# Feature proof of the descriptions and link previews (#1066)

**Status: complete, with one blocking finding, so no head is accepted yet.** One of the unit's rows fails when the tests run from the repository's root, so `verify` fails in all three engines. What the site publishes is right: I found no wrong text, address or picture. Three smaller findings don't block.

- **Read at** `71c53a2c7`, on `repo/site-descriptions-1`, 2026-12-24.
- **Against** [`repo:RD-240`](../../decisions/RD-240.md) and the [plan](../../site-descriptions-1/site-descriptions-plan.md) (SD1 to SD4). The [report](../../site-descriptions-1/site-descriptions-report.md) was read as a claim.
- **Evidence:** [readings](checks/readings.txt), [mutations](checks/mutations.txt) and [probes](probes/), and `verify`'s full run 51608316887 on the reviewed head.
- **Not covered:** the look of the picture and of the texts, which the owner judges, and how a chat draws a live link, which is the plan's step 5.

## Findings

### The row of the components' summaries fails from the repository's root (reviewer-1, tier B, blocking)

- **Current behavior.** SD3's _should be the summary on each component's page_ calls `readContentEntries()` with no directory. The function then looks for `src/components/content` in the directory that the run started in. From `packages/site` it is there. From the root, the row fails with `ENOENT`.
- **Reproduction.** CI runs the tests from the root. It is the only failure in the `chromium`, `firefox` and `webkit` jobs of run 51608316887. Locally, the file run from the root fails on the same row in the three engines' projects, and passes 13 of 13 from `packages/site`, which is how the implementer ran it.
- **Why it is a problem.** `verify` can't pass, so the pull request can't merge. The row also shows nothing about `RD-240` property 2 in CI. The property itself holds: from `packages/site` the row passes, and it fails when a page doesn't use its summary.
- **Required property.** The row gives the same result from the root and from the package. `components.node.test.ts` states this rule above its own readers and gives each one its path.

### Home's stylesheets changed order (reviewer-2, tier C, not blocking)

- **Current behavior.** On `main`, the layout's `chrome.styles.css` comes before `home.styles.css` on Home, so Home's rule wins when two rules are equally specific. In this head it comes after, and the layout's rule wins. Two builds of each source gave the same order each time. No other page's order changed, and the report doesn't mention it.
- **Effect today: none.** In Chromium, at four widths and in both schemes, Home's computed styles and boxes are those of `main`'s source.
- **Why it is a problem.** A later rule of `home.styles.css` that is meant to override an equally specific one of the layout has no effect, and only on Home. The plan says that the unit changes nothing that a page draws, and here that now depends on no such pair existing.
- **Required property.** A page's own styles come after the layout's, or nothing depends on their order.

### The picture's alternative text names a colour that the theme decides (reviewer-3, tier C, not blocking)

- **Current behavior.** `og:image:alt` ends with a fixed _on a green plate_. The plate has the default theme's `primaryContainer`, which is green today.
- **Why it is a problem.** The build draws the picture so that a change of the theme can't leave it stale. After such a change, the text would be wrong on 112 pages, and no row would fail.
- **Required property.** The text describes the picture that the build drew, as the plan asks.

### No row reads what the picture shows (reviewer-4, tier C, on the plan, not blocking)

- **Current behavior.** SD4 reads the size, the weight and one corner. With the name, the heading and the mark hidden, the build writes an empty picture in the surface colour, and SD1 and SD4 pass.
- **Why it is a problem.** `RD-240` property 5 says what the picture shows. The plan leaves that to a reading by hand, which covers this build and not a later one.
- **Required property.** Either a row fails on a picture without its content, or the plan says that only the reading by hand holds this part. That is the architect's call.

## The merge with #1054

- **It doesn't merge cleanly.** Read against its head `d31ef73e2`, there is one conflict, in `packages/site/astro.config.ts`: each side adds an import and an integration at the same two places. Keeping both sides resolves it. `Page.astro` and `get-started/index.astro` merge by themselves, and both sides have the same `listPages`. The plan's _Order of work_ doesn't foresee this conflict. The second of the two to merge has to resolve it.
- **The addresses are right under #1054.** It publishes the site at the same base, `https://ausginer.github.io/material-x/`, and copies the whole build there, the picture included. On the resolved merge, each of the 112 pages has the `og:url` that `sitemap.xml` lists for it, and `og:image` names a file of the build.
- **Rows on the resolved merge:** `descriptions`, `publish` and `output` pass in Chromium from `packages/site`, 31 of 31. I didn't run `docs-build` or `docs-smoke` on it.
- **Before #1054 merges,** nothing publishes the site, so no preview points to a missing page.
- **With `main`** at `6b64f4e93`, which has #1050, the branch merges cleanly. I didn't run rows on that merge.

## What holds

- **The texts of `/spec/`.** I derived the 79 descriptions from the copy with a separate reader, and all are equal to the build's: 44 from the page's opening, 34 from the _Components_ page and one from the title.
- **The table for the owner.** All 113 rows of `page-texts.md` are the build's titles and descriptions.
- **The other texts.** Those of Home, `/roadmap/` and `/spec/` are on their pages, word for word. The two new ones, of `/components/` and `/get-started/`, agree with what those pages offer.
- **The picture.** The build draws the same bytes as `preview-built.png`. It shows the name, the heading and the mark on its plate, in the light colours.
- **The font.** The build fails with a missing font file, with a file that isn't a font, and with a page that declares another family.
- **A page without a description** is a type error in `astro check`.
- **The pages themselves.** Against `main`'s source, only the title and the new data differ in the HTML, but for Home's order of styles (reviewer-2) and an apostrophe that `/spec/` writes as an entity.
- **The affected files, unmutated, in Chromium,** from `packages/site`: `descriptions`, `output`, `home`, `roadmap`, `components`, `chrome`, `fonts` and the three `spec` files, 536 of 537. One row of FN3 took 1048 ms against its limit of 1000 ms, at a load average above 20. The file passed when it ran again, and in CI.
- **Firefox and WebKit, unmutated,** from run 51608316887: every affected file passes in both jobs but `descriptions`, which has the one failure of reviewer-1. The review has no pass for that row there until a run on a repaired head.
- **The status sentence** of `RD-240` names #1066.
- **Baselines.** The unit changes no visual baseline, and there is no proposal to inspect.

## Mutations

**Repeated with each engine's name,** from `packages/site`, with the same result in each. These rows open no page, and the build always draws the picture in Chromium, so the engine can't change them.

| Mutation                                       | Rows that fail           |
| ---------------------------------------------- | ------------------------ |
| `/roadmap/` without its description            | SD1, SD3                 |
| A component's page without its summary         | SD3                      |
| The page's opening not read                    | SD3                      |
| The _Components_ page not read                 | SD3                      |
| No title when there is no sentence             | SD3                      |
| The list of left-out parts not skipped         | SD2, SD3                 |
| No notice                                      | SD2, SD3                 |
| No full stop                                   | SD3                      |
| _Spec_ not in the titles                       | SD2                      |
| `og:url` without the base                      | SD1                      |
| `og:title` without the site's name             | SD1                      |
| No `twitter:card`                              | SD1                      |
| The picture's address relative                 | SD1                      |
| The data on `404.html`                         | SD1                      |
| A height of 600px                              | SD1, SD4                 |
| The dark scheme's colours                      | SD4                      |
| The build draws no picture                     | SD1, SD4                 |
| The picture without its name, heading and mark | None: finding reviewer-4 |

**Read from the implementer's Chromium record:** the notice alone as each description, a link kept as Markdown, and emphasis kept as Markdown.
