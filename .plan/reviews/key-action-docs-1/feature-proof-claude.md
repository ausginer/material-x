# Feature proof: the condition on the docked toolbar's key-action example

- **Reviewed:** `bae6ac60660e583260305ce417cdcec4e73bd241`, on `material-x/key-action-docs-1` (#928), from `a016182f9`.
- **Contract:** #922 r1, which names no decision.
- **Verdict: #922 r1 is met.** No finding. `verify`'s run [50992446271](https://github.com/ausginer/material-x/actions/runs/50992446271) passed in full on the reviewed head, in the three engines and `docs`.

## What was read

The unit changes one line of `packages/material-x/src/toolbar/docked-toolbar.mdx`, in section _Arrangement_. It adds two sentences to the text of the key action's example:

> With the example below, the key action is in the middle of the toolbar when the items before it and the items after it take up the same width. Otherwise, it is nearer to the narrower side.

**Property 1 is met.** The place is the one that the property names, and the text has both of its parts: the condition, and where the key action is without it.

**The text is true of the example.** `keyActionSnippet` is unchanged, and gives the key action two equal automatic margins. The text agrees with each reading in #922, whose middle is 640px:

| Items before and after | `spaced` | `centered` | By the text |
| --- | --- | --- | --- |
| 2 and 2 | 640 | 640 | In the middle |
| 3 and 1 | 692 | 720 | Nearer to the end, the narrower side |
| 1 and 2 | 614 | 600 | Nearer to the start, the narrower side |
| 2 and 2, the first wider | 684 to 687 | 684 to 687 | Nearer to the end, the narrower side |

- **The offsets follow from the layout.** Two more icon buttons on one side are two targets of 48px and two column gaps. Half of that is the 52px and the 80px of the second row, and half of one target and one gap is the 26px and the 40px of the third.
- **The text says width and not number,** which the last row needs.
- **The readings still apply.** They were made at `a8740ca65`. From there to the reviewed head, `packages/material-x/src` and `packages/core/src` change only in this page and in the search view's styles.

**The text follows `technical-english.md`.** The sentences are direct, each _it_ stands for the key action, and _items_ is the word that the toolbar's own documentation uses. _The narrower side_ is the property's own wording. The sentence about the `impl` part still comes directly before the code that it explains.

## Mutations

None was run in any engine, and none was read from the implementer's record. The contract's witness is the reading of the text, and the unit has no suite row. At `a016182f9` the text has neither sentence, and the property isn't met there.

## Not covered

- **No browser was run for this review.** The behavior is #922's readings, which nothing here gives a reason to doubt.
- **The rendered page** wasn't opened. The change is plain text in an existing list item, and `docs` passed.
- **Sides of the same width with a different number of items** have no reading. The text's claim for them rests on the equal margins.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.
