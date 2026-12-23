# PR #991, a tooltip's text describes its anchor again after the page removes its own description: feature proof

**Files were read at:** `902b4f708`, the head of `material-x/tooltip-return-1` and of PR #991, in slot h. **Change reviewed:** against the merge base `c0c661a77`.

**Governing records:** #981 r1, #982 r1, and [`repo:RD-155`](../../decisions/RD-155.md) properties 7, 12 and 14 with its tenth amendment. The implementer's [report](../../tooltip-return-1/tooltip-return-report.md).

**Lens:** feature proof.

**Verdict: #991 is not accepted at `902b4f708`.** One of its new rows fails in Firefox, so `verify` fails (feature-1). **The row is wrong, and the component is right:** what the two issues ask of the tooltip and the text fields holds in Chromium, Firefox and WebKit. Two more findings don't block: a defect in property 7 that `main` also has (feature-2, tier A), and an anchor change that no row holds (feature-3, tier C).

## Scope

- **Read:** the whole diff, `useChildren`, the description code of `TextFieldCore`, and the tenth amendment.
- **CI:** `verify` run `51302212041` on `902b4f708` is a full run and fails.
  - `firefox`: 12056 rows pass and 1 fails, feature-1's. The other affected files pass.
  - `webkit`: 11842 rows pass and none fails.
  - `chromium`, with the visual rows: 15180 pass and none fails.
- **Ran, one engine at a time:**
  - the tooltip, text field and select rows, `split-button.browser.test.ts` and `axe.browser.test.ts`, unmutated in Chromium: 979 pass and 7 are skipped;
  - `rich-tooltip.browser.test.ts` and `tooltip-description.browser.test.ts`, unmutated in Firefox, to reproduce the failure;
  - seven mutations in the three engines ([readings](checks/mutations.txt));
  - the architect's [probe](../../tooltip-return-1/probes/description-return.browser.test.ts.txt) at the head. Its 52 lines are the ones that he recorded for his form, in each engine;
  - 24 rows of my own in the three engines, and 8 more in Chromium that read its accessibility tree ([probe](probes/return-sequences.browser.test.ts.txt)). They all pass at the head;
  - a probe of text elements that leave the document, at the head and with `useTooltipBehavior.ts` as at `c0c661a77` ([probe](probes/text-replaced.browser.test.ts.txt), [readings](checks/text-replaced.txt)).
- **Baselines:** no proposal is recorded, the pull request has no `record-baselines` label, and CI's visual rows pass. No inspection is owed.
- **Not covered:** Safari itself, a screen reader, and the accessibility trees of Firefox and WebKit. The sizes are the implementer's, and I didn't measure them again.
- **Other sessions ran tests in the container at the same time.**

## The properties

| Property | Reading |
| --- | --- |
| `RD-155` 7: the text returns after a removal | Holds for a native button, a link, `mx-button` and the split button, in both tooltips, by the attribute and by the property, before the next task. For `mx-icon-button` it was read in Chromium alone |
| `RD-155` 7: the text returns when the tooltip's own list is removed | Holds |
| `RD-155` 7: an empty description is the page's | Holds. Its row for the markup fails in Firefox (feature-1) |
| `RD-155` 7: the list is set again when the slots change | Doesn't hold when a text element leaves the document (feature-2), nor at `c0c661a77` |
| `RD-155` 12: WebKit's limit | Holds as written. An empty list takes the text off in the three engines |
| `RD-155` 14: the tooltip observes its anchor, and stops when it isn't the anchor any more | Holds, by the source and by a row of my probe that counts the observer's callbacks |
| #981's documentation | The two pages say what it asks, and agree with the readings |
| #982: a moved text field keeps the page's description | Holds, with a row for each of the two text fields |
| #982: no `append` | Holds, by the source, and the rows pass |

`RD-155`'s tenth amendment has its status sentence.

## The mutations

