# The site without the components that Material 3 replaced

**Status: decided as [`repo:RD-272`](../decisions/RD-272.md), on the owner's ruling of 2026-12-28. An implementer builds it on this branch, and the plan and its implementation share one pull request, with `Closes #1232`. No question is open.** Written by the architect on 2026-12-28, on the coordinator's task for #1232, on `repo/site-replaced-components-1` from `origin/main` at `2f1dc80bd`.

## What a visitor sees change

- **The Components page** has 34 tiles in place of 36. Navigation drawer and Segmented buttons are gone, with the navigation rail's and the connected group's previews that their tiles borrowed. _Actions_ holds 8 components and _Navigation_ 4. The filter's _All_ counts 34.
- **The coverage map,** on the Roadmap page and on Home, has 34 glyphs, and its count is 32 of 34 on today's `main`.
- **The pages of the navigation rail and of the button groups** have a short text after the summary, which names the component that Material 3 retired and says what material-x ships in its place. A search for _navigation drawer_ or _segmented buttons_ finds those pages.
- **`/spec/` doesn't change.** The copy's _Components_ page still lists both, with their links to m3.material.io.

## Readings

All at `2f1dc80bd`.

- **The copy's _Components_ page** lists 36 entries. Two of them link m3.material.io, because the copy leaves their pages out: `m3-spec/index.md`'s _Pages left out_ names Navigation drawer, instead the expanded navigation rail, and Segmented buttons, instead the connected button group. `m3-spec/manifest.json` records each as the page's `leftOut`, with a `reason` and a `replacement` that has an `address`. The copy's builder leaves a component's page out when every tab of Material's page opens with a _no longer recommended_ note, or by an owner's ruling (`.scripts/m3-spec/convert.ts`, `.scripts/m3-spec/rulings.ts`). The two owner's rulings of today are on motion pages, which aren't components.
- **What the site does with them today.** `readCopy` in `src/spec/copy.ts` reads all 36 entries, each with `held` and with `instead`, the replacement's address. The mapping `src/components/elements.ts` gives Segmented buttons `mx-connected-button-group` and Navigation drawer the rail's two elements, so both are _available_. `src/components/categories.ts` and `src/components/icons.ts` have a line for each. `tileTarget` in `src/components/pages.ts` leads such a tile to the replacement's page and gives it the replacement's preview. No other code reads `instead`.
- **The counts.** 34 of 36 are available today: only the date pickers and the time pickers have no elements. Without the two, 32 of 34. The categories hold 8, 5, 7, 4, 8 and 2. 32 components have a page, and that doesn't change, because neither of the two had one.
- **What the copy already says of the old names.** `components/navigation-rail` says that the expanded rail _"is meant to replace the navigation drawer"_, and `components/button-groups` that connected button groups _"replace the segmented button"_. Pagefind indexes those spec pages.
- **What material-x ships.** `mx-navigation-rail` draws the rail collapsed and, with `expanded`, expanded (`repo:RD-105`). Its documentation lists _"The modal expanded rail isn't available yet"_ among its deltas, and `repo:RD-110` property 6 leaves it out of v1. `mx-connected-button-group`'s `value` checks the switch button with the same `value` (`connected-button-group.mdx`, _Selection model_).
- **What Pagefind indexes on a component page** is the body after `data-pagefind-body` in `src/pages/components/[name].astro`: the summary, the header card without its links, the section headings, the variants' labels and the accessibility notes (`RD-172` property 15). The summary is also the page's `description` and `og:description` (`src/layouts/Page.astro`).
- **The rows that name the two:** `rows/components.node.test.ts` (CP2's tile of Segmented buttons, and the build's refusal of the drawer in _Containment_), `rows/roadmap.node.test.ts` (RM5's two entries that the copy doesn't hold, and RM4's address outside the copy), `support/categories.ts` (`RD-258`'s table) and `fixture/categories-fail.ts` (the drawer in _Containment_).

## Approach

- **The site's list of components leaves out each entry whose page the copy doesn't hold,** where the site reads the copy's components, so that every reader after it, the statuses, the tiles, the map, the counts and the categories, has the 34. Then nothing reads `instead` for a tile, and the tile's borrowing of another component's page and preview goes. The implementer chooses where the list is cut.
- **The checks of property 2** go with the checks that already read each file: `checkMapping`, the category check in `readStatuses`, and the icon check in `checkContent`.
- **The text of property 3** is a field of the content entry, which `checkContent` checks against the copy's replacements and `[name].astro` draws after the summary. Its name and its type are the implementer's. Its words are written for a visitor, as the summary's are, and the review reads them against the decision.
- **The two lines of each of the three files go,** with the comments in `elements.ts` that quote the index. `mx-connected-button-group` stays the button groups' element, and the rail's two elements stay the rail's, so every element is still classified (RM6).
- **Also in this unit, without a ruling:** the roadmap entry of #111, `@ydinjs/signals`, goes from `packages/site/roadmap.json`, and its reading from `packages/site/roadmap-reading.json` in the same commit, because the build refuses a reading of an issue that no entry names (`RD-169` property 3). #111 is closed as not planned, which the page doesn't show anyway (`RD-169` property 4).

