# PR #1013, a tooltip that knows its own list on its anchor: feature proof

**Files were read at:** `87e4dad69`, the head of `material-x/tooltip-own-list-1` and of PR #1013, in slot h. **Change reviewed:** against `9f932ee32`, the head of #991, on which it is stacked.

**Governing records:** #1007 r0, [`repo:RD-155`](../../decisions/RD-155.md) properties 7, 12 and 14, and [`repo:RD-207`](../../decisions/RD-207.md) properties 4 and 5 with the amendment of 2026-12-23. The implementer's [report](../../tooltip-own-list-1/tooltip-own-list-report.md).

**Lens:** feature proof.

**Verdict: not accepted at `87e4dad69` until the architect decides feature-1.** The six witnesses and the three properties of #1007 hold in Chromium, Firefox and WebKit, and no order of writes that I tried makes the tooltip's memory wrong about who wrote last. But in WebKit, a button that the page takes out of a tooltip can now keep its text, which it doesn't at `9f932ee32`. The memory follows #1007's property 1 there, and the result is against `RD-155` property 7.

**CI is pending.** `verify` run `51318398176` on `87e4dad69` had its `chromium`, `firefox` and `webkit` jobs in progress when this was written. The unmutated pass in Firefox and WebKit waits for it.

## Scope

- **Read:** the whole diff, `useChildren`, `useChildContext`, and the description code of `TextFieldCore`, `mx-select` and `mx-split-button`.
- **Ran, one engine at a time:**
  - the tooltip, text field and select rows, `split-button.browser.test.ts` and `axe.browser.test.ts`, unmutated in Chromium: 1770 pass and 7 are skipped;
  - `rich-tooltip.browser.test.ts` and `tooltip-description.browser.test.ts`, unmutated in the three engines: 132 pass in Chromium, and 96 pass and 36 are skipped in each of the other two;
  - eleven mutations in the three engines ([readings](checks/mutations.txt));
  - 34 sequences of writes on a native button and an `mx-button`, and 16 on each text field and the select, at the head and, except for one sequence, at `9f932ee32` ([probe](probes/own-writes.browser.test.ts.txt), [readings](checks/own-writes.txt));
  - the size of `complete` at both states ([readings](checks/complete-size.txt)).
- **Baselines:** no proposal is recorded, and the pull request has no `record-baselines` label. No inspection is owed unless CI's visual rows, which are pending, say otherwise.
- **Not covered:** Safari itself, a screen reader, the accessibility trees of Firefox and WebKit, and the select's description in those two, which its internals don't show to a page.
- **Other sessions ran tests in the container at the same time.**

## The properties

| Property | Reading |
| --- | --- |
| #1007, the six witnesses | Hold in the three engines. The first five fail with the source of `9f932ee32`, and the sixth when every empty list is the tooltip's |
| #1007, 1: the list is the tooltip's until the page writes | Holds, also for a write of the elements that the tooltip wrote |
| #1007, 2: an anchor that replaced another is followed | Holds, with its row |
| #1007, 3, and `RD-207` 4 and 5: a text field and a select aren't observed | Holds, by the source |
| `RD-155` 7: the list is set again when the slots change | Holds, also out of the document |
| `RD-155` 7: the list is cleared from an anchor that leaves | Holds in Chromium and Firefox. In WebKit it doesn't after an empty `aria-describedby` of the page's (feature-1) |
| `RD-155` 12: WebKit's limit | Doesn't hold as written (feature-2) |
| `RD-155` 14: the tooltip stops observing a former anchor | Holds, by the source and the probe. No row holds it (feature-3) |

`RD-207`'s amendment has its status sentence.

## What the coordinator asked

**An order of writes in which the memory is wrong: I found none.** These read right in the three engines:

- **In one task:** the page's description before and after a new text, one that is given and removed around it, and one that arrives in a microtask after it.
- **Between two tooltips:** an anchor that moves in one task or in several, that goes to the second and back, that enters a second tooltip which reads it at once because it is inserted with it, and two anchors that change places.
- **A tooltip that leaves the document:** the page writes on the anchor, replaces the text, or takes the anchor out while it is away.
- **The same elements:** when the page sets `ariaDescribedByElements` to the element that the tooltip had set, the list becomes the page's. A new text then doesn't replace it, and an anchor that leaves keeps it. At `9f932ee32` the list was cleared from an anchor that left. #1007's property 1 asks for the new reading.

**The changes of a text field's and a select's description all arrive.** The 16 sequences read the same at the head and at `9f932ee32`, for `mx-text-field` and `mx-multiline-text-field` in the three engines and for `mx-select` in Chromium. They cover the tooltip's text, the supporting text, the page's own description, and a field that moves. The tooltip's observer had nothing to add: the field and the select follow their own host's `aria-describedby`, and the tooltip gives its text through the `ChildContext` at each read of its slots.

**In WebKit, after an empty `aria-describedby` over the tooltip's text,** this holds, for a native button and an `mx-button`:

| What follows | `9f932ee32` | `87e4dad69` |
| --- | --- | --- |
| Nothing | The tooltip's text | The tooltip's text |
| The text changes inside its element | The new text | The new text |
| The text's element is replaced | No description | No description |
| A second text element is added | Both texts | The first text alone |
| The anchor moves out of the tooltip | No description | **The former tooltip's text** |
| The anchor moves into a second tooltip | The second one's text | **The first one's text** |
| The page removes the attribute | The tooltip's text | The tooltip's text |