All seven were repeated in the three engines, and none is read from the implementer's record. The numbers are failed rows of the package, then of my probe. The row of feature-1 fails in Firefox without a mutation too, so it is counted only for the mutation that it is meant to catch.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `useTooltipBehavior.ts` as at `186742d09` | 4, 22 | 4, 14 | 4, 14 |
| The observer observes nothing | 4, 22 | 4, 14 | 4, 14 |
| An empty description counts as none | 3, 14 | 3, 6 | 3, 6 |
| The observer stays on a former anchor | 0, 2 | 0, 2 | 0, 2 |
| The observer stays, and writes on the element that it observed | 2, 6 | 2, 6 | 2, 6 |
| Only the first anchor is observed | 0, 4 | 0, 4 | 0, 4 |
| `TextFieldCore` doesn't describe the field on connection | 4, 0 | 4, 0 | 4, 0 |

The probe has 8 rows that only Chromium runs, which is why its first numbers are higher there. In Firefox, feature-1's row can't show that it catches the third mutation, because it fails either way.

## What the coordinator asked

**The observer that leaves a former anchor isn't a finding.** The implementer is right that no row fails when the observer only stays.

- The source does what property 14 says, and my probe confirms it: no callback runs for a former anchor, in the three engines.
- #981 asks for one row here, that a button moved out has no `aria-describedby` after it gets and loses the page's. That row exists, and it fails when the tooltip writes on the element that it observed.
- A page can't tell the difference otherwise. With the observer left in place, my row that records every change of attributes and children in the document reads the same as without the mutation. The callback reads the current anchor, which has its description already. A row would have to replace `MutationObserver`, as my probe does.

**The text of `accessibility.md`** (`186742d09..4e002cc26`) is right, with no finding. An empty description stands, the text returns after a removal, and the limit in WebKit reads as the engines do. The branch's file is `main`'s, so the text still needs its pull request. I found none open.

## Findings

### Finding feature-1: a new row fails in Firefox, because it expects an empty list where Firefox gives null

**Tier B. It blocks: `verify` fails on the head.**

- **Current behavior:** _"should add nothing to an anchor with an empty aria-describedby in its markup"_ in `rich-tooltip.browser.test.ts` fails in Firefox with _"expected null to deeply equal []"_. It passes in Chromium and WebKit.
- **Contract:** #981 r1 asks that the button _"has no element in its list afterwards"_. Both `null` and an empty list meet that. The row asks for more.
- **The component is right.** In Firefox, a `<button aria-describedby="">` with no tooltip around it has `ariaDescribedByElements` of `null` too, and an empty list in Chromium and WebKit. The tooltip leaves the attribute as the page wrote it, and adds nothing.
- **Why it is a problem:** the pull request can't merge, and the row shows nothing about the tooltip in Firefox.
- **Evidence:** CI's `firefox` job, the same failure in my local run, and the values that each engine gives ([readings](checks/mutations.txt), [probe](probes/empty-attribute.browser.test.ts.txt)). The architect's probe reads `null` as an empty list, so his readings don't show the difference.
- **Required property:** the row passes in the three engines when the anchor has no element in its list, and fails in each when an empty description counts as none.

### Finding feature-2: an anchor loses the tooltip's text when the page replaces the text's element

**Tier A, for the architect. `main` has it too, so #991 doesn't cause it, and neither issue names it.**

- **Current behavior:** the page replaces the element in the `supporting-text` slot, or removes it and later adds another. The anchor then has an empty `aria-describedby` and no description, although the tooltip shows the new text. A new connection of the tooltip doesn't repair it.
  - **With two text elements,** after one is removed, a later one isn't added to the list. In the rich tooltip, a subhead that is removed and replaced isn't read.
  - **When the text is removed and the anchor moves out in one task,** the anchor keeps an empty `aria-describedby` outside the tooltip.
  - **Not affected:** a change of the text inside the same element, the same element removed and added again, and a text field, which takes the text as a value.
