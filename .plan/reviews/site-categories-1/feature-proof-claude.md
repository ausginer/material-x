# Feature proof of the six component categories (repo:RD-258, #1163, #1180)

**Verdict at `9b4998aa2`: proved.** The site and Storybook show the components in the same six categories, and the site's build fails when they differ. One finding, `reviewer-1`, is of tier C: no row holds one part of the amendment, and the code does what it asks. [The recheck at `bf46c4fcb`](#recheck-of-the-row-for-a-title-that-the-build-cant-read) closes it.

**Read at** `9b4998aa2`, against the merge base `58ebc6642`. **Contract:** [`repo:RD-258`](../../decisions/RD-258.md) with its amendment of property 4, and the [plan](../../site-categories-1/site-categories-plan.md). The [report](../../site-categories-1/site-categories-report.md) was read as a claim.

**Scope.** The whole diff, the built site, a built Storybook and the docs gate. **Not covered:** the deployed site after the merge, the dark theme, and a visual comparison by an instrument. The implementer's four pictures were looked at. The unit has no baselines proposal and changes no visual row.

## Finding

#### reviewer-1 (C): no row fails when a title that the build can't read stops failing it

- **Current behavior.** The code is right. A story file with a title in a variable, a template literal or no title at all fails the build, which names the file ([readings](checks/links-and-gate.txt)).
- **Why it is a problem.** The plan's amendment lists this under _What has to hold after the change_, and the plan's CG5 leaves it out, so it has no row. When the build takes such a file as one in _Actions_, every row still passes in the three engines ([readings](checks/rows-and-mutations.txt), set B). A later change could then leave a file out of the check without a word. The report says that no row holds it.
- **Required property.** A row fails when the build no longer refuses a story file whose title it can't read. It is also a finding on the plan, whose CG5 is narrower than its amendment.

## The properties

| `RD-258` | Reading |
| --- | --- |
| 1, the table | Holds. The site's module, the pages and the rows' own copy of the table agree with it for all 36 components. |
| 2, the site | Holds: the Components page and its filter, the tree, the breadcrumbs, the stamps, previous and next, and the map on both pages. `manifest.json`, `llms.txt` and the tree on the app bars' page under `/spec/` are the same as the published site's, byte for byte. |
| 3, the titles | Holds. Storybook's index has 301 entries and the table's 52 titles, with none missing or added, in the plan's order. In the three engines the sidebar has the nine sections in order, and Storybook opens on _Actions/Button/Icon_. |
| 4, the check, as amended | Holds. The build reads 45 files in 26 directories, and none of these has components of two categories. It reads the same title as Storybook's index in all 51 story files of the packages. The Storybook link of each of the 29 component pages leads to the same component's page as on the published site. |
| 5, the links | Holds. All 48 `LinkTo`s name a story that exists. The eleven that were dead answer a press in the three engines. The gate fails on both wrong links, and at the merge base it passes over the one without a `story`. |
| 6, the redirect | Holds. The unit changes only a comment there, and the redirect's rows pass. |

**One limit of the check, not a finding.** The build takes the first `title: '…'` in a file's text. It would read one in a comment above the real title, or a story's own when the real title isn't a plain string. It did so before this unit too, and no story file has a second one.

**The records.** `RD-258` and its amendment both name #1180. The four superseded decisions have their notes. The plan's status line still says that the amendment isn't built, which the architect corrects at the closure. `CONTRIBUTING.md`'s rule agrees with properties 3 to 5.

## Tests, mutations and engines

- **`verify`** passed on this head ([run 52195473161](https://github.com/ausginer/material-x/actions/runs/52195473161)), with its Chromium, site and docs jobs. It skipped Firefox and WebKit, as for every pull request.
- **Unmutated, in the three engines:** nine files of the site's rows, those that the unit changes and those that read what it changes. 1610 tests passed, 14 were skipped and 5 failed.
- **The five failures aren't this unit's.** They are rows of CC4 in `components.node.test.ts`, on a page that arrives in parts: four in Firefox and one in WebKit, on a busy machine. The unit doesn't touch the section bar, and #1075 is open for these rows. Run alone, all of CC4 passed: 62 of 62 in Firefox, then 124 of 124 in Firefox and WebKit.
- **Mutations repeated in the three engines:** each of the plan's for CG1 to CG5, a component without a category, and four of the reviewer's. Each fails the same rows in every engine, except `reviewer-1`'s.
- **The gate's mutation (CG6)** ran in Chromium, the only engine that the gate has.
- **Read from the implementer's record alone:** none.
- **With `main` at `24ce67d9d`** the branch merges without a conflict, and `main` has no new story file since the merge base.

## Recheck of the row for a title that the build can't read

**`reviewer-1` is closed at `bf46c4fcb`, and no finding is open.** The row at `964c8538e` fails when the build no longer refuses a story file whose title it can't read, and the plan's CG5 names the case and its two mutations now.

**Scope.** The row, its two story files and CG5, on 2026-12-28. The rest of the review wasn't repeated, and its verdict at `9b4998aa2` stands: outside `.plan/`, the commits since then change only `components.node.test.ts` and add the two story files. No code of the site changes.

- **The row reads the build's own code.** Its two tests call `readStories`, which the build calls for its check, on a story file without a title and on one whose title is a variable. Each expects the error that names the file. Storybook doesn't take the two files, because it reads only the packages' `src` directories.
- **Without a mutation,** the nine tests of #1163 pass in Chromium, Firefox and WebKit.
- **Mutations repeated in the three engines,** each in a run of its own ([readings](checks/recheck-unreadable-title.txt)):
  - A file whose title can't be read is taken as one in _Actions_: both tests fail in each engine, and no other test of #1163.
  - The same file is left out: the same two tests fail in each engine, and no other.
  - The reviewer's, the name of a variable is read as the title: only the test for the variable fails, in each engine. So the second story file holds something that the first doesn't.
- **Read from the implementer's record alone:** none.
- **`verify`** passed on `bf46c4fcb` ([run 52219382065](https://github.com/ausginer/material-x/actions/runs/52219382065)), with its Chromium, site and docs jobs. It skipped Firefox and WebKit. The other rows of `components.node.test.ts` weren't run again in these two.
