# PR #1013, a tooltip that knows its own list on its anchor: feature proof

**Files were read at:** `87e4dad69`, the head of `material-x/tooltip-own-list-1` and of PR #1013, in slot h. **Change reviewed:** against `9f932ee32`, the head of #991, on which it is stacked.

**Governing records:** #1007 r0, [`repo:RD-155`](../../decisions/RD-155.md) properties 7, 12 and 14, and [`repo:RD-207`](../../decisions/RD-207.md) properties 4 and 5 with the amendment of 2026-12-23. The implementer's [report](../../tooltip-own-list-1/tooltip-own-list-report.md).

**Lens:** feature proof.

**#1007 r2 was rechecked at `4fc86674f`,** and [its section](#recheck-at-4fc86674f) has the present verdict. [The section on r1](#recheck-at-0b1c5412e) describes `0b1c5412e`, and the sections before it `87e4dad69`.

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

## Recheck at `0b1c5412e`

**Files were read at:** `0b1c5412e`, the head of PR #1013, in slot h. **Change reviewed:** `b5d531a36`, `39f3be8a3` and `0b1c5412e`, against `87e4dad69`.

**Governing records:** #1007 r1, and [`repo:RD-155`](../../decisions/RD-155.md) properties 7, 12 and 14 with the thirteenth amendment. The implementer's [report](../../tooltip-own-list-1/tooltip-own-list-report.md#the-repair-of-r1).

**Verdict: not accepted at `0b1c5412e` until the architect decides recheck-1.** Feature-1 to feature-3 are repaired, and the ten witnesses and the fifth row hold in Chromium, Firefox and WebKit. But the tooltip now takes a description of the page's for its own, and overwrites it, when the page names the tooltip's text and an element that comes into the document later. At `87e4dad69` and at `9f932ee32` the page's description stays.

**CI is pending.** `verify` run `51335339097` on `0b1c5412e` had passed `static`, `docs` and `measurements`, and its `chromium`, `firefox` and `webkit` jobs were in progress when this was written. Nothing is accepted before it passes. `rich-tooltip` and `tooltip-description` also passed locally in Firefox and WebKit.

### What was run

One engine at a time, while other sessions ran tests in the container:

- **Unmutated in Chromium:** `tests/tooltip`, `split-button.browser.test.ts` and `axe.browser.test.ts`, 491 pass and 2 are skipped. The text field's and the select's own rows are read from the implementer's record, because r1 changes nothing for them.
- **`rich-tooltip` and `tooltip-description`:** 137 pass in Chromium, and 101 pass and 36 are skipped in each of the other two.
- **Eight mutations in the three engines** ([readings](checks/same-list-mutations.txt)).
- **A new probe of 42 sequences,** on a native button and an `mx-button`, which read the same: at the head, and with the source of `87e4dad69` and of `9f932ee32`, in the three engines ([probe](probes/page-writes.browser.test.ts.txt), [readings](checks/page-writes.txt)).
- **The architect's probe and my first one** give the architect's readings of his form, line by line, in the three engines. My first probe prints 128 lines in Chromium and 110 in the other two, not the 118 and 102 of the implementer's record.

**Not covered:** Safari itself, a screen reader, and the sizes, which are the implementer's. #1025, the cloned button, is a finding of its own and wasn't taken. No baselines proposal is recorded, and the unit changes no visual row.

### The contract

| Part of #1007 r1 | Reading |
| --- | --- |
| Witnesses 1 to 6 | Hold in the three engines |
| Witnesses 7 and 8, the same elements | Hold, and fail with the source of `87e4dad69` in the three engines |
| Witness 9, an empty attribute and a second tooltip | Holds, and fails with the source of `87e4dad69` in WebKit alone, as the contract says |
| Witness 10, a write on a former anchor | Holds, and fails in the three engines when the observer stays |
| The fifth row, the same elements in one task with a move of the tooltip | Holds. It is the only row that fails when each record that `describe` takes ends the ownership, in the three engines |
| Property 1, by `RD-155` property 7 | Holds by the comparison, but not for recheck-1 |
| Properties 2 and 3 | Hold, by the row and by the source |

The thirteenth amendment has its status sentence.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `useTooltipBehavior.ts` as at `87e4dad69` | 3 | 3 | 4 |
| The observer stays on a former anchor | 1 | 1 | 1 |
| A record that `describe` takes always ends the ownership | 1 | 1 | 1 |
| A record that the callback gets always ends it | 2 | 2 | 3 |
| The callback doesn't compare | 4 | 4 | 4 |
| The comparison without the lengths | 4 | 4 | 4 |
| The comparison without the elements | 1 | 1 | 1 |
| `describe` takes no records before it writes | 1 | 1 | 1 |

These eight were repeated in the three engines. The numbers are failed rows, and in Chromium they are the implementer's. The rows that differ in WebKit are witness 9's. Four are read from the implementer's Chromium record: only the first anchor is observed, a new anchor inherits the ownership, an anchor that leaves isn't cleared, and `describe` doesn't take the record of its own write. I ran these four in the three engines at `87e4dad69`.

