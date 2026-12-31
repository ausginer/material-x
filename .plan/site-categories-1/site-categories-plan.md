# One set of component categories for the site and Storybook

**Status: decided as [`repo:RD-258`](../decisions/RD-258.md), and built in #1180 with [the amendment of 2026-12-27](#the-amendment-of-2026-12-27). Its feature proof proved it, and [the closure](#the-closure-2026-12-28) accepts it. The row that the closure asked for in CG5 was added at `964c8538e`, and a recheck of it closes `reviewer-1`. No question is open.** Written by the architect on 2026-12-26, on the coordinator's task for #1163, on `repo/site-categories-1` from `origin/main` at `8c5457c5d`. The implementer continues on this branch, and the plan and its implementation share one pull request, with `Closes #1163`.

## What a visitor sees change

**On the site:**

- **The Components page** has six sections, Actions to Text input, in place of the copy's six, the last of which held 19 components. In a section, the tiles are in alphabetical order.
- **A component's page** has its category in the tree, the breadcrumbs and the stamp. Previous and next follow the new order.
- **The coverage map** has the six categories as its rows, on the Roadmap page and on Home.
- **A component's page under `/spec/`** has the category as its stamp. The rest of `/spec/` stays.

**In Storybook:**

- **The sidebar** has nine sections: the six categories, Styles, Other packages and Reference. Families such as Button and Chip are folders in them.
- **Storybook opens on** _Actions/Button/Icon_, the first page of the new order. Today it opens on Box Quad.
- **The addresses of all pages but _Reference/API_ change.** An old address opens Storybook with its sidebar and the message _Couldn't find story matching …_ ([reading](checks/links.txt)).
- **Eleven links between pages work.** Today they do nothing.

## Readings

- **Titles and links.** 51 story files have a title, and 48 `LinkTo`s in the MDX pages name one, in `kind`. No other file of the repository's code, tests, scripts or READMEs names a Storybook page. The site makes its links from the titles.
- **The new titles and the order work** ([probe](probes/index-order.mjs.txt), [output](checks/index-order.txt)). With `RD-258` property 3's titles and a sort order in `.storybook/preview.ts` that names the nine sections and is alphabetical otherwise, Storybook's own index has 52 titles in the nine sections, in the order of the table. A page's own stories keep their order, with _Docs_ first. Storybook reads the sort order from the file's text, so it has to be a literal there and can't be imported.
- **A `LinkTo` without a `story` is dead** ([reading](checks/links.txt)). In the published Storybook, the links to other pages on the navigation rail's page (3) and on the two toolbars' (3 and 4) have the address `/` and do nothing at a press. The navigation bar's page has one more of the same form in its source. The docs gate passes over them, because `/` is outside the docs' base.
- **The copy's groups are read in two places:** `src/spec/copy.ts` takes them from the headings of the copy's _Components_ page, as a component's `group` and as a spec page's `componentGroup`. All that property 2 lists comes from these two. The `group` of a spec page, one of three, is another value and stays.
- **The rows' fixture copy** lists one component that isn't Material's, _Fixture_. It gets its icon through a module that the build is told of by an environment variable.

## Approach

- **The site has one module with the categories,** beside the mapping of the elements and the icons, by the components' addresses. What reads the copy's groups today reads it instead, and what is then unused goes. The fixture gives its component's category the way it gives its icon.
- **The check is where the build reads the stories for its links.** It reads each story file in the directories of a component's elements, as [the amendment](#the-amendment-of-2026-12-27) says. The link of a component's page keeps the rule that finds its file today.
- **The sort order is in `.storybook/preview.ts`,** as a literal, with a comment that names `RD-258`.
- **The titles, and the `LinkTo`s that name them, change together.** A `LinkTo` without a `story` gets `story="Playground"`, as the others have. Each of the five pages that they lead to has that story.
- **The gate's new case** is in `docs-smoke.ts`, where it decides whether a link is dead.
- **The Components page's first sentence** says _"as the spec copy lists them"_. The list is still the copy's, and the grouping isn't, so the sentence changes: _"Each component of Material 3, by category."_ The line on the sources stays.

