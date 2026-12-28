# Components find what a page's own element passes on to them

**Written 2026-12-26 by the architect,** for [#1142](https://github.com/ausginer/material-x/issues/1142), on `material-x/forwarded-parts-2`, from `origin/main` at `46b437bc2`. The finding has the properties, the witnesses and the owner's answer. The decisions are amended on this branch: [`repo:RD-126`](../decisions/RD-126.md) properties 2, 9 and 12, [`repo:RD-155`](../decisions/RD-155.md) properties 1, 7, 12 and 14, [`repo:RD-116`](../decisions/RD-116.md) property 1, and [`repo:RD-146`](../decisions/RD-146.md) property 7.

## What a user of the package sees

A team that puts `mx-select` or `mx-tabs` into an element of its own, and passes the options or the tabs through, gets a select that shows and chooses its option, and tabs that show their panels. Today both look broken, with no error. A button in a wrapped tooltip is described to a screen reader, and works with a held touch and a click. A page without such wrappers sees no change.

One thing stays with the wrapper's author: a tooltip's text that is in the wrapper's own shadow tree describes nothing outside it, and the documentation says what to do.

## When it starts

**Now.** #1138, #1126 and #1141 are on `main`, read at `8c5457c5d`. None of them changes a source file of the table below, except `useTooltipBehavior.ts` and the tooltips' pages, by #1126. #1146 changes only the spelling in some of the files, to American English, which `lint` now checks. The design stands.

**The first step merges `main` into this branch.** At `8c5457c5d` it conflicts in `RD-155.md` alone, in two places, and both sides stay:

- **Property 14** takes both amendments: _"It observes `aria-describedby` and `data-mx-described` on its anchor, and stops when the element is its anchor no more (amended a tenth time 2026-12-23, and a seventeenth time 2026-12-25 for the second attribute). It also reads in which tree the anchor and each element of the text are, and which trees are around the anchor's, and nothing else of those trees (amended a nineteenth time 2026-12-26)."_ The brackets are in italics in the file.
- **The paragraphs _What the … amendment replaced_** go in order: the seventeenth, the eighteenth, the nineteenth.

**What the merged units give this one:**

- **#1138:** the read at the connection, on which the rows for elements that are built early rest.
- **#1126:** the anchor has `data-mx-described` exactly while the tooltip's list is on it, and `describe` sets both from `written`. So `written` has to be the list without the elements that can't describe the anchor. When that leaves none, the tooltip writes neither attribute, and takes both off an anchor that has its own or that is a copy of a described one. A forwarded slot that an early tooltip took for its anchor loses both in the same way.

## Readings

[Readings](checks/platform.txt) and [probe](probes/platform.browser.test.ts.txt), in Chromium, Firefox and WebKit. The engines agree unless a line says otherwise.

- **A child's announcement reaches the parent through forwarded slots.** The event that a child fires when it connects passes the component's slot, through one and two wrappers, open and closed. The repair needs no new event and no new listener.
- **`assignedSlot` can't tell where a child ends up.** It is the wrapper's slot, and `null` when the wrapper's shadow root is closed. The event's path has every slot in both cases.
- **The insertion of a component that was built earlier fires a `slotchange` when the wrapper has content, and none when it has none.** The [ruling](https://github.com/ausginer/material-x/blob/2048ec44018cd7b27e380936aab53da09f784d96/.plan/forwarded-slots-1/forwarded-slots-ruling.md) on #1108 read the empty case. So only a read whose answer changes for an empty forwarded slot has to run at the connection.
- **A list with only an element of the wrapper's tree leaves the button an empty `aria-describedby`.** A mixed list keeps the page's element alone.
- **`::slotted()` matches an element that the page passes on,** and doesn't match the fallback content of a forwarded slot.
- **A tab in the wrapper names the page's panel in Chromium's tree.** WebKit drops the tab from the panel's list. Firefox keeps it in the list, and its tree wasn't read.
- **A `slotchange` of a slot deep inside an assigned element reaches the component's slot.**
- **The flattened read costs the same as the plain one:** 0.02 to 0.05 ms for 1000 children.
- **Two faults that #1142 didn't have, read with the package:** a snackbar loses focus when it closes with focus in a forwarded action, and the search view doesn't find items that the wrapper passes into its own `mx-list`. Both have the same cause, and the finding has them now.

## The work

The platform's `assignedElements({ flatten: true })` and `assignedNodes({ flatten: true })` are the read. No slot of the package has fallback content of its own, so they return nothing else. They need no helper.

| Where | What changes |
| --- | --- |
| `core/utils/useChildren.ts` | The read, and the join of a child that announces itself. Its documentation says what reaches the slot |
| core, `utils/slottedItems.ts` | The read, and the slots among the descendants of nested items, which it also follows. Its documentation and its row in the README |
| `list/hooks/useSortable.ts` | The list's own read of its items, and the handle, which it takes from the item's slots in place of `:scope >` |
| `list/ListItemCore.ts` | The slots that the handle's read needs, and `data-large` |
| `menu/utils.ts`, `select/option.ts` | The label's text, and what the option observes |
| `badge/badge.ts` | The text that reaches its slot in place of its host's, and what it observes |
| `tooltip/hooks/useTooltipBehavior.ts` | The anchor, the text and the actions, the elements that can describe the anchor, and whether the pointer or focus is still in the anchor |
| `snackbar/snackbar.ts` | Whether focus is in the snackbar |
| `tooltip.mdx`, `rich-tooltip.mdx`, `tabs.mdx` | The texts that the finding names |
| `.agents/docs/accessibility.md` | The same two limits, under _Missing requirements_ of the tooltips and of the tabs, with `[Docs]`, as the other limits of the two are there |

`useConnectedMembers`, the toolbars, the tabs, the chip set, the navigation and `useSelection` take their children from `useChildren`, and by the source need no change.

## Traps

- **An insertion in order keeps its constant number of reads.** `useChildren` joins an announced child alone when it follows the last one. A forwarded child fails today's test, `child.assignedSlot !== slot`. A read of the whole slot for each one instead would make a wrapped list of 1000 items read 1000 times.
- **Document order isn't the slots' order.** With two forwarded slots, a child that comes later in the page can be shown first. Two children with the same parent and the same `slot` attribute have one order in both. The read after the task corrects any other.
- **An event also passes a slot whose fallback content isn't shown,** so the path alone doesn't say that a child reaches the slot.
- **Until it is in a shadow tree, a forwarded slot is an ordinary element.** A tooltip that is built early takes it for its anchor and writes on it. The read at the connection has to take that off again. The tooltip also has to read its text at the connection, before it describes: today it reads the text only at a `slotchange`, and an empty text slot fires none.
- **The tooltip compares its list with the browser's.** The list that it remembers has to be the one without the elements that can't describe the anchor. Otherwise each comparison takes the list for the page's.
- **`host.contains()` is false for everything that is passed on.** In the tooltip, a mouse that moves between two elements inside a forwarded button would count as having left it. That starts the 250 ms again, and shows the tooltip after a press. In the snackbar, the root's `activeElement` is also `null` while an element of the page has focus.
- **The badge follows text in the page's tree.** Its observer is now on the nodes that reach its slot, as the option's is, and is set again at each `slotchange`. The exception of [`repo:RD-207`](../decisions/RD-207.md) property 5 for the text of a component's own slot covers it.

## Rows

The finding has the witnesses. Rows of one kind for many elements go in one file beside #1138's `forwarded-slots.browser.test.ts`, and the tooltip's in `tests/tooltip/`. Each row for a wrapper runs the same steps on the element with direct children.

Mutations owed: the plain read in each place of the table; the join by a full read for each child; the list with the wrapper's text left in; `host.contains()` in the tooltip and in the snackbar; and the tooltip's read of its text at the connection.

No visual row forwards an element, so no baseline is expected to change. **A feature proof is asked for.**

## Cost

- **Size:** not measured. The unit adds a few options, one comparison of trees and one walk through nested slots, and no new module. The report gives `just size` for the elements of the table and `complete`, before and after.
- **Time:** the flattened read costs what the plain one does.
- **A user of `@ydinjs/core`:** `trackSlottedItems` also returns items that a forwarded slot passes on. Its signature doesn't change.

## One unit, and #1139 beside it

- **#1142 isn't split.** Its parts share one read, one set of amendments and one proof.- **#1139 stays a unit of its own.** It changes `useSliderARIA.ts` and asks whether a slot has content, which is #1138's question and not this unit's. The two share no file and can run at the same time. Taken in here, the slider's name would wait for the larger review.

## The repairs after the feature proof

**Written 2026-12-27,** on the [feature proof](../reviews/forwarded-parts-2/feature-proof-claude.md) at `e13d683e0`. The four findings are accepted, and one implementer repairs them in this unit. Where this section and an earlier one differ, this one applies. The new readings are in [`closed-wrapper.txt`](checks/closed-wrapper.txt), from two probes: [the platform](probes/closed-wrapper.mjs.txt) and [a slot that is hidden later](probes/slot-hidden-later.browser.test.ts.txt).

- **`reviewer-1`, the `<svg>` handle:** the code is wrong and the plan right. A handle is any element with `data-handle`, as [`repo:RD-146`](../decisions/RD-146.md) property 7 has it.
- **`reviewer-2`, forwarded plain text:** the contract was wrong. [`repo:RD-155`](../decisions/RD-155.md) property 7 now names the slot of such a text, and property 12 has the limits.
  - **The slot that the text itself is assigned to, and no slot further in.** It is the outermost of the slots on the way, so it can describe the anchor whenever one of them can (reading D).
  - **Elements stay in the list as they are.** A list of forwarded slots alone would be one rule for all. But WebKit's source, read on 2026-12-27 in `AccessibilityNodeObject.cpp`, takes only one level of slots for a name, and leaves out assigned elements that it takes for hidden, which can be those of a closed popover. An element in the list doesn't meet either. No engine but Chromium shows its description to a probe.
  - **No observer.** The browser reads the slot's text when it needs it, so a text that changes in place needs none.
  - **An abbreviation as plain text no longer opens the tooltip on a hover, and that stays.** The pages say that the anchor is an element, and the same text without a wrapper never opened one.
- **`reviewer-3`, a hidden slot of a closed wrapper:** the code is wrong, and it is repaired and not made a limit, because Tab would skip a whole component.
  - **From the component's own slot down, each slot is found,** also through closed roots (reading A). From the item up, `assignedSlot` is `null` there. The controller has the host, and the wrapper's slot is in the host's light tree, so no public signature has to change.
  - **A second case, which the review doesn't have:** when the wrapper hides the slot after the page is drawn, Tab skips the toolbar with an open root too. So the parent follows `hidden` on the forwarded slots, by an exception in [`repo:RD-207`](../decisions/RD-207.md) property 5. A component without a wrapper has nothing to observe there, and shouldn't pay for it at run time.
- **`reviewer-4`:** the row that the finding's property 1 now names.
- **The snackbar with a slot inside an element of the wrapper,** which the review leaves to the architect, is repaired here. It is the fault that property 6 is about, the unit already changes that check, and two wrapped buttons in one `<div slot="action">` are correct use. A `focusout` in the snackbar names the element that the next `focusin` has as `relatedTarget` when focus came from inside, in the three engines and with a closed root (reading B). That needs no tree and no list of elements.

| Where | What changes |
| --- | --- |
| `list/hooks/useSortable.ts` | The kind of element that a handle can be |
| `tooltip/hooks/useTooltipBehavior.ts` | The text's list, and its documentation |
| `core/controllers/useRovingTabindex.ts` | The way between an item and the host, and its documentation |
| `core/utils/useChildren.ts` or the parents with a tab stop, and core's `slottedItems.ts` | What follows `hidden` on the forwarded slots. Only the tab stops need it |
| `snackbar/snackbar.ts` | How it knows that focus came from inside |
| `tooltip.mdx`, `rich-tooltip.mdx` | The sentence of the finding's property 8 on a text in an element |
| [The report](forwarded-parts-report.md) | The limit of a text in no element in its text for `accessibility.md`, its paragraph on closed roots, the count of the badge's mutation, which is 2 and not 3, and the sizes |

**Mutations owed:** the list without the slot of a plain text; the list with the elements beside a plain text for a forwarded anchor; `assignedSlot` in the walk of the tab stop; no observation of a slot's `hidden`; the snackbar's check by its slots' elements; a handle that has to be an `HTMLElement`; and `assignedSlot` in place of the event's path in `useChildren`, for a child that is defined later.

**A recheck by the same reviewer is asked for,** of the four findings, the snackbar and the slot that is hidden later.

## The rulings on the recheck

**Written 2026-12-28,** on the [recheck](../reviews/forwarded-parts-2/recheck-claude.md) at `cf56121b2`. One implementer repairs all three findings in this unit. Where this section and an earlier one differ, this one applies. The readings are in [`undrawn.txt`](checks/undrawn.txt), from the recheck's own probe and three more: [a component that isn't drawn](probes/undrawn.browser.test.ts.txt), [the same without a wrapper](probes/undrawn-direct.browser.test.ts.txt) and [a removed chip](probes/removed-chip.browser.test.ts.txt).

- **`recheck-1`, a slot that is shown while the component isn't drawn:** repaired, by [`repo:RD-111`](../decisions/RD-111.md) property 3. When no item can take focus, the tab stop goes to one that only a computed `display` hides.
  - **Why this rule.** The controller can't tell WebKit's old `display` from a right one. It doesn't have to: a tab stop on an item that really isn't drawn does nothing. So the rule names no engine and needs no observer.
  - **The order counts.** The current item comes first there too. Otherwise Tab reaches the first tab of a wrapped `mx-tabs` and not the selected one.
  - **It covers the part that is on `main`,** a child or an `mx-list` without a wrapper, because the controller is the same. So there is no issue for it.
  - **In a trial,** WebKit skipped the component in 27 of the recheck's 64 cases before, and in none after.
- **What remains in WebKit is a limit,** [`repo:RD-126`](../decisions/RD-126.md) property 12, and not a finding to come. Each case so far has one source: the computed `display` in a part of the page that isn't drawn. The promise there is now smaller: Tab reaches the component at one of its items, and which one isn't promised. One case still ends without Tab: an item that a style alone hides, before items that were all hidden and are shown while the component isn't drawn. It needs three conditions at once, and is the same without a wrapper. Its repair would be an observer in every component with a tab stop.
- **`recheck-2`, the focus after a chip's removal:** repaired, by [`repo:RD-154`](../decisions/RD-154.md) property 10. The repair is small and covers a chip that a style hides, which loses focus on `main` too.
  - **`checkVisibility()` can't answer here.** It is true for a drawn input chip and false for the three other kinds, whose host is `display: contents`, and a set can mix them. In the trial, the set gave focus to the chips in turn and stopped at the first that had it, which asks the browser and needs no check of its own.
- **`recheck-3`:** the row that the finding's property 4 now names. The code is right.

| Where | What changes |
| --- | --- |
| `core/controllers/useRovingTabindex.ts` | The choice of the tab stop when no item can take focus, and its documentation, which says _"or none when no item can"_ |
| `chip/hooks/useRemovedFocus.ts` | Which chip takes focus |
| [The report](forwarded-parts-report.md) and the pull request's description | The repairs, the sizes, and the mutations of this section |

**Mutations owed:** no tab stop when no item can take focus; the first item there in place of the current one; a choice there that ignores `hidden` on the elements between the item and the host; the chip set's check by the chip's own `hidden` alone, and by `checkVisibility()`; and `getDescribing` without its check of the shadow tree.

**Engines.** The old `display` is in WebKit alone, so the finding's rows for it fail before the repair in WebKit only. Run them there before the handoff. Core's rows for the same rule fail in every engine.

**A recheck by the same reviewer is asked for,** of the three findings alone. A case of `RD-126` property 12 isn't a finding.

## The rulings on the second recheck

**Written 2026-12-28,** on the [second recheck](../reviews/forwarded-parts-2/recheck-2-claude.md) at `1f62f7ebd`, by an architect who didn't write the sections above. One implementer repairs all three findings in this unit. Where this section and an earlier one differ, this one applies. The [readings](checks/focus-lost.txt) and their [probe](probes/focus-lost.browser.test.ts.txt) are in Chromium, Firefox and WebKit, which agree.

- **`recheck-4` and `recheck-5`, a chip set that takes focus back from where the page put it:** both repaired, by [`repo:RD-154`](../decisions/RD-154.md) property 10. _(Changed 2026-12-28, on the implementer's question. The first form of this ruling read `document.activeElement`, which [`repo:RD-125`](../decisions/RD-125.md) property 1 forbids.)_
  - **One rule repairs both.** The set already hears a chip's `focusout` at its host. A `relatedTarget` outside the chip says that another element took focus, and the set then leaves focus there: at once, and not in the timer, for the chip to be removed, and also for a chip that the set has just given focus to. A `focusout` without a `relatedTarget` keeps its timer, because the removal itself fires one in Chromium.
  - **It reads only what the set may read.** The event reaches the host, and its `relatedTarget` is only compared. The set reads neither the document nor the element.
  - **The browsers fire that `focusout` for a chip whose own `focus` listener moves focus on,** in the three engines, so `recheck-4` needs no other listener.
  - **One case is given up,** as property 10's limit: a page that removes the chip and focuses its own element after that, in the same task. Nothing reaches the set then. `main` does the same, and the page can focus its element first.
  - **Neither is left as a limit or an issue,** because `recheck-4` was right on `main`, and the rule is small. `recheck-5` is on `main`, and this unit repairs it, as it did with the part of `recheck-1` without a wrapper.
  - **The row `chip-set.browser.test.ts:517` stays as it is.** It can fail today when the page's timer for the removal runs before the set's timer that ends its record. With the repair, the record ends at the `focusout`. Until it merges, a failure of that row in the merge queue can be this fault, on any branch.
- **`recheck-6`, the JSDoc of `getCurrent`:** repaired. The sentence says that the function isn't called while the tab stop goes to an item that has focus and can take it.

| Where | What changes |
| --- | --- |
| `chip/hooks/useRemovedFocus.ts` | When the set gives focus to a chip, and the comments |
| core, `controllers/useRovingTabindex.ts` | The JSDoc of `getCurrent` alone |
| `chip-set.mdx`, `input-chip.mdx` | The sentence _"When focus has left the chip before the removal, the set moves nothing"_. It says that focus stays on an element that the page focuses before the removal, or in a `focus` listener of a chip, and that the page focuses its element before it removes the chip |
| `tests/chip/chip-set.browser.test.ts` | The three rows that the finding's property 1 now names |
| [The report](forwarded-parts-report.md) | The repairs and the sizes. The sentence that a page's `focus` listener makes the set try the next chip goes. The sentence on the fourth mutation says that its row fails in Firefox and WebKit, with the reason for Chromium from section 9 of the recheck's [readings](../reviews/forwarded-parts-2/checks/recheck-2-readings.txt) |
| The pull request's description | The chip set's item, and the count of the findings and the rechecks |

**Mutations owed:** the timer for every `focusout`; and the chip's own `:focus-within` alone as the end of the search.

**A recheck by the same reviewer is asked for,** of these three findings alone.

## The rulings on the third recheck

**Written 2026-12-28,** on the [third recheck](../reviews/forwarded-parts-2/recheck-3-claude.md) at `4f31a4d0a`. It accepts the unit at `f0de0918f`. Its four new findings are one finding of their own, [#1207](https://github.com/ausginer/material-x/issues/1207), and this unit doesn't change for them.

- **`recheck-8`, focus that is lost after a dialog that asks to confirm,** and **`recheck-9`, two removals pending,** are on `main`. One order of `recheck-8` came with this unit: a handler that focuses another element, focuses the chip again and removes it in the same task. No page is known that does it. [`repo:RD-154`](../decisions/RD-154.md) property 10 says what has to hold.
- **`recheck-7`, an `<iframe>`:** where the page takes focus from the chip to be removed, it is a limit of property 10. Where a `focus` listener on the next chip does so, focus stayed in the `<iframe>` on `main`, so this unit made that case worse. No page is known that does it, and #1207 repairs it.
- **`recheck-10`,** the row that is missing, is a witness of #1207.
- **The two pages go to `main` with a promise that doesn't hold after such a dialog.** `main`'s pages make it too, less clearly. The promise is what #1207 makes true, so the pages keep it.

## Outside the unit

The limits of `RD-126` property 12 and `RD-155` property 12, and what the finding lists as not read. The squeeze of a standard button group's end member is one of them, by the source alone.
