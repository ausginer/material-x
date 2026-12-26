# The playground's code on a narrow screen: plan

**Written 2026-12-26 by the architect, on `repo/site-narrow-code-1`,** from `main` at `b29dc48bf`, for [#1149](https://github.com/ausginer/material-x/issues/1149). [`repo:RD-255`](../decisions/RD-255.md) has the properties. No question is open, and an implementer can start. The plan and its implementation share this branch and one pull request, with `Closes #1149`.

## What a visitor sees change

On a component's page in a window narrower than 600px, each attribute, text and closing tag of the playground's code is on a line of its own, with its indentation. A long value wraps under its own start. The code stays so while the visitor uses the controls. The copy button copies what it copies today, and a wider window shows what it shows today.

## Approach

**The markup stays one, and only styles change the layout.** The build puts the pieces of the code in elements, and below 600px the styles draw these elements as blocks and collapse the whitespace between them. From 600px up the same elements are inline and change nothing.

The pieces are an element's start tag, each attribute in it with the space before it, each closing tag, and **what an element holds, as one nested element**. Each nested one is indented by one level, so the depth comes from the nesting.

**A text and a start tag's `>` have no element and no rule.** What stands beside a text is always a block, and so is an attribute before the `>`, so each has a line of its own without them. Without attributes, the `>` stays beside the name. _(Corrected 2026-12-26: the plan listed both as pieces. The implementer found that the `>`'s element changes nothing, and the [feature proof](../reviews/site-narrow-code-1/feature-proof-claude.md) found the same of the text's rule.)_

**Why nested, and not a depth on each piece,** as the coordinator's prototype had it: the prototype's depth was an inline style, which row SH1 of `RD-245` refuses in a code block. A class for each depth would need a rule for each, and an entry deeper than the last rule would lose its indentation without a failure.

**The page's script writes a start tag with the same pieces.** `start-tag.ts` has the tag's parts for the script, and `highlight.ts` the build's HTML. SH6 already compares the two as HTML after each control and each press on every component page, so it fails when only one of them gets the pieces.

## Readings

[`layout.ts`](probes/layout.ts) gives the 29 published component pages this branch's entries in this structure, with an element for each text and each `>` too, which draw the same lines, and reads each drawn row of characters with its column ([output](checks/layout.txt)). In Chromium, Firefox and WebKit:

- **At 360, 412 and 599px** every row is the one that property 1 gives, no row reaches past the edge, and the text is the entry's markup.
- **At 600 and 1280px** every row and every height is today's, and a selection copies the markup.
- **A start tag that loses all its attributes** gets its `>` back beside its name, by the styles alone. At 360px one name is longer than a line, `mx-circular-progress-indicator`, and wraps.
- **The height in total,** today and with the layout:

  | Width | Chromium      | Firefox       | WebKit        |
  | ----- | ------------- | ------------- | ------------- |
  | 360px | 6930 → 9560px | 6762 → 9760px | 6846 → 9760px |
  | 412px | 5566 → 9140px | 5544 → 9240px | 5586 → 9240px |
  | 599px | 4092 → 9060px | 3948 → 9060px | 3948 → 9060px |

- **The page's HTML:** 36 bytes more for each component page on average, with gzip.

## What the implementer needs to know

- **`2ch` is less than two characters here.** The code inherits the body text's letter spacing, 0.5px, which `ch` leaves out, so each level is 1px short. With the spacing added, the columns are exact.
- **`.content` is a class of the site's page layout,** in `chrome.styles.css`, with a padding of its own. A piece's class needs a name that no other sheet has.
- **The script finds a start tag by its order among the `.playground-tag` elements.** The nesting keeps that order. SH4 reads that each of them holds one start tag and nothing else.
- **HTML is highlighted whole and then cut,** as today, because a piece alone has lost its context. The cut now has more places.
- **A text needs no trimming:** the whitespace at its ends collapses beside a block.
- **#1146 changes `[name].astro` and several entries.** Merge `main` before you start, if it has merged by then.

## Rows

| Row | Property |
| --- | --- |
| NC1 | 1, 2 and 4: at 360, 412 and 599px, on every component page, the drawn rows are the lines that property 1 gives for the entry's markup. The row computes the lines from the entry, and reads the rows from the characters' boxes. Each row of a line starts within a quarter of a character of the line's column, none reaches past the block's edge, and the code's text is the markup |
| NC2 | 3: at 600 and 1280px, on every component page, the drawn rows are those of the same text as one plain text in the same block, and a selection of the code copies the markup |
| NC3 | 5: at 412px, NC1's reading for the changed text, after _Filled_ takes the last attribute of the Cards page's subject, and after a choice of _inset_ gives the Divider page's subject its first |
| NC4 | 4: at 412px, after a change of a control, the copy button copies the code's text, with the line breaks and spaces of the markup |
| NC5 | 6: at 412px with scripts disabled, NC1's reading on one component page |

**Which rows of today read what this changes:** none of them reads where a playground's line wraps or what its selection copies. SH4 reads the built text, CC6 and CC14 read the code's text at 1280px, and CC12 reads the page's width at 360, 412 and 599px. They stay as they are and pass, and so do SH1 and SH6, whose text doesn't change.

**Witnesses,** each a mutation that fails its row:

- **NC1:** an attribute's indentation removed; the `>` joined to the last attribute; the letter spacing left out of the indentation, which needs a page with elements three levels deep to pass a quarter of a character; the wrapping of long words removed, which needs a word without a hyphen that is longer than a line. No entry has one, so NC1 has a test that puts it in the Cards page's code at 360px.
- **NC2:** the styles applied at every width.
- **NC3:** the script's start tag without the pieces, which SH6 fails too; a `>` that always has its own line.
- **NC4:** the button copying the selection's text.
- **NC5:** the pieces added by the script and not by the build.

By hand, in the report: a screenshot of the Navigation rail, Bottom sheets and Tabs pages' code at 412px, light and dark, and one at 1280px.

## Stop for the architect if

- a piece can't be cut without cutting a part that has a color;
- an entry's markup holds something other than elements and text, such as a comment, which property 1 doesn't name. None does today;
- a row of today has to change.

## Not read

- The site built with the change. The probe changed the published pages after their load.
- A real phone, and assistive technology.
- The script's own writing of a tag. The probe only removed attributes from a tag.
