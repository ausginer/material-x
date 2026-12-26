# The playground's code on a narrow screen: the implementer's report

The implementer's report for [#1149](https://github.com/ausginer/material-x/issues/1149), on `repo/site-narrow-code-1`, from `a3ada4562`. It implements [`repo:RD-255`](../decisions/RD-255.md) on its [plan](site-narrow-code-plan.md). Written on 2026-12-26.

## What was built

- **The build cuts the code into nested pieces:** `cutMarkup` in `markup.ts` gives them by their offsets, and `highlightPlayground` writes each in a `<span>`. The pieces are a start tag, each attribute with the space before it, what an element holds and each closing tag.
- **The script writes a start tag with the same pieces,** from `startTagPieces` in `start-tag.ts`. `startTagParts` keeps its form, so SH6 is as it was.
- **The styles** are one block for windows narrower than 600px in `components.styles.css`.

## Differences from the plan

- **The `>` has no element of its own and no rule.** The plan gave it both. Its witness, the `>` left inline, passed every row: text after a block has a line of its own anyway, and with no attribute before it the `>` stays beside the name. So the element and the rule did nothing, and I removed them. The witness is now a `>` joined to the last attribute.
- **A text has no element of its own and no rule,** for the same reason. The first version had both, and the [feature proof](../reviews/site-narrow-code-1/feature-proof-claude.md) found that the rule changes nothing (feature-1). The element then served only the selector of NC1's long word, so I removed it too, and the test finds the text by its content.
- **NC1 has one test more,** a word of 80 characters without a hyphen in the Cards page's code at 360px. The plan's witness, the wrapping of long words removed, failed on no page in Chromium, because each long word of today's entries breaks at a hyphen.
- **NC3's choice on the Divider page is _Start_,** which writes `inset="start"`. The control _Inset_ has no choice of its own name.

None of the plan's three reasons to stop came up, and no row of before changed.

## Rows

NC1 to NC5 are in `packages/site/tests/rows/narrow-code.node.test.ts`, 63 tests, which pass in Chromium. Each of the witnesses fails its row ([output](checks/witnesses.txt)).

The whole site suite passed in Chromium on this unit's code: 1119 tests in 28 files, SH1, SH4, SH6, CC6, CC12 and CC14 among them.

## Size

A component page's HTML is 22 bytes larger with gzip on average over the 29 pages, and 49 at most. I read it from the built pages, with the code's HTML of before put in the place of today's.

## The pictures

I read the code of the Navigation rail, Bottom sheets and Tabs pages at 412px, light and dark, and of the Navigation rail page at 1280px. The lines are the ones that property 1 gives, and the wide page is as it was. No picture is committed, as the task asked.

## Not checked

- Firefox and WebKit. The plan's probe read this layout in both, with the `>` in an element of its own. The merge queue runs the rows there.
- A real phone, and assistive technology.