### Property 12 and the two pages

**They say what the code does in each engine.**

- **An empty `aria-describedby` over the tooltip's text:** in WebKit it changes nothing. A new text replaces the old one, and an anchor that leaves has no description. In Chromium and Firefox it takes the text off, and the text stays off.
- **An empty list,** and an empty attribute that the anchor has before the tooltip: no text in the three engines, also after a new text.
- **The new limit, a write in one task with a removal:** the same elements in every engine, and the empty attribute in WebKit, give what the limit says. An anchor that is inserted later outside has the tooltip's text, and one whose text was replaced has no description.
- **The limit is no wider than its text.** A tooltip that leaves the document with its anchor and its text, is written on there in a later task, and comes back, keeps its list.

The pages' sentence that an anchor with a description of the page's _"keeps it, and the tooltip adds nothing"_ isn't right in the case of recheck-1.

### Finding recheck-1: the tooltip overwrites a description of the page's that names its text and an element that comes later

**Tier A, for the architect. The repair of r1 brings it.**

- **Current behavior:** the page writes `aria-describedby="help note"` on a button that has the tooltip's text. `help` is the text's element, and `note` isn't in the document yet. At that moment the list has the text alone, so the tooltip takes the write for one that changes nothing, and at once writes its own list over the page's. When the note is inserted, in a later task or already in a microtask after the write, it isn't in the button's description. When the button leaves the tooltip, it has no description. A list of the same two elements in `ariaDescribedByElements` does the same. So does a note that is in the document at the write and is taken out in the same task.
- **At `87e4dad69` and `9f932ee32`:** the button has the text and the note as soon as the note is inserted, and keeps both when it leaves. One sequence is lost at `9f932ee32` too, by #1007's defect: a tooltip that moves before the note comes.
- **Not affected:** a note that is in the document at the end of the task that writes the attribute, and a write that names the note without the text. By the source, an attribute that the button has before the tooltip describes it, as in the page's markup, isn't affected either.
- **Contract:** `RD-155` property 7 says both that _"a description of the page's, before or after, is kept"_, and that the tooltip compares the elements when it learns of the write. The code does the second, and here the first doesn't hold. The amendment itself rejects another form because it would remove _"a list whose element the page hasn't inserted yet"_. No limit in property 12 names the case.
- **Why it is a problem:** `tooltip.mdx` tells a page that wants both descriptions to name the tooltip's text too, and its example is `aria-describedby="save-help save-note"`. A page that sets this and renders the note a moment later, such as an error or a text that it loads, loses the note for a person who uses a screen reader. The page's own attribute is replaced by an empty one, and nothing reports it.
- **Evidence:** the sequences that begin with _"ids of the text and of a note"_ and _"elements: the text and a note"_ in the [readings](checks/page-writes.txt), in the three engines and at the three states.
- **Required property:** for the architect. Either a description of the page's that names more than the tooltip's text is kept when its other elements come later, with a row that holds it, or property 12 and the two pages name the case as a limit.

### Finding recheck-2: a list in another order ends the ownership, and property 7 says that it doesn't

**Tier C, for the architect. The text of the decision and the code differ, and the code's behavior serves the page.**

- **Current behavior:** the page writes the tooltip's two texts in the other order. The list becomes the page's: its order stays, and a button that leaves the tooltip keeps both texts. In Firefox and WebKit, a list that names the one text twice does the same. Chromium drops the second mention, so the list stays the tooltip's there.
- **Contract:** property 7 says that a write ends the ownership when it _"changes which elements it has"_, and that one which _"leaves the same elements in it"_ doesn't. Neither write changes which elements the list has.
- **Why it is only tier C:** a page that sets an order wants it, and the tooltip would otherwise write its own order over it. The tooltip pages say nothing of an order.
- **Evidence:** _"two texts in the other order"_ and _"the text twice"_ in the [readings](checks/page-writes.txt).
- **Required property:** property 7 says whether the order counts, and the code does that.

### Writes in one task with a move, a removal or a new text

Apart from recheck-1 and property 12's limit, no such write is missed or counts wrongly in the three engines:

- **The same elements,** in one task with a second text, a move into the second tooltip, a move there and back, a removal and an insertion there, a move of the text with the anchor, and a removal and return of the tooltip: the list stays the tooltip's.
- **The page's own element,** in one task with a move out or a removal: the button keeps it, also when it is inserted later.
- **An empty list,** in one task with a removal or a move into the second tooltip: it stays empty.
- **Null,** in one task with a new text or a move out: the button has the new text, or none.
- **A new text that the page also names itself,** in one task: the list is the page's, because its elements changed.

## Recheck at `4fc86674f`

**Files were read at:** `4fc86674f`, the head of PR #1013, in slot h. **Change reviewed:** `69d4c7803` and `4fc86674f`, against `32b80cae3`, for the repair of recheck-1 and recheck-2 alone.

