# Ruling on `reviewer-1` of #1070, and the closure of #1068

Written by the architect on 2026-12-24, on the coordinator's task, at `e8f6ef83d`. The code is that of `afd7d93ce`, which the [feature proof](../reviews/site-tabs-row-1/feature-proof-claude.md) accepted.

**`reviewer-1` is right, stays tier B, and is #1075.** It doesn't hold #1070 or the closure of #1068.

## Why the cost isn't accepted

- **The fault goes both ways.** The reviewer found that a row can fail although the site is right. The [readings](checks/pause.txt) for this ruling add the opposite: a row's conditions can pass although a tab would be drawn too early, when each stalled frame comes while the page is still hidden for its fonts (`repo:RD-183`). A rare false failure could be a cost of property 3. A row that misses its defect isn't one.
- **Both come from one cause with a small repair.** The server's pause has a fixed length, and nothing ties it to what the page has drawn. A pause that ends when the row has seen the stall removes both: in the probe, 160 of 160 loads of the right page pass, and 116 of 116 without the hold's rule are refused. `home.node.test.ts` already waits in this way.

## Why it doesn't hold #1070

- **The four properties of #1068 are met,** and property 3 requires the failure that the reviewer describes.
- **At about CI's load, neither fault was seen:** 0 of 272 loads in Firefox had the first, and the rows pass in `verify`.
- **`main`'s rows are worse today.** They fail on a page that stops after the script, which has failed other pull requests, and they accept a load that never stalled. The second fault is theirs too, because they also accept a frame drawn during the wait for the fonts.

## The two sentences of #1068 that disagree

The description said that the test then _"fails only when a tab is drawn before the script has run"_, and property 3 also requires a failure when no stall was seen. Property 3 is right, and Amendment 1 corrects the description.

**The implementer's second condition, a frame with only a part of the script's text, is accepted.** It is what property 3 asks for, _"while the parser was inside the script's text"_, so the property doesn't change.
