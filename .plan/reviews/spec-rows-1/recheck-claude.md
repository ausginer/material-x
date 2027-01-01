# The black box of an unplayed video and the merge of the base (#1267, #1286, `repo:RD-283`): recheck

**Files were read at:** `18f17c2d5` (`repo/spec-rows-1`, slot `c`), on 2026-12-30. **Subject:** `08b75af5a...18f17c2d5`, after the [feature proof](feature-proof-claude.md) accepted `08b75af5a`: the answers to its two findings, items 1 to 5 of the plan's [ruling](../../spec-rows-1/spec-rows-plan.md#ruling-of-2026-12-30-on-the-owners-reading-of-the-pages) (`54ede2f72`), the merge of the base (`fedf48186`), and `18f17c2d5`.

**Verdict: accepted at `18f17c2d5`, with no finding.** `verify` passed on this head ([run 52836717498](https://github.com/ausginer/material-x/actions/runs/52836717498)), with Chromium's jobs only. Firefox and WebKit were read here.

## The feature proof's findings

- **reviewer-1 is closed.** The plan records the owner's answers to Q1 and Q2, and `RD-283` states them.
- **reviewer-2 is closed.** Each of the four citations names release `2026-11-19_06-20-01`. The base's copy is at that release and has the cited rows, figures and quote.

## The ruling's items

1. **The black box holds.** In the light and the dark scheme, a video that hasn't played is black with the browser's controls visible in it, in each engine. Screenshots of _Cards_ were looked at in all six cases. An image keeps its white surface and its text color.
2. **Witness 12's row** reads both schemes, and fails without the black background and without the controls, in each engine.
3. **Witness 13's rows** read the images alone, and fail with an image on black, in each engine.
4. **The rule for Chromium's controls is needed.** Without it, both of witness 12's rows fail in Chromium. Firefox and WebKit pass without it, as its comment says.
5. **The comments** of `spec.styles.css` agree with the amendment. `markdown.ts` has no text on a video's surface.

**In Chromium, a loading animation can show in the box as the page opens.** It was seen in the dark scheme only, and was gone within about half a second. The page made no request for a video. It is the browser's own, so it isn't a finding.

## The merge

- **Four files had conflicts,** and the resolution of each is right: `RD-282.md` keeps the base's amended text and this unit's dated note, `markdown.ts` and `spec-rendering.node.test.ts` leave out the density and its rows, which `RD-283` supersedes, and the fixture page keeps both sides' lines. Nothing else in the merge differs from what Git merges by itself.
- **The base's row on an image at another address is kept,** and passes.
- **No row or source of this unit opens a spec page at its old address** after `18f17c2d5`.

## An image at an address that isn't `http:` or `https:`

- **It is its alt text alone,** as `RD-162` property 3 says. Without the new visitor, the base's row fails.
- **Nothing changes on the real pages.** Every image of the copy is at an `https:` address, and the built spec pages are the same, byte for byte, with and without the visitor.
- **Read with a probe,** beyond the row: an image with a size, and one in a row's cell, are their alt text alone too. In a list item without a paragraph the note stays, but the copy has no image in a list.

## What was read

- **The affected files, unmutated, in the three engines:** `spec-rendering`, `spec-page`, `spec-files`, `descriptions`, `fonts` and `search`. Of 220 tests, Chromium passed 220, Firefox 218 with 2 skipped, and WebKit 217 with 3 skipped.
- **Mutations repeated in the three engines,** each caught in each engine but the fourth: the new visitor removing nothing; the video on white; no background on the video; Chromium's dark box kept, caught in Chromium only; `controls` left out; an image on black; `preload` left out; no referrer policy.

The output is in [`recheck.txt`](checks/recheck.txt), and the probes are in [`recheck-mutations.mjs.txt`](probes/recheck-mutations.mjs.txt) and [`recheck-loading.mts.txt`](probes/recheck-loading.mts.txt).

## What wasn't read

- The unit's other mutations, on the rows' layout, the labels and the converter. Neither the ruling nor the merge changes those mechanisms, so the feature proof's readings stand.
- The site's other row files in Firefox and WebKit, and what #1270 and the base's other commits change by themselves.
- A video that plays. The feature proof played one in each engine, and only the box's background and color scheme have changed since.
- The base's later commit `081beb818`, which changes records only.
- **Baselines:** no proposal exists and none is owed. The unit changes nothing that a visual row draws, so the `baselines` pass wasn't launched.

## Recheck of the merge of `main` after #1275

**Files were read at:** `4cd611520`, on 2026-12-30, in slot `c`. **Subject:** that commit's tree alone, as the plan's [_Closure_](../../spec-rows-1/spec-rows-plan.md#the-merge-of-main-after-1275) asks.

**Verdict: the merge is what the closure owes, with no finding. The acceptance stands once `verify` passes on this head.** It ran when this was written ([run 52857298886](https://github.com/ausginer/material-x/actions/runs/52857298886)).

- **The tree is the computed one.** `git merge-tree --write-tree --merge-base=081beb818 0909d162b 67e7f983c`, run on the merge's two parents, reports no conflict and prints `885fc50a3617596029e6de65f7d96cae18c024eb`, which is the tree of `4cd611520`.
- **The unit's diff is unchanged.** `git diff 0909d162b 4cd611520` and `git diff 081beb818 67e7f983c` are the same, byte for byte.

**Not read:** anything else. No test was run, and no browser run or baselines proposal is owed.
