# One set of component categories: the implementer's report

Written on 2026-12-26, on `repo/site-categories-1` from `ea6e8a5b4`, for #1163 and [`repo:RD-258`](../decisions/RD-258.md), against the [plan](site-categories-plan.md). **All of the plan is built,** with `main` merged at `58ebc6642`. [The amendment of 2026-12-27](site-categories-plan.md#the-amendment-of-2026-12-27) was built on 2026-12-28, on `d964cde74`.

## What changed

- **The titles:** 51 story files, and the 48 `LinkTo`s of the MDX pages. The eleven without a `story` have `story="Playground"`.
- **The sidebar's order** is a literal in `.storybook/preview.ts`.
- **The site's categories** are in `src/components/categories.ts`. `readStatuses` gives each component its category and puts the components in order, so the pages, the tree and the map take both from there. The copy's groups are gone from `src/spec/copy.ts`.
- **The check** is `checkSections` in `src/components/stories.ts`. The build reads every story file in the directories of the components' elements once, nested directories included, as Storybook does. The check takes them all, and a component page's link takes the one that is named after its first element's module, or else after the directory. The check names every mismatch at once, so a branch with several old titles sees all of them in one build.
- **The gate** fails on a link that leaves the docs' base.
- **An id changed:** a category's heading on `/components/` is `#category-navigation`, where it was `#group-navigation`. The breadcrumb uses it, and nothing else of the site names one.

## By hand

- **Storybook's index** of the built docs has 301 entries and 52 titles, the same titles in the same order as the plan's [reading](checks/index-order.txt), which is property 3's table.
- **Storybook opens on** _Actions/Button/Icon_. The sidebar has the nine sections in order.
- **A link that was dead,** _floating toolbar_ on the docked toolbar's page, opens _Actions/Toolbar/Floating_ at a press.
- **`/components/`, `/roadmap/`, Home, `/components/menus/` and `/spec/components/app-bars/`** were opened at 1280px and 400px in Chromium. None scrolls sideways. At 1280px the map's six categories take two lines, as its groups wrap by their width.

The pictures: [the Components page](screenshots/components-1280.png), [Storybook's sidebar](screenshots/storybook-sidebar.png), [the map](screenshots/map-1280.png), and [a component page with its tree at 400px](screenshots/component-page-400.png).

## Rows

| Row | Where |
| --- | --- |
| CG1 | CP1 and CP4 in `components.node.test.ts` |
| CG2 | CC9, CC10 and a row of #1163 there |
| CG3 | RM5 in `roadmap.node.test.ts`, and HM3 in `home.node.test.ts`, which compares Home's map with the Roadmap page's |
| CG4 | SP12 in `spec-page.node.test.ts` |
| CG5 | Eight rows of #1163 in `components.node.test.ts`. Two read one real build that fails: for Navigation drawer, which has no page, and for `interactive-card.stories.tsx`, which is named after no element. Two give the build's search the story files in `tests/fixture/stories/`: one without a title, and one whose title is a variable |
| CG6 | `just docs-smoke` |

- **The rows read the pages against a copy of `RD-258`'s table,** in `tests/support/categories.ts`, and not against the site's own module.
- **Each of the plan's mutations fails its row** ([output](checks/witnesses.txt)).
- **CG6:** on the merged branch, 419 of 419 pages pass. With one `LinkTo` without a `story` and one to a title that doesn't exist, the gate fails on both, and without the new case it passes over the first ([output](checks/gate.txt)).
- **Chromium, on the merged branch:** the files of the Components, Roadmap, Home and spec pages and of the spec's lists, 465 of 465 tests.
- **The whole site suite in Chromium, before the merge:** 1058 of 1066 passed at a load average of about 30. The eight failures were waits that ran out, and all eight passed when their files ran again. In that second run one search row's wait ran out, which had passed in the first.
- **The root `fmt-check`, `lint` and `typecheck`** pass.
- **The scan for legacy patterns** has one finding, in a line of `spec-page.node.test.ts` that this unit doesn't touch.

## The amendment, read on 2026-12-28

- **The check reads 45 files,** and all of them pass.
- **The links to Storybook are the same** for all 31 components that have elements, compared before and after the change.
- **The new row fails** when the build finds the files by the elements' names, with the title of `interactive-card.stories.tsx` in Actions. The mutations for the first element and for the components with a page were made in the same run, on the new code, and exactly the three rows fail.
- **With the check as it is,** the same title fails the site's build, and so does a title that the build can't read. Each failure names the file ([output](checks/witnesses.txt)). A row holds each of the two, the second since [the closure's addition](#the-row-that-the-closure-owes-read-on-2026-12-28).
- **`components.node.test.ts` in Chromium:** 231 of 231 tests. The other files of the site's suite weren't run again.
- **The site's `typecheck`,** and `fmt` and `lint` on the changed files, pass. The scan for legacy patterns has no finding.

## The row that the closure owes, read on 2026-12-28

For `reviewer-1` of the [feature proof](../reviews/site-categories-1/feature-proof-claude.md), on `b63ece60c`. No code of the site changes.

- **The row** has two tests, one for each story file in `tests/fixture/stories/`. Each calls the build's `readStories` on the file's directory, and reads that it throws and names the file. It adds no build of the site.
- **Without a mutation,** the nine tests of #1163 pass in Chromium, Firefox and WebKit.
- **Each of the plan's two mutations fails both tests in each engine,** and no other test of #1163: a file whose title can't be read taken as one in Actions, and the same file left out ([output](checks/witnesses.txt)). The two were made in separate runs.
- **The rest of `components.node.test.ts`** and the site's other files weren't run again.
- **The site's `typecheck`,** and `fmt` and `lint` on the changed files, pass.

## What the plan didn't foresee

- **The check first passed over two component story files,** `extended-fab.stories.tsx` and `interactive-card.stories.tsx`, because it found the files by the elements' names. The architect answered with the amendment, and the check reads both now.
- **The filter's row read nothing.** It chose _Not started_, which no component has now. It takes a status that some tiles have.

## Not checked

- Firefox and WebKit, apart from the rows of #1163. The feature proof read the others there.
- The deployed site. Every reading is of a local build.
- Dark theme: the unit changes no color.
