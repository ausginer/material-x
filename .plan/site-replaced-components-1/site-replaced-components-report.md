# The site without the components that Material 3 replaced: the implementer's report

Written on 2026-12-28, on `repo/site-replaced-components-1` from `c81c305ff`, for #1232 and [`repo:RD-272`](../decisions/RD-272.md), against the [plan](site-replaced-components-plan.md). **All of the plan is built,** and none of its three stops applied.

## What changed

- **The cut** is in `readCopy`, in `src/spec/copy.ts`. The copy's `components` are the entries whose page it holds, 34 today. A second list, `replaced`, has the title of each component that the copy leaves out and the address that it names instead. A tile no longer borrows another component's page or preview.
- **The check of property 2** is `checkAddresses`, in `src/components/addresses.ts`. `checkMapping`, `readStatuses` and `checkContent` call it for the mapping, the categories and the icons.
- **The text of property 3** is the content entry's field `replaces`. `checkContent` checks it, and `[name].astro` draws it as a paragraph after the summary, in the summary's style.
- **The two lines** of the mapping, the categories and the icons are gone.
- **The roadmap** has no entry and no reading of #111.

## The two texts

- **Navigation rail:** _"Material 3 no longer recommends the navigation drawer, and names the expanded navigation rail in its place. mx-navigation-rail with the expanded attribute is that rail, and it stays beside the content. The modal expanded rail, which covers the content, isn't available yet."_
- **Button groups:** _"Material 3 no longer recommends segmented buttons, and names the connected button group in their place. mx-connected-button-group is that group, and its value says which one of its switch buttons is checked."_

## Rows

| Row | Where |
| --- | --- |
| RC1 | Four rows of RC1 in `components.node.test.ts`. The counts are in CP1 and CP4 there, and in RM5 in `roadmap.node.test.ts` |
| RC2 | Two rows of RC2 and one of CC11 in `components.node.test.ts` |
| RC3 | Three rows of CC11 there, and CC11's row that the real entries pass |
| RC4 | Two rows of RC4 there |
| RC5 | Two rows in `search.node.test.ts` |

- **The rows that the plan changes** are changed as it says. RM7 also counted 36 glyphs, which the plan doesn't list, and counts 34.
- **The whole site suite in Chromium,** on `5931cc7ba`: 1182 of 1182 tests in 28 files. After it, one assertion of RC4's row changed, to fail on the text's place and not on a `TypeError`. That row was run again on a new build, with the rows of RC1, RC5, CP1, CP4 and RM5, and all 18 passed.
- **Each of the plan's witnesses fails its row** ([output](checks/witnesses.txt)). Each of the six mutations of a check fails exactly one row. Without the text, Pagefind lists neither page for its search, so RC5 can tell.
- **RC1's witness puts back the two lines of the categories and of the icons too.** Without them the build fails on the missing category before any row reads a page.
- **By hand,** in Chromium at 1280px and 400px: `/components/`, `/roadmap/` and the two pages. None scrolls sideways. The pictures at 1280px, and the rail's page at 400px, were looked at.
- **The site's `typecheck`,** and `fmt` and `lint` on the changed files, pass.

## What the plan didn't foresee

- **The builds from a fixture copy of the spec need a mapping of their own.** They read the site's mapping, whose addresses that copy doesn't hold, so the new check would refuse them. `SITE_COMPONENT_ELEMENTS` names the mapping's module, as `SITE_COMPONENT_CATEGORIES` names the categories', and `tests/fixture/spec-copy-elements.ts` is the fixture's.
- **The icon font still holds `sensors`,** the icon of #111's entry. The build refuses only an icon that the font lacks, and the next run of `just fonts` drops it.

## Not checked

- Firefox and WebKit. The review and the merge queue run them.
- The deployed site. Every reading is of a local build.
