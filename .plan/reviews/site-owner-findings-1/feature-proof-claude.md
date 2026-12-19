# #861 (Closes #848, #849, #850), the site's small repairs: feature proof

**Files read at `c49d1bf58`**, the head of `repo/site-owner-findings-1` and of #861, in slot e. The unit's diff is read against `45b1ae626`. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** [#848](https://github.com/ausginer/material-x/issues/848) r0, [#849](https://github.com/ausginer/material-x/issues/849) r0 and [#850](https://github.com/ausginer/material-x/issues/850) r0, read with `node .scripts/finding.ts`, and the decisions at `45b1ae626`: [`repo:RD-191`](../../decisions/RD-191.md) property 1, and [`repo:RD-162`](../../decisions/RD-162.md) property 3, which #850 names. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s unit _Small repairs_, the implementer's [report](../../site-owner-findings-1/small-repairs-report.md) and [transcript](../../site-owner-findings-1/checks/small-repairs.txt).

**Verdict: not accepted at `c49d1bf58`.** Each required property of the three issues holds in Chromium, Firefox and WebKit. Each witness fails in the three engines with the mutation that removes its mechanism. `verify` passed on this head. Two findings hold the unit:

- `reviewer-1` is a defect that the unit adds, in a case that #850 doesn't name, so the architect rules on it first.
- `reviewer-3` is a gap in a witness that #849 asks for.

`reviewer-2` is a question for the architect. It doesn't hold the unit unless the architect makes it a property.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: on the Snackbars page, the copy message's snackbar opens in front of the demo's snackbar | A | the architect, then the implementer |
| `reviewer-2`: a copy that failed leaves no sign on the page after 4 seconds | A | the architect, as a question about #850 |
| `reviewer-3`: #849's box rows pass the old grid with a card shorter than the first two rows | B | the implementer |

## Scope

