# PR #1092, the build highlights the site's code examples: feature proof

**Files were read at:** `140e1cf30`, the head of `repo/site-highlight-1` and of PR #1092. **Change reviewed:** against `main`, from `3ba4feb34`.

**Governing records:** #1081; [`repo:RD-245`](../../decisions/RD-245.md) and the amendments of `RD-162`, `RD-172` and `RD-173` on the branch; the [plan](../../site-highlight-1/site-highlight-plan.md). The [report](../../site-highlight-1/site-highlight-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: accepted at `140e1cf30`, with one finding on the plan, tier C, which doesn't block.** The seven properties of `RD-245` hold. `verify` run `51647900513` passes on this head. The owner's constraint holds: Shiki runs in the build alone, and no script of the site holds it or a grammar. The page's script colors only a start tag that it writes, as property 6 says.

## Scope

- **Read:** the whole diff, the decision's status sentence, and three of the five screenshots (light at 1280px, dark at 400px, forced colors).
- **Chromium, locally:** the files that the unit changes and those that test its source: `highlight`, `spec-files`, `spec-page`, `spec-rendering`, `code-card`, `components`, `home`, `output` and `search`. 497 of 498 tests passed. One of `search`'s G9 rows reached its time limit at a load average above 30, and the file passed whole, 14 of 14, when it ran again on the same build.
- **Firefox and WebKit, unmutated:** from `verify` run `51647900513`. The same nine files pass in both jobs, `highlight` with 58 of 58.
- **Mutations repeated in the three engines:** all of the implementer's, and this review's own, in the table below. **Read from the implementer's record alone:** none.
- **With today's `main`:** that run merged the head into `5cd173db9`, before #1066, which changes the same pages. The head merges into `8bbc48fc7` without a conflict, and there `highlight`, `descriptions`, `spec-files`, `spec-page` and `code-card` pass in Chromium, 171 of 171.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** an operating system's own forced colors, forced colors in WebKit, real Safari, the served compression of GitHub Pages, and the report's times of the build and of the largest view.

Other sessions used the container at the same time. The mutations and the probes ran on a separate copy of the tree, one engine at a time. The builds for the mutations and for the merge were of the site, its search index and the spec copy's fixture. The first Chromium run used the repository's own setup.

## The properties

| Property | What was observed | Result |
| --- | --- | --- |
| 1, every code block | Each `<pre>` with code in the built pages has colored parts, apart from the live examples. SH1 reads every page | holds |
| 2, by the build | The colors show with scripts disabled, in the three engines. No script holds Shiki or a grammar. `shiki` 4.6.0 is the version that `astro` resolves, and the lockfile gains no package | holds |
| 3, a language for each file | Both files of the Vue example and the Angular template are colored as their languages. A real build exits with 1 for an unknown language and for a missing one, and names the example | holds |
| 4, the text doesn't change | See below | holds |
| 5, the _Markdown_ view | One request, when _Markdown_ is first chosen. The 79 files have the `.md` files' text, and raw HTML stays text. No list names them | holds |
| 6, a changed start tag | On every component page, the script's HTML equals the build's for the same text | holds |
| 7, the colors | The parts of every snippet, of four playgrounds and of a sample of the Markdown were read against the table. The style sheet sets only the color, and within a block all the parts have one weight, slant, size and font. In forced colors, each part has its block's color in Chromium and Firefox | holds |

**Property 4 was read against a build of the base:**

- **Files:** every `.md` file, `llms.txt`, the manifest and the sitemap are the same bytes. The build adds the 79 highlighted files and no other file outside its assets.
- **Search:** the content of all 112 indexed pages is the same.
- **Wrapping and selection:** in each engine, at 1280px and 400px, each visible character is where it is when the same block holds plain text, and a selection of the block gives the same text. 84 blocks of Home, Get started, the component pages, `/spec/` and three spec pages were compared. The code of a tab that isn't open wasn't, and for the longest Markdown the block's height was compared and not each character.

The report's sizes of the pages, the two scripts and the _Markdown_ view are the same here, to the byte.

## The mutations

The failed rows were the same in Chromium, Firefox and WebKit. The [output](checks/mutations.txt) has the counts.

| Mutation | Whose | Fails |
| --- | --- | --- |
| A card without tabs drawn from its plain text | The plan's | SH1, SH3 |
| The highlighter imported by the playground's script | The plan's | SH2 |
| The Vue example as one `vue` text; the Angular one as `ts` | The plan's | SH3 |
| A line's break lost | The plan's | SH4, SH5, SH6 |
| The highlighted file loaded with the page | The plan's | SH5 |
| The text not escaped | The plan's | SH3, SH4, SH5, SH6 |
| The start tag written as text | The plan's | SH6, 23 pages |
| A value without its quotes colored | The plan's | SH6, 21 pages and the row of the values |
| The light string color made lighter; the keyword in the role `primary` | The plan's | SH7 |
| The excerpt's comment in the band's color | The report's | SH7 on Home |
| The check of the language removed | This review's | SH3, three rows |
| The _For agents_ card drawn from its plain text | This review's | SH1 |
| The highlighted file requested at each choice of _Markdown_ | This review's | SH5 |
| A name in bold and a comment in italics | This review's | **none** |

The bold name was made twice. Written before the color, it also failed SH7, because the row's pattern expects the color first. Written after the color, with the italic comment, all 58 tests pass in the three engines.

## Findings

### Finding feature-1: no row reads that the highlighting changes the color alone

**Tier C, on the plan. Not blocking.**

- **Contract:** `RD-245` property 7: _"The highlighting changes the color alone, and not the weight or the slant."_ The plan's SH7 names the contrast and the colors, and not this sentence.
- **Current behavior:** the property holds. Every part has the same weight and slant as the others in its block.
- **Why it is a problem:** a later change of `code.styles.css` that breaks the sentence passes every row.
- **Evidence:** `font-weight: 700` after the color of `.syntax-name` and `font-style: italic` after the color of `.syntax-comment`: 58 of 58 tests pass in Chromium, Firefox and WebKit.
- **Required property:** a row fails when a part of the code has another weight or slant than its block, or the plan says that no row reads this sentence.

The [readings](checks/readings.txt) and the [probes](probes/) are beside this report.
