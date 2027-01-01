# The M3 column under a bold head, and the token tables' titles: plan

**Written 2027-01-01 by the architect, on `repo/spec-copy-tables-1`,** from `main` at `80de3c542`, for [#1288](https://github.com/ausginer/material-x/issues/1288) at revision 1 and [#1346](https://github.com/ausginer/material-x/issues/1346) at revision 0. The decision is [`repo:RD-94`](../decisions/RD-94.md), properties 13 and 14, which stay as they are. One architect session does the whole unit.

## What a reader sees

- **Lists, Menus, Search and Chips** show their variant tables without the column of the older Material 3 style, as the other pages do. Each page's head names the table among the parts left out.
- **Typography** shows _Type scale - Emphasized_ in bold above the table of the emphasized type styles, without asterisks.

## The existing solutions

The unit adds no mechanism. Both solutions are in the tool that writes the copy, `.scripts/m3-spec/`:

| Finding | The solution that exists | Why it misses the case |
| --- | --- | --- |
| #1288 | `expressiveTable` in `convert.ts` leaves out the column and the rows, and `convertPage` records the part | It compares a head cell's Markdown with the column's name, and the Markdown of a bold cell has its marks |
| #1346 | `wrap` in `html.ts` keeps the outer spaces of bold text outside its marks | `renderModule` in `build.ts` writes its marks itself, around the store's name as it is |

Two changes are outside the tool and its copy. The site's tests get the rows of #1346's property 2, which is about the page that the site renders. The root's `devDependencies` get `satteri`, at the version that the site already has, because #1346's witness 1 asks for a CommonMark parser in the tool's own tests, and this is the one that the site renders the copy with.

**Amended 2027-01-01 by the architect, with the code:** this paragraph named the site's row alone, and the plan didn't say which parser witness 3 uses.

## Readings

At `80de3c542`, with the [probe of the heads](probes/variant-heads.mjs.txt) and the [probe of the marks](probes/marks-as-text.mjs.txt) ([output](checks/before.txt)):

- The four tables of #1288 are the only ones of the copy with an _M3_ column. Bold is the only markup in a head cell that names _M3_.
- The title of `md.sys.typescale.emphasized` is the only text of the copy that shows `**`.
- None of the four tables has a row marked _Not recommended_. So only the converter's test shows that such a row goes.
- `just m3-spec-fresh` gives the site's release as `2026-12-17_12-20-16`, which is the copy's, and no changed page.

**One more place has #1346's fault, without an instance in the copy.** `renderCaption` in `convert.ts` writes a caption's custom label, `captionModifierCustomName`, between marks with the spaces that the content gives it. #1346 says that the tool moves the spaces of the pages' own text outside the marks, and for this field it doesn't. Its property 2 covers the field, so the unit repairs it too.

## Witnesses

| # | Property | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | `RD-94` properties 13 and 14, #1288 | `convert.node.test.ts`: a variant table with the heads `**M3**` and `**M3 Expressive**` and one row marked _Not recommended_ loses the column and the row, and the page's parts left out name the table | The comparison with the cell's Markdown, as now |
| 2 | The same, in the copy | `lists.md`, `menus.md`, `search.md` and `chips.md` have no _M3_ column, and each head names the table | — |
| 3 | #1346 property 1 | `build.node.test.ts`: for a set whose display name has a space at each end, the title that the build writes is parsed by a CommonMark parser as bold text with the name without those spaces | The name as the store gives it |
| 4 | #1346 property 2 | A row in the site's `spec-rendering.node.test.ts`: no built page of the copy has `**` in its text outside code, and Typography has _Type scale - Emphasized_ in bold | The copy's title as it is now |
| 5 | #1346 property 2, the caption's label | `convert.node.test.ts`: a custom label with a space at each end is written in bold without them | The label as the content gives it |

## Approach

- **A head cell is compared without its bold marks,** for both columns. The head's text stays as the page has it, so the columns that are left keep their bold heads. Making every table's head plain would change Material's text for no property.
- **A name that the tool puts between marks loses its outer spaces where the tool writes the marks.** The store keeps the name as Material gives it, because the store is a copy too, and the sets are matched by name without regard to those spaces already.
- **The four pages are pulled again, one at a time,** with `just m3-spec-pull components/<page>`, at the copy's own release. A pull writes its day into the page's head and the manifest, so those four pages get a new date of the pull, and the other pages don't change. Typography changes by `just m3-spec-build`, which reads only the store. If Material publishes another release before the pull, the pull stops and the question goes to the coordinator, because the copy's release isn't this unit's to change.

## Order with #1343

#1343 changes how the site renders the copy and isn't merged. It adds its rows at the end of `spec-rendering.node.test.ts`, so witness 4's row goes elsewhere in that file. It reads a token table's title as bold text followed by the set's name, which stays the title's form.

## Work list

1. The converter and the build, with witnesses 1, 3 and 5, each seen to fail before its repair.
2. The four pulls with their reports in `checks/`, and the build.
3. Witness 4, seen to fail on a build of the copy from before the repair, and the site's rows that read the copy.
4. A short report with the readings, and the pull request, which closes both issues.