One pull request has all of it, because the site's check fails while the titles are the old ones. In order: the titles, the links and the sort order; the site's categories; the check; the gate's case.

## Rows

| Row | Property |
| --- | --- |
| CG1 | `RD-258` 1 and 2: `/components/` has the six sections in order, with 9, 5, 7, 5, 8 and 2 components _(8, 5, 7, 4, 8 and 2 since [`RD-272`](../decisions/RD-272.md), dated 2026-12-28)_, each once, by title, and the count of the available ones in each heading. The filter shows the sections that hold a tile of the chosen status |
| CG2 | 2: on every component page, the tree has the categories in order, with the components that have a page by title, and the current one's open. The category's breadcrumb leads to a heading that `/components/` has. The stamp is the category. Previous and next follow the order through all the categories, with _All components_ at both ends |
| CG3 | 2: the map has the six rows in order, each with a glyph for each of its components, by title, on `/roadmap/` and on Home |
| CG4 | 2: the page of each component under `/spec/` has its category's stamp, and Scroll fields has none. The rows on the tree of `/spec/`, `manifest.json` and `llms.txt` pass unchanged |
| CG5 | 4: the build fails as the property says, for an element that isn't the component's first, for a story file that is named after no element, for a component without a page _(dropped by [`RD-272`](../decisions/RD-272.md)'s plan on 2026-12-28: no component can be one)_, and for a component without a category. It also fails, naming the file, for a story file in a component's directory whose title it can't read: one without a title, and one whose title is a variable |
| CG6 | 5: the docs gate passes on the built docs, and fails on a `LinkTo` to a title that doesn't exist and on one without a `story` |

They replace what today's rows read of the copy's groups, in `components.node.test.ts` (the sections, the tree, the previous and next), `roadmap.node.test.ts` (the map) and `spec-page.node.test.ts` (the stamps). The stamp's row reads `navigation-rail`, whose group has the same name in both sets, so it can't tell them apart. App bars can: the copy has them in _All other components_.

**Witnesses,** each a mutation that fails its row:

- **CG1:** the components in the copy's order; one component moved to another category.
- **CG2:** the previous and next in the copy's order; the breadcrumb's address made from another name than the heading's.
- **CG3:** the map's rows from the copy's headings.
- **CG4:** the stamp from the copy's headings.
- **CG5:** the check on the first element alone, with `mx-select`'s stories moved to Text input; the check on the components with a page alone, with Navigation drawer moved to Containment _(dropped with its case, dated 2026-12-28)_; the files found by the elements' names, with the title of `interactive-card.stories.tsx` in Actions; a file whose title can't be read taken as one in Actions, and the same file left out.
- **CG6:** the gate without the new case.

**By hand, in the report:** Storybook's index as `storybook index` prints it, against property 3's table; the sidebar of a built Storybook; and `/components/`, `/roadmap/`, Home and one component page, at 1280px and 400px. The feature proof reads the index again. No row holds property 3's titles, because property 4's check and the rule in `CONTRIBUTING.md` cover what a later unit can get wrong.

## The amendment of 2026-12-27

**The question,** from the implementer's [report](site-categories-report.md): the check finds stories by the names of an element's module and its directory, so it doesn't read `extended-fab.stories.tsx` and `interactive-card.stories.tsx`. **The answer:** it has to read them. `RD-258` property 4 now says so.

**Read on the branch at `13550c08d`:** of material-x's 47 story files, the check reads 43. The directories of the components' elements hold 45, all with the right section, and each directory's components are in one category. The other two files are Icon's and Shape's, whose directories hold no component's element. So the check by directory passes on today's titles.

**What has to hold after the change:**

- The check reads the 45 files, and a new story file in such a directory with no list to extend.
- A file whose title the build can't read fails it, naming the file, as today.
- Each component page's link to Storybook leads where it leads now.
- **The row of CG5 for these files finds them the way the build does.** Today's rows give the check a map that is already made, with one title changed, and such a row can't see a file that the search leaves out.

The implementer also adds _"**Implemented** by #1180"_ to the amendment's paragraph in `RD-258`, and takes the question out of #1180's description.

## The closure, 2026-12-28

By another architect session than those that wrote `RD-258` and its amendment, on the [feature proof](../reviews/site-categories-1/feature-proof-claude.md).

**The unit is accepted at `9b4998aa2f84c9df6ffdf8228005a9b9c0ffa332`,** the last commit with code, where `verify` passed ([run 52195473161](https://github.com/ausginer/material-x/actions/runs/52195473161)). No property and no code changes.

**`reviewer-1` (C) is accepted, and its row is added before the merge.** CG5 left out a case that the amendment asks for, and CG5 and its witnesses name it now.

- **Why now:** only the site's build catches this mistake. Storybook takes a story file without a title and makes one from its path, and it follows a variable to its text. Read on 2026-12-28 with the parser of the installed Storybook.
- **What the row needs:** story files of its own, which the build's own search reads. It needs no further build of the site, and no change of the code.
- **What the implementer records:** the row and both mutations in the report, whose _No row holds the second_ is then no longer true.
- **What closes the finding:** a recheck of this row alone, with both mutations. The acceptance above stands when the commits after it change only this row and records, or merge `main` without a conflict.

**The row at `964c8538e` is the one that this closure asked for, and the acceptance stands there,** read by the same architect on 2026-12-28. Its two tests give `readStories`, the build's own search, a story file without a title and one whose title is a variable, and each expects the error that names the file. By the [report](site-categories-report.md), each of the two mutations fails both tests in the three engines. The commits after `9b4998aa2` change only this row, its two files and records. The architect ran no test.

**A limit that stays:** the build takes the first `title: '…'` of a file's text. It reads the wrong one when a comment above the title has one, or when the title is a variable and a story has a `title` of its own. No story file has either, and the build read titles this way before this unit.

## Order with the other units

This unit waits for none. It changes a line or two in almost every story file and MDX page, so an early merge saves the others work. **Whichever merges second merges `main` and adapts,** as the table says.

**A unit with stories can write its new title now.** The title works before and after this unit: Storybook makes a section from it, and the site's link follows it. A `LinkTo` to a page of another unit or of `main` names the title that the page has on the branch, and always a `story`.

| Unit | Its titles | What is left for the one that merges second |
| --- | --- | --- |
| #1164, the side sheets | `Containment/Side sheet` | Nothing in the titles. `bottom-sheet.mdx` links the side sheet's page: `kind="Containment/Side sheet" story="Playground"`. Today the link has no `story`, so it is dead |
| The carousel | `Containment/Carousel` | Nothing |
| The date pickers | `Selection/Date picker/Modal`, `/Modal range` for the range dialog and `/Field` for `mx-date-picker`, one for each story file | Nothing |
| #1157, the FAB menu | `Actions/FAB/Menu` | Its link to the menu's page: `Menu` until this unit is on `main`, `Selection/Menu` after |
| The time pickers, still a prototype | `Selection/Time picker`, or a folder of that name when there are several files | Nothing |
| #1162, the playground's code | None | Nothing. Both add a note at the end of `RD-172`, and both notes stay |
| #1154, the site's test jobs | None | Nothing. This unit's rows run in the new jobs |

Each of these components already has its category in this unit's module, so none of them adds one. When this unit is on `main` and a branch still has an old title, the site's build fails and names it. A dead `LinkTo` fails the docs gate.

## Stop for the architect if

- a link that is right resolves to the docs' host outside their base, so that the gate's new case fails on it;
- an element's stories belong in another section than its component's category, or a directory holds elements of components in two categories;
- the check needs the build to run a story file and not only read its title.

## Not read

- A built Storybook with the new titles. The index was read, and the sidebar's drawing only in the Explainer's picture, which kept the old addresses.
- The site with the new categories: no build was made. The Explainer's picture shows the Components page at one width. Nobody has seen the map, the tree or a phone.
- Firefox and WebKit. The change is in texts and order, and CI's run reads the rows there.