## Rows

| Row | Property |
| --- | --- |
| RC1 | `RD-272` 1: with the real copy and manifest, the site's components are the copy's entries whose page it holds, 34. Neither _Navigation drawer_ nor _Segmented buttons_ is a tile on `/components/`, a glyph of the map on `/roadmap/` or on Home, or counted in a count of the map, of the filter or of a heading |
| RC2 | 2: the build fails, naming the file and `components/navigation-drawer`, for a mapping, for categories and for icons that each have a line for it, one at a time |
| RC3 | 3: `checkContent` fails, naming the file and the title, for the navigation rail's entry without its text and for a text without _Navigation drawer_; and, naming the file, for the Buttons entry with a text. It passes with the real entries |
| RC4 | 3: on `/components/navigation-rail/` and `/components/button-groups/`, the text follows the summary, holds the title, and is inside `data-pagefind-body` and outside every `data-pagefind-ignore` |
| RC5 | 4: a search for _navigation drawer_ lists `/components/navigation-rail/`, and one for _segmented buttons_ `/components/button-groups/`, each with the section _Components_, as SR3's rows search |

**Rows that change,** in their own plans' terms:

- **CP1** (`site-components-plan.md`): 34 tiles in all, the number of `RD-272` property 1's components.
- **CP2:** its sentence on Segmented buttons goes, and its row in `components.node.test.ts` with it. Each tile of a component with a page leads to that page, and each other tile to its `/spec/` page.
- **CP4:** _All_ counts 34.
- **RM5** (`site-roadmap-plan.md`): the map has the 34 components, and neither of the two that the copy leaves out. The counts are over 34. Its assertion that the two outside the copy are Segmented buttons and Navigation drawer becomes RC1's: no component of the site is outside the copy.
- **RM4:** stays as it is. `components/segmented-buttons` is still an address that the copy doesn't hold.
- **CG1** (`site-categories-plan.md`): 8, 5, 7, 4, 8 and 2 components. `support/categories.ts` loses both titles.
- **CG5:** its case _for a component without a page_ goes, with the drawer's line in `fixture/categories-fail.ts` and its row in `components.node.test.ts`. After this unit, a component without a page has no elements, so the build reads no story file for it, and no component can make the case fail. `RD-258` property 4 stands as it is. The case of the cards, a story file named after no element, stays.

**Witnesses,** each a mutation that fails its row:

- **RC1:** the cut removed, so that the two are components again. It fails RC1, CP1, CP4, RM5 and CG1. This replaces RM5's witness _the components read with `readComponentGroups`'s 34_, which is now the right number.
- **RC2:** each of the three checks removed, one at a time.
- **RC3:** each of the three checks made a no-op, one at a time.
- **RC4:** the text drawn inside the header card's links, which are `data-pagefind-ignore`. It fails RC4 and RC5.
- **RC5:** the text not drawn. Without it, Pagefind must list neither page for its search. If it lists one anyway, the row can't tell, and the implementer stops for the architect.

**Engines.** No row reads layout. The search row runs in a browser, as SR3's do, and the feature proof runs the three engines' jobs, as [the rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says.

## Stop for the architect if

- the copy leaves out a component and names no replacement address that the site can read, or names one that is no component;
- a place other than those above names one of the two as a component;
- RC5's witness doesn't fail it.

## Not read

- The words of the two texts: the implementer writes them, and the review reads them against property 3.
- Whether any other site, such as Storybook, names the two as components: Storybook's sidebar has no section for either (`RD-258` property 3).

## Ruling on the feature proof

_Added 2026-12-28 by the architect,_ on the coordinator's task, on #1235's [feature proof](../reviews/site-replaced-components-1/feature-proof-claude.md) at `4515be749`, which proved the unit.

- **`reviewer-1` (C) is answered by a correction of the records.** No row, witness or code changes. [`RD-272`](../decisions/RD-272.md) now names two sentences of [`RD-172`](../decisions/RD-172.md) that it makes untrue: the sentence of _Differences from the boards_ that counts 36 components, which it supersedes, and property 15's list of what Pagefind indexes, to which it adds the text of its property 3. `RD-172` marks both where they stand.
- **Outside the unit:** the reviewer's note that `connected-button-group.mdx` gives Material's segmented buttons as its reference is #1237, which covers three other pages of Storybook with the same reference. It contradicts neither `RD-272` nor a written rule, because `RD-272` decides the site and not Storybook.

**Added again 2026-12-28 by the architect,** on the coordinator's task, on Mx Architect D's check of the closure: `RD-272` now names five sentences more that it makes untrue, in `RD-172` properties 2, 3 and 12, and in `RD-258` properties 1 and 4. A reading of the four decisions for others of the same kind found `RD-169` property 5's whole sentence and property 6's glyphs. Each decision marks them where they stand. No row, witness or code changes. `RD-172`'s heading, _"a tile per component of the spec copy"_, stays as it is, because it names the decision. Its property 3 is marked.
