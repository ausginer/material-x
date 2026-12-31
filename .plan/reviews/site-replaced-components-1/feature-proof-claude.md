# Feature proof of the site without the components that Material 3 replaced (repo:RD-272, #1232, #1235)

**Verdict at `4515be749`: proved.** Navigation drawer and Segmented buttons are no components of the site, and the pages of their replacements name them. One finding, `reviewer-1`, is of tier C and on the decision's list of what it supersedes. It doesn't hold the merge.

**Read at** `4515be749`, against the merge base `2f1dc80bd`. **Contract:** [`repo:RD-272`](../../decisions/RD-272.md) and the [plan](../../site-replaced-components-1/site-replaced-components-plan.md). The [report](../../site-replaced-components-1/site-replaced-components-report.md) was read as a claim.

**Scope.** The whole diff, the built site, the two texts against material-x's source and documentation, and builds with one wrong line each. **Not covered:** the deployed site, and the pictures in Firefox and WebKit. The unit changes no visual row, so it has no baselines proposal.

## Finding

#### reviewer-1 (C, on the decision): two sentences of `RD-172` are no longer true, and `RD-272` doesn't name them

- **Current state.** `RD-172`'s _Differences from the boards_ says that the Components page _"has 36 components and not 35, because it counts the two that the copy leaves out"_. Its property 15 lists what Pagefind indexes on a component page, and the new text isn't in the list. `RD-272` names properties 4, 5 and 12 of `RD-172` and says that the rest stands. The note in `RD-172` says the same.
- **Why it is a problem.** A reader of `RD-172` finds a count and a list that the site contradicts, and no note there corrects either.
- **Required property.** The decision that supersedes names each sentence that it makes untrue. The site itself is right.

## The properties

| `RD-272` | Reading |
| --- | --- |
| 1, the components | Holds. 34 tiles, in categories of 8, 5, 7, 4, 8 and 2. The filter's _All_ counts 34, and the map 32 of 34. Outside `/spec/`, the built site has the two names only in the two texts, and counts 36 nowhere. |
| 2, the three files | Holds in the real build too, and not only in the functions that the rows call: a line for the drawer in each file, one at a time, fails `astro build`, which names the file and the address ([readings](checks/builds-and-pages.txt)). |
| 3, the text | Holds. The real build also refuses a rail's text without the title, and a text in the Cards entry. The text follows the summary, and the page's description stays the summary alone. |
| 4, search | Holds, in the three engines. |

**The rail's text is true.** The copy's index names the expanded navigation rail in the drawer's place. `mx-navigation-rail` has `expanded`, and its documentation says that the modal expanded rail isn't available yet.

**The button groups' text is true.** The copy's index names the connected button group. The group's `value` checks the switch button with the same `value`, and the text claims no choice of several.

**Neither repeats Material's _"mostly the same functionality"_,** and both are written for a visitor.

**On the pages,** at 360px and 1440px, in the light and the dark scheme, the text has the summary's font, color and width, and nothing scrolls sideways.

## The addition: `SITE_COMPONENT_ELEMENTS`

- **It is needed.** Without it, the build from the fixture copy fails on `components/button-groups`, which that copy doesn't hold.
- **It hides no failure of the real build.** Only the two builds from a fixture copy set it. No recipe or workflow does. The real build reads `elements.ts` and refuses a wrong line in it, as above. The build that must fail without Home's page still fails for that reason.

## Not findings

- **At 360px, the rail's text breaks its tag after `mx-`,** at the end of a line. The entries of Lists, Tabs and Cards also write tags as plain text, and no requirement covers it.
- **The new pages aren't first in search.** The rail's page is 4th for _navigation drawer_, and the button groups' 6th for _segmented buttons_, after pages of `/spec/`. Property 4 asks only that they are listed.
- **Before this unit, and outside it:** `connected-button-group.mdx` in Storybook gives Material's pages of segmented buttons as its reference, and not those of button groups. The plan left Storybook unread.

## Tests, mutations and engines

- **`verify`** passed on this head ([run 52380666391](https://github.com/ausginer/material-x/actions/runs/52380666391)). It ran `static`, `windows`, `docs`, `measurements`, `chromium` and `site-chromium`. It skipped the Firefox and WebKit jobs, as for every pull request, so it wasn't a full run.
- **Unmutated, in the three engines, one at a time:** nine files, those that the unit changes and those that read what it changes ([readings](checks/rows-and-mutations.txt)). Of 663 tests, Chromium passes 663. Firefox passes 659 and skips 4, and WebKit passes 651 and skips 12. The unit adds no skip.
- **How they ran:** through a temporary configuration that ran the suite's own builds once, for Chromium, and read them again in the other two. Other sessions used the machine at the same time.
- **Mutations repeated in the three engines,** each failing the same rows in every engine:
  - the cut removed, with the two lines of the categories and the icons (RC1);
  - the check of the addresses removed, for the three files together, which fails RC2's three rows (RC2);
  - both checks of the text removed, which fails RC3's three rows (RC3);
  - the text not drawn (RC4 and RC5).
- **Read from the implementer's Chromium record:** the checks of RC2 and RC3 removed one at a time, and the text drawn inside the header card's links (RC4).
- **`main`** has no commit after the merge base.