**Governing records:** #1007 r2, and [`repo:RD-155`](../../decisions/RD-155.md) properties 7 and 12 with the fifteenth amendment, at `32b80cae3`. The implementer's [report](../../tooltip-own-list-1/tooltip-own-list-report.md#the-repair-of-r2).

**Verdict: accepted at `4fc86674f`, with no finding.** Recheck-1 and recheck-2 are repaired, and the thirteen witnesses hold in Chromium, Firefox and WebKit. `verify` run `51344893307` passed on this head, and `rich-tooltip` and `tooltip-description` pass in its `chromium`, `firefox` and `webkit` jobs.

### What was run

One engine at a time, while other sessions used the container:

- **Unmutated in Chromium:** `tests/tooltip` with its spec rows, `split-button.browser.test.ts` and `axe.browser.test.ts`: 558 pass and 2 are skipped.
- **`rich-tooltip` and `tooltip-description`:** 140 pass in Chromium, and 104 pass and 36 are skipped in each of the other two.
- **Eleven mutations in the three engines** ([readings](checks/named-ids-mutations.txt)).
- **The architect's two probes and my probe of 42 sequences,** in the three engines. Each line is the one that the architect recorded for his form. In mine, nine sequences changed from `0b1c5412e`, and all nine write a value.
- **A new probe of 13 sequences that write a value,** in one task with a move, a new text or another write. It reads a native button and an `mx-button`, in both tooltips. The three engines read the same ([probe](probes/value-writes.browser.test.ts.txt), [readings](checks/value-writes.txt)).

**Not covered:** Safari itself, a screen reader, and the sizes, which are the implementer's. The text field's and the select's rows are read from the implementer's record and CI. No baselines proposal is recorded, and the unit changes no visual row.

### The contract

| Part of #1007 r2 | Reading |
| --- | --- |
| Witnesses 1 to 10, and the fifth row of r1 | Hold in the three engines |
| Witnesses 11 and 12, a value in the attribute | Hold, and fail without the check of the value in the three engines |
| Witness 13, the order | Holds, and fails when the elements are compared without their order, in the three engines |
| Property 1, by `RD-155` property 7 | Holds |
| Property 4, the text of `tooltip.mdx` | Holds. It is in the list on accessibility, after the example that names both descriptions |

The fifteenth amendment has its status sentence.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| No check of the value, as at `0b1c5412e` | 2 | 2 | 2 |
| The elements compared without their order | 1 | 1 | 1 |
| The check of the value without the comparison | 4 | 4 | 4 |
| The attribute's presence in place of its value | 3 | 3 | 4 |
| A record that `describe` takes always ends the ownership | 1 | 1 | 1 |
| A record that the callback gets always ends it | 2 | 2 | 3 |
| The callback doesn't check the write | 7 | 7 | 7 |
| The comparison without the lengths | 2 | 2 | 2 |
| The comparison without the elements | 2 | 2 | 2 |
| `describe` takes no records before it writes | 1 | 1 | 1 |
| The observer stays on a former anchor | 1 | 1 | 1 |

The numbers are failed rows, and all eleven were repeated in the three engines. The first two are also the implementer's, with his numbers in Chromium. The row that differs in WebKit is witness 9's. The comparison without the lengths failed four rows at `0b1c5412e`. Two of them write a value, which the new check now holds. The four mutations that r1's section reads from the implementer's record weren't repeated, because the new condition isn't in their code.

**The new condition breaks none of witnesses 1 to 10.** The tooltip's own write leaves the attribute empty, so the condition is true only after a write of the page's. The rows for the same elements and for WebKit's empty attribute fail when the condition reads the attribute's presence, and pass as it is.

### The attribute that stays on a button that leaves

**It is what the contract asks for.** Witness 12 requires `help` on the button outside. Property 7 makes an `aria-describedby` with a value the page's, also when it finds the tooltip's text alone, and says that the tooltip doesn't set or clear a description of the page's. The decision's reasons say it in words: the page's ids _"stay on an anchor that leaves"_.

What follows from it, in the three engines:

- **Outside the tooltip,** the button still has the tooltip's text as its description, while an element with that id is in the document.
- **In a second tooltip,** it keeps the first one's text, and the second adds nothing. When the page removes the attribute there, the button has the second tooltip's text, and has no description after it leaves.
- **A button on which the page wrote nothing** loses the list when it leaves, as before.

The first paragraph of #1007 r2 says that a button has the text of the tooltip that it is in, _"and none outside a tooltip"_. That doesn't hold for such a button. The paragraph is the issue's description and not a required property, so this is for the architect who closes #1007, and not a finding.

### The sentences in `tooltip.mdx`

**They say what the code does in the three engines.** An element that is named by its id describes the anchor once it is there. A list with the tooltip's text that is set earlier leaves the later element out, also after the element comes. A list that is set once each element is in the document has both. `rich-tooltip.mdx` doesn't have the sentences, and the contract doesn't ask for them there.