- **Read:** the whole diff of `packages/site` from `45b1ae626` to `c49d1bf58`: 14 source files and 2 row files. Also the three issues, the decisions named above, the plan's unit, the report, the transcript, and the pull request's description. `mx-snackbar`'s source and documentation, and Material's snackbar page in `m3-spec/pages/components/snackbar.md`.
- **From CI:** `verify` run [50478925110](https://github.com/ausginer/material-x/actions/runs/50478925110) on `c49d1bf58`. Every job passed, except `records` and `deploy`, which were skipped. In its `firefox` and `webkit` jobs, `components.node.test.ts` (113 rows) and `spec-page.node.test.ts` (50 rows) pass, and so does each other file of the site's rows. The earlier run [50474965939](https://github.com/ausginer/material-x/actions/runs/50474965939) on `c2fbc194d`, whose source is the same, passed every engine job. It failed only `static`, on the logo's record, which `c49d1bf58` formats.
- **The affected files** are the two row files that the unit changes, and the site's rows, because they test the pages that the unit changes.
- **Ran locally:**
  - the site's whole suite in Chromium: 17 files, 611 of 611 rows, in one run. Home's SR2 and PL-3 rows passed in this run, so the one failure in the report didn't recur.
  - the mutations below in the three engines ([transcript](checks/mutations.txt), [code](probes/mutations.js.txt)).
  - four probes in the three engines ([readings](checks/probes.txt)).
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no `record-baselines` label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a screen reader's announcement; the sizes in the report, which I didn't measure again; Safari; the code cards of Home and Get started, which #850 leaves under _Not read_.

## The properties

| Property | Reading |
| --- | --- |
| #848, `RD-191` property 1 | **Holds.** On `/components/extended-fab/`, the control and the _Variants_ row offer _Open_ and _Closed_, and every `mx-fab` has `extended`. The build refuses an entry whose markup lacks `extended`, and names the page and the entry's file (CC11's new row). Buttons still offers the absence of `size`. Mutation A fails both rows in the three engines. |
| #849 property 1 | **Holds** at 840px and 1280px in the three engines. The introduction begins 88px under the title's top, and the first group 180px (840px) or 108px (1280px) under the introduction's top, as with a card one line high. Mutation B fails both box rows in the three engines. The rows have a gap: `reviewer-3`. |
| #849 property 2 | **Holds,** from the sheet: under 840px, the rules that change on `/spec/` are the card's link colour and its space, which property 3 asks for. The block that moves the card is in `@media (width >= 840px)`. At 839px the probe reads the title, the introduction, the card and the three groups in this order in the three engines, as the row does. I didn't compare a drawing with `16b3ec282`. |
| #849 property 3 | **Holds** on `/spec/` and on a spec page: _"Start from llms.txt."_, and the links have the paragraph's colour. Mutation C fails both rows in the three engines, with the text and with `[false, false]` for the links. |
| #850 property 1 | **Holds.** After a press on the last token of Buttons, scrolled more than 1000px, and on a token of a spec page, with the clipboard allowed and refused, the snackbar is open and its box is in the window. It closes by itself after 4 seconds. A second copy 3 seconds after the first starts the time again: the snackbar is still open 2.5 seconds after it, in the three engines. Under 600px it stands above the navigation bar: its bottom is at 820px, and the bar's top at 836px, in a window 900px high. Mutation G fails the four token rows, and F fails the row of _Copy as Markdown_, in the three engines. |
| #850 property 2 | **Holds.** After a copy that worked, a token's button and _Copy as Markdown_ show `check`, and after a refusal the token's button keeps `content_copy`. Mutation D fails the two rows with the clipboard allowed, and I fails those rows and _Copy as Markdown_'s row, in the three engines. |
| #850 property 3 | **Holds** in the rows: focus stays on the pressed button, and one status region holds the message. Mutation E (focus) and H (a second region, 2 regions) fail the four token rows in the three engines. I didn't hear the announcement. |
| #850 property 4 | **Holds.** _"The Markdown couldn't be loaded"_ is shown in the open snackbar. Mutation G fails the row in the three engines. |
| `RD-191`'s status | **Holds.** It says _"Property 1 is implemented by #861"_, as [documentation.md §6](../../../.agents/docs/documentation.md#a-decisions-status) asks. |

**Repeated in the three engines** (run 1: A, B, C, D, E, F and H together; run 2: G and I together). Each mutation is attributed to the fields of a row's reading that it changes, which the transcript lists:

- the mechanism of each property: A (`alwaysPresent` removed, the absence offered again), B (the `>= 840px` grid of `45b1ae626`), C (no space, and the page's link colour on the card), D (no `showCopied` for a token), G (no `show()`), and I (no CSS for the check mark);
- the mechanisms that engines implement differently: G and F (the top layer and the timer), E (focus), H (the accessibility tree), and the clipboard, which each #850 row reads allowed and refused.

**One reading differs between engines, and the row says why.** With G, Chromium's `regions` reads 0, because a closed snackbar's text isn't in its accessibility tree. Firefox and WebKit read 1, because there the row counts elements. G is still caught in each engine by `inWindow` and `open`.

**Read from the implementer's record (Chromium):** the unit's rows against the sources of `45b1ae626` (10 of 14 fail, and the 4 that hold are the rows of what must not change and the box rows in their first form, which were then changed), and a _Variants_ row that keeps the absence while the control is repaired.

**Read, no finding:** from 600px, the snackbar stands in front of the rail's empty lower part, 24px to 96px from the left. Material's page says _"Avoid placing snackbars in front of navigation components"_. In windows 1280 by 600 and 700 by 560, no item of the rail is under it ([image](checks/rail-600-chromium.png), _rail.ts_ in the [readings](checks/probes.txt)). #850 doesn't name a place, and the report says _"at the window's bottom start"_.

## Findings

### On the Snackbars page, the copy message's snackbar opens in front of the demo's: `reviewer-1`, tier A

- **Current behavior.** On `/components/snackbar/`, _Show_ opens the playground's snackbar, _"Email archived"_ with _Undo_, which has an action and stays open. A press on the code's copy button then opens the page's copy snackbar at the same place: at 1280 by 900, its box is 24, 828 to 161, 876, and the demo's is 24, 828 to 224, 876. The copy message hides the demo's text, and the demo's _Undo_ shows beside _"Copied the code"_, as if it were that message's action ([before](checks/two-snackbars-before.png), [after](checks/two-snackbars-after.png)). For 4 seconds both are open, in the three engines (_two snackbars_ in the [readings](checks/probes.txt)).
- **Why it is a problem.** `mx-snackbar`'s documentation: _"Show one snackbar at a time: change the message of the one that is open, or show the next one at the previous one's `close`."_ Material's snackbar page: _"Consecutive snackbars must appear one at a time."_ The page that documents the snackbar now shows a use that the element's documentation excludes. Before the unit, the message went into a `<p>`, and only the demo opened a snackbar. The dialog's page doesn't have the fault, because its modal dialog makes the copy button inert.
- **Whose.** #850 doesn't name this page or this case. As [findings.md](../../../.agents/docs/findings.md#writers) says, the architect rules on a case that the contract doesn't name, and amends #850 or opens a finding.
- **Required property.** No two snackbars of a component page are open at the same time, so a copy message covers no snackbar of the page.

### A copy that failed leaves no sign on the page after 4 seconds: `reviewer-2`, tier A

- **Current behavior.** When the clipboard refuses, or the Markdown can't be loaded or copied, the message is shown for 4 seconds in the snackbar, and nothing else on the page says it. The pressed button keeps its icon. Before the unit, the message stayed in the page's status line, though out of sight.
- **Why it is a problem.** Material's snackbar page, under accessibility: _"On web, auto-dismissing snackbars are inaccessible for people with low vision or who require additional time to perceive information"_, and _"Information in auto-dismissing snackbars must also be communicated using another accessible method inline or near the action that triggered the snackbar."_ `mx-snackbar`'s `timeout` says the same. #850's recommendation names the check mark as that sign, and property 2 asks for it only after a copy that worked. So the guideline is met for a success and not for a failure.
- **Whose.** The implementation meets #850 as written. Whether a failure needs a sign of its own, or a snackbar that stays until it is closed, is the architect's question about #850.
- **Required property,** if the architect adopts it: after a copy that failed, the page shows that it failed for as long as the visitor needs, either inline beside the pressed button or in a snackbar that doesn't close by itself.

### #849's box rows pass the old grid with a card shorter than the first two rows: `reviewer-3`, tier B

- **Current behavior.** Each of the two rows reads the boxes with the card as built and with one line, and compares them. With the sheet of `45b1ae626` and a card 160px high (its `<pre>` hidden), both readings are equal at 840px and 1280px in the three engines, so both rows pass (_shorter-card.ts_ in the [readings](checks/probes.txt)). Yet the card still spans the title's and the introduction's rows, and a taller card moves the list again.
- **Why it is a problem.** #849's witness _"fails with the styles of `16b3ec282`, and with a repair that only makes the card shorter"_. The rows fail with such a repair only while the card is taller than the first two rows: about 196px at 1280px and 268px at 840px, from the probe's rows. Hiding the card's `<pre>` from 840px is such a repair, and it passes. The implementation at this head is right (mutation B and the probe), so this is the instrument, not the page.
- **Whose.** The implementer's, because the row is the unit's.
- **Required property.** #849's box rows fail with the `>= 840px` grid of `16b3ec282` whatever height the built card has, a card shorter than the title's and the introduction's rows included.

## Next

The architect rules on `reviewer-1` and answers `reviewer-2`. The implementer then repairs `reviewer-3` and what the ruling on `reviewer-1` asks for, and a recheck reads what changed.