- **Contract:** `RD-155` property 7 has the tooltip set the list again when those slots change, while the list is still the one that it set, and clear it when the anchor leaves. `tooltip.mdx` says that the tooltip _"sets it again when the text changes"_.
- **The cause, from the source and the readings:** `isWritten` compares the anchor's `ariaDescribedByElements` with the list that the tooltip wrote. The engines leave an element that is out of the document out of that list. So the tooltip takes its own list for the page's.
- **Why it is a problem:** a page or a framework that renders a new element for a new text silences the tooltip for a screen reader, with no error.
- **What #991 changes:** after such a replacement, a page that gives and then removes its own description now gets the new text on the anchor. At `c0c661a77` it gets none.
- **Evidence:** the [readings](checks/text-replaced.txt), for a native button, `mx-button` and the split button in both tooltips. The anchor's list is the same in the three engines, and Chromium's tree has no description.
- **Required property:** after any change of the elements in the text slots, an anchor without a description of the page's is described by the elements that are there. An anchor that leaves keeps nothing of the tooltip's.

I found no open issue about it, by the titles that name a tooltip, a description or ARIA.

### Finding feature-3: no row shows that the text returns on an anchor that replaced another

**Tier C.** The behavior is right at the head.

- **Current behavior:** each row of #981 removes the description from the tooltip's first anchor. When only that first anchor is observed, no row of the package fails, in any engine.
- **Why it is a problem:** a change that stopped following a new anchor would bring #981's defect back for it, and every row would pass. Unlike the observer that stays, a user meets this one.
- **Contract:** property 7 holds for the tooltip's anchor, whichever element that is. #981 r1 names no row for a second one, so the implementer delivered what it asks.
- **Evidence:** the mutation _"Only the first anchor is observed"_, which my probe's row _"a new anchor that replaces the first is followed"_ catches in the three engines.
- **Required property:** a row fails when an anchor that replaced another doesn't have the tooltip's text again after the page removes its own description.

## Observation

The JSDoc of `useTooltipBehavior` says _"An anchor that loses the attribute, by whoever's list it was"_, which isn't correct English. The meaning is right.

## Recheck at `f27bbafbc`

**Files were read at:** `f27bbafbc`, the head of PR #991, in slot h. It repairs feature-1 after a merge of `origin/main` at `be900149d`.

**Verdict: feature-1 is repaired, and nothing in this review blocks #991 at `f27bbafbc`.** Its acceptance waits for `verify` run `51312028583` on that commit, which hadn't finished when this was written.

- **The row:** it reads `ariaDescribedByElements ?? []`, with a comment that gives the reason. That is what #981 r1 asks, no element in the list, and the tooltip isn't changed for it.
- **Run again by me,** `rich-tooltip.browser.test.ts`, one engine at a time. The mutation is the one in which an empty description counts as none. The implementer's numbers are the same.

  | Engine   | Unmutated            | With the mutation |
  | -------- | -------------------- | ----------------- |
  | Chromium | 75 passed            | 3 failed          |
  | Firefox  | 67 passed, 8 skipped | 3 failed          |
  | WebKit   | 67 passed, 8 skipped | 3 failed          |

  The row is one of the three in each engine, and it fails because the list has one element.

- **The merge changes nothing of the unit.** The branch's diff against `main` is the one that I reviewed, plus this review's files, the row and the implementer's section. `main` brought `CONTRIBUTING.md`, `attribute-vs-state-styling.md` and records, and no source, test or configuration. So the other readings of this review stand, and I didn't repeat them.
- **Not decided here:** `main`'s new rule that a `MutationObserver` outside a shadow tree states its reason where it is ([`repo:RD-207`](../../decisions/RD-207.md) property 5). The comment at the anchor's observer says why the tooltip's own write doesn't run it again, and not why it observes the anchor. The coordinator has put the question to an architect.
- **Still open, and not blocking:** feature-2 and feature-3, for the architect.
