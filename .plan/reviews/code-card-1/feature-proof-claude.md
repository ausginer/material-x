# PR #1132, the live example in the site's code card stands on the playground's grid: feature proof

**Files were read at:** `e8be27d78`, the head of `repo/code-card-1` and of PR #1132. The code is `be0919206`, and the commits after it change only the record. **Change reviewed:** against `main`, from `8e055f61b`.

**Governing records:** #1131 r0; [`repo:RD-250`](../../decisions/RD-250.md) at `e8be27d78` and the dated note in `RD-173`; the [plan](../../code-card-1/code-card-plan.md). The [report](../../code-card-1/code-card-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: accepted at `e8be27d78`, with no finding** on the code, the rows, the plan or the decision. The five properties of `RD-250` hold in the three engines, and `verify` run `51849496498` passes on this head. The change isn't behind any of the 12 failures in the author's Firefox and WebKit runs.

## Scope

- **Read:** the whole diff, the decision's status sentence, the author's four pictures, and this review's own pictures.
- **Chromium, locally, with the recipe's own builds:** `code-card`, `components`, `home`, `highlight`, `search`, `output`, `snapshot` and `snapshot-rest`. 505 of 505 tests pass.
- **Firefox and WebKit, unmutated:** from `verify` run `51849496498`. The same eight files pass in both jobs, `code-card` with 24 of 24. [The output](checks/runs.txt) has both runs.
- **Mutations repeated in the three engines:** all seven of the author's, and two of this review's. **Read from the author's record alone:** none.
- **With today's `main`:** `verify` merged the head into `11eb1ca74`, which has #1091's changes of the same site. The two later commits of `main` change nothing in `packages/site`, and the head merges into `f833dea34` without a conflict.
- **Baselines:** the unit changes no visual row and has no proposal, so no inspection is owed.
- **Not covered:** a phone, real Safari, forced colors in WebKit, which reports the mode and doesn't apply its colors, an operating system's own forced colors, and a screen reader.

Other sessions used the container at the same time. The mutations and probes ran on a separate copy, one engine at a time.

## The properties

| Property | What was observed | Result |
| --- | --- | --- |
| 1, the preview | It is the card's last part on both pages, and its one text beside the example is _Preview_ | holds |
| 2, the middle | At eight widths from 320px to 1600px, each line's middle is at most 0.01px from the preview's. Get started has two lines at 320px and 360px | holds |
| 3, the label | It starts 24px from the preview's start and ends 16px or more above the example. With the label's and the buttons' own text at 200%, at 320px, 840px and 1280px, it still ends 17px or more above them, and nothing leaves the preview | holds |
| 4, the grid | One rule states it, in `dot-grid.styles.css`. The site's other two radial gradients are the status glyph and the roadmap teaser's dot. It keeps to the card's round corners | holds |
| 5, the rest | CC3 passes, the switch button changes its value, and the card is drawn the same with scripts disabled. In forced colors, Chromium and Firefox draw the label, and the buttons with their outlines, on both pages at the three widths | holds |

The [readings](checks/layout.txt) are in the three engines. The pictures are of both pages at 320px, 840px and 1280px, in both schemes, in forced colors and with a larger label: [Chromium](pictures/cards-chromium.png) and [Firefox](pictures/cards-firefox.png). In the pictures of Home at 320px, the site's fixed navigation bar covers the card's end, because of where the window was scrolled.

**The look is the one that the owner chose:** the right column of [his pictures](../../code-card-1/pictures/choice.png), with the label 2px higher.

**The playground looks as it did.** Its screenshot is the same to the pixel before and after the change, in Chromium, for buttons, cards, text fields and chips at the three widths in both schemes.

**The report's claim about search holds:** the index has _Preview_ and _Save_ as separate words.

## The mutations

The failed rows were the same in Chromium, Firefox and WebKit. The [output](checks/mutations.txt) has the counts.

| Mutation | Whose | Fails |
| --- | --- | --- |
| The example at the row's start | The author's | The six of the middle, and the text at 200% |
| The example at the row's end | This review's | The same seven |
| The label laid over the example | The author's | The text at 200% |
| The label at the end | The author's | The six of the middle, and the text at 200% |
| The card without the shared grid | The author's | The grid's |
| The card with a grid of another size | The author's | The grid's |
| The preview with square corners | The author's | The grid's |
| The label _Renders_ | The author's | The two of the label |
| Another example than the snippet's | This review's | CC3, both pages |

- **The label laid over the example** was read with the geometry of the owner's pictures. In a preview with 4px more room above the example, a label laid over the grid covers nothing at 200%, and the rows pass, as they should.
- **Before the change,** the eight rows that open a page fail in Chromium. The two rows of the label read the other build, which stayed the unit's, so the mutation _Renders_ is their witness.

## The 12 failures in the author's runs

**The author ran 505 tests in each engine, and six failed in each.** `verify` ran the same eight files with their builds, and all of them pass.

- **Four in each engine read builds that those runs didn't make.** They are three rows of `home` and one of `components`. Each expects the output of a build that must fail, which only the run's setup provides.
- **G10, CP4 and PL-1 can't come from the change.** The site was also built at `8e055f61b`, and `/components/` and `/roadmap/` are [the same](checks/built-pages.txt), apart from the names of hashed files and the star count. `/components/` also loads a sheet that lost the grid's two declarations, whose rule matches nothing there. PL-1 also reads Home, but the row that failed is the one of `/components/`.
- **CC4 reads `/components/buttons/`, which does change,** by the grid's rule in a `<style>` and one class name. Nothing else of the page differs. The change adds no script and doesn't touch the section bar, and the row reads which sections and tabs are drawn. So the change can't be the cause by its content.

**[Repeated here](checks/other-rows.txt),** each row's whole group passed each time on the unit's build: CC4 and CP4 six times, G10 and PL-1 four times. On the base's build, one other row of CC4 in Firefox and one other row of CP4 in WebKit failed once each, at a load average of about 9. These groups fail now and then on a loaded machine without the change.

**One stall of this review's own:** the layout probe stopped in WebKit after 16 readings. The whole probe then ran to its end on the same build, with all 42 readings.
