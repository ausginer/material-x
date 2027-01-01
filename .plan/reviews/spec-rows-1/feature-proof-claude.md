# Material's rows, the labels and the videos on the spec pages (#1267, #1286, `repo:RD-283`): feature proof

**Files were read at:** `08b75af5a` (`repo/spec-rows-1`, slot `c`), PR #1286. **Diff reviewed:** `cfb31a731...08b75af5a`, against `repo/spec-image-sizes-1`.

**Governing records:** [`repo:RD-283`](../../decisions/RD-283.md), the [plan](../../spec-rows-1/spec-rows-plan.md), and [`repo:RD-94`](../../decisions/RD-94.md) property 13 for the pull.

**Verdict: accepted at `08b75af5a`.** Each property of `RD-283` holds in Chromium, Firefox and WebKit. The two findings are tier C and don't hold the unit. The base has moved to `08978d7ef` since, and changes `markdown.ts` too, so the merge of the base owes a recheck of what it changes.

## Did the converter lose or change anything?

**This unit's change of the converter altered no text.** On Material's content files of the release, downloaded again, the base's converter writes the first pull's copy byte for byte, and the branch's converter writes the head's. Every image, video and row that Material shows outside the parts left out is in the copy, in its cell and with its share ([`converter.txt`](checks/converter.txt)).

**One older fault of the converter shows on two more pages,** and it is registered as #1288. The rule for a variant table's _M3_ column doesn't match a bold head. Material made Search's head bold, so that table has its _M3_ column back, and Chips has a new table with one. No row marked _Not recommended_ came through.

**Two pages are much shorter, by the rule and not by a fault.** Material moved its older chips and text fields under headings with _baseline_, which `RD-94` property 13 leaves out. Chips goes from 270 token rows to 58, and Text fields from 168 to none, because the store lacks Material's new set (#1287). The values that Material changed, such as the sheet handle's padding from 22 to 16dp, are in #1290 and #1299 to #1301.

## Findings

### The owner's answers aren't in the records (reviewer-1)

- **Tier:** C.
- **Current behavior:** the plan's _Questions for the owner_ still asks Q1, the labels' line, and Q2, the light box before a video plays. `RD-283` _Not decided_ leaves the second open too. The coordinator's task says that he chose the default for both.
- **Why it is a problem:** a later reader takes both for open questions.
- **Required property:** the records state what the owner chose.

### Two comments and a test cite text that the copy no longer has (reviewer-2)

- **Tier:** C. No value changes, and #1299 replaces these chips.
- **Current behavior:** `chip.spec.browser.test.ts` (lines 111 and 123) and the chips' `input` and `set` style sheets name the _Padding between elements_ rows, the figures `specs-12` and `guidelines-49`, and the quote _"Keep an 8dp minimum space between chips"_ of `m3-spec/pages/components/chips.md`. The base's copy has each of them. This pull's copy has none.
- **Why it is a problem:** a reader who follows the citation finds nothing, and the comments don't name the release that they were read at.
- **Required property:** a citation of the copy leads to its text, or names the release that has it.

## What was read

- **The affected files, unmutated, in the three engines,** with two reruns for time limits on a busy machine and one missing input of the reviewer's setup ([`engines.txt`](checks/engines.txt)).
- **Mutations repeated in the three engines** ([`mutations.txt`](checks/mutations.txt)), each caught in each engine: the marks dropped; shares of the row less its gaps; the choice by the window's width; the cell's width ignored; the media not filling the cell, without its maximum, and with its height kept; no label; the line as wide as the article; no player; `preload` left out; no referrer policy. The rule for Chromium's dark box is caught in Chromium only, as its comment says.
- **Mutations of the converter:** seven, each caught.
- **Mutations read from the implementer's Chromium record:** `RD-282`'s density, a bold _Do_ anywhere, a label only after an image, `preload="metadata"`, and `autoplay`.
- **The reviewer's own probes:** marks that the site can't read, a real video played in each engine, and the layout of all 80 pages at three widths. The pages of cards, chips, text fields and components were looked at with Material's images.
- **The JSDoc** that the unit changes is internal. The head of `markdown.ts` keeps each condition of the base's text, but for those on the density, which `RD-283` removes.
- **`verify`** passed on `08b75af5a`, with Chromium's jobs only.

## What wasn't read

- The site's other row files in Firefox and WebKit. `verify` ran them in Chromium.
- What Material's pages said before: the site no longer serves the older releases. So Material's own changes were read as the difference between the two copies.
- The sizes of the images, beyond `RD-283` property 4: the task leaves the base's finding out.
- The merges with the base's later commits and with #1270.
- **Baselines:** no proposal exists and none is owed. The unit changes nothing that a visual row draws, so the `baselines` pass wasn't launched.