So the replaced element isn't what changes here: at `9f932ee32` the description was lost too, by #1007's defect. In Chromium and Firefox the empty attribute takes the text off at once, at both states, and it stays off in each of these cases but the last.

**The 72 bytes of `complete` are an effect of the compression.** Before Brotli, `complete` shrinks by 76 bytes, from 361,770 to 361,694, and nothing outside the two tooltips changes. With the same modules in the opposite order, it shrinks by 114 bytes in Brotli. The implementer's sizes read the same for me.

## The mutations

All eleven were repeated in the three engines, and none is read from the implementer's record. The first six are his, and the last five are mine. The numbers are failed rows of the two files.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `useTooltipBehavior.ts` as at `9f932ee32` | 5 | 5 | 5 |
| Every empty list is the tooltip's | 6 | 6 | 6 |
| Only the first anchor is observed | 1 | 1 | 1 |
| The records aren't taken before the comparison | 1 | 1 | 1 |
| The record of the tooltip's own write isn't taken | 10 | 10 | 10 |
| A new anchor inherits the former one's ownership | 1 | 1 | 1 |
| The observer's callback doesn't end the ownership | 4 | 4 | 4 |
| The list isn't cleared from an anchor that leaves | 7 | 7 | 7 |
| The observer stays on a former anchor | 0 | 0 | 0 |
| The tooltip writes on a text field and a select | 35 | 14 | 14 |
| A text field and a select are observed, and not written on | 0 | 0 | 0 |

- **The fifth fails 10 rows and not the 9 of the record,** because that run came before the second tooltip got a text of its own, as the record says.
- **The tenth fails more rows in Chromium,** because the rows of its accessibility tree run only there.
- **The last one survives by design:** #1007 gives the source as property 3's witness, and none of my probe's readings changes with it.
- **The ninth is feature-3.**

## Findings

### Finding feature-1: in WebKit, a button that leaves the tooltip keeps its text after the page wrote an empty aria-describedby

**Tier A, for the architect. #1013 brings it: at `9f932ee32` the text is cleared.**

- **Current behavior:** in WebKit, the page writes `aria-describedby=""` on a button that has the tooltip's text, and then takes the button out, in the same task or later. Outside, the button keeps the former tooltip's text as its description. In a second tooltip, it has the first one's text, and not the second's. A second text element that is added to the first tooltip isn't added to the list either.
- **Contract:** `RD-155` property 7 has the tooltip clear the list from an anchor that leaves _"if the list is still the one that it set"_, and it is still that list. #1007's result is that a button has _"none outside a tooltip"_. But #1007's property 1 says that the list is the tooltip's _"until the page writes the anchor's `aria-describedby`"_, and the page has written it. The implementation follows property 1. The two texts disagree here, because WebKit doesn't change the list for that write.
- **Why it is a problem:** a page that asked for no description gets a wrong one, from a tooltip that isn't around the button. The two tooltip pages name an empty list for that purpose and say that WebKit ignores the empty attribute, so the case is narrow. An empty list is right in the three engines.
- **Evidence:** the sequences that begin with _"empty attribute"_ in the [readings](checks/own-writes.txt), in WebKit, at both states.
- **Required property:** for the architect. Either an anchor that leaves a tooltip keeps nothing that the tooltip wrote, whatever the page wrote over it, or the decision names this as a limit in WebKit.

### Finding feature-2: property 12 and the two tooltip pages say that an empty aria-describedby changes nothing in WebKit

**Tier B, for the architect, with feature-1.**

- **Current behavior:** `RD-155` property 12, `tooltip.mdx` and `rich-tooltip.mdx` say that in WebKit an empty `aria-describedby` over the tooltip's text _"changes nothing"_, and that the anchor keeps the text. The write now ends the tooltip's ownership of the list. The anchor keeps the text at first, and then the table above holds.
- **Why it is a problem:** a page's author reads that the write has no effect, and it stops the tooltip from updating and clearing the text. The advice in the same place, to set an empty list, is right.
- **Not new in part:** at `9f932ee32` the sentence was already wrong once the text's element was replaced.
- **Required property:** the decision and the two pages say what the engines do after the architect's decision on feature-1.

### Finding feature-3: no row fails when the tooltip goes on observing a former anchor

**Tier C.** The behavior is right at the head.

- **Current behavior:** with the observer left on an anchor that was replaced, no row of the two files fails, in any engine.
- **What changed since #991:** its feature proof found that a page couldn't tell the difference, so it wasn't a finding. Now it can. A page's write on the former anchor would end the tooltip's ownership of the new anchor's list, and the next replaced text would leave the new anchor without a description.
- **Contract:** `RD-155` property 14 has the tooltip stop observing an element that is its anchor no more. #1007 names no row for it, so the implementer delivered what it asks.
- **Evidence:** the ninth mutation, and my probe's sequence _"the anchor replaced, the page writes on the former one, the text replaced"_, which reads the new text at the head and an empty list with the mutation, in the three engines.
- **Required property:** a row fails when a write on a former anchor changes what the tooltip does with its present one.

## Observation

A clone of an anchor, or of a tooltip with its anchor, copies the empty `aria-describedby` and not the list. A tooltip takes that attribute for the page's, so the clone has no description. I read it for a clone of the anchor in the three engines, at both states, so #1013 doesn't cause it, and #1007 doesn't name it.
