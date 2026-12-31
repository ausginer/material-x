# PR #1103, a tooltip doesn't show over what a press on its button has opened: feature proof

**Files were read at:** `e0ddfcc2a`, the head of `material-x/tooltip-press-1` and of PR #1103. **Change reviewed:** against `8bbc48fc7`.

**Governing records:** #1014 r3, #1021 r3, and [`repo:RD-155`](../../decisions/RD-155.md) properties 4, 11 and 18. The implementer's [report](../../tooltip-press-1/tooltip-press-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: the behavior is proved in Chromium, Firefox and WebKit, and one new row has to be repaired before the unit is accepted (feature-1).** I found no defect in the components, their documentation or the rename to `expanded`. The row fails or passes by what ran before it. feature-2 names two sentences of property 4 that hold and that no row keeps.

**`verify` passed on this head:** run 51802251816, in its `chromium`, `firefox` and `webkit` jobs.

## Scope

- **Read:** the whole diff, the hook, every custom state that the package writes, and every use of `:state(open)` in the repository.
- **Ran, one engine at a time** ([readings](checks/mutations.txt)):
  - the 23 affected files, which are those of the tooltips, the FABs, the select and the split button, unmutated: 1403 pass in Chromium, 1295 in Firefox and 1325 in WebKit;
  - in Chromium, 15 more files that draw or read these components: 999 pass;
  - 19 mutations in the three engines;
  - 13 cases of my own in the three engines ([probe](probes/press-and-open.browser.test.ts.txt)), which all pass.
- **Read from CI:** the same 23 files pass in the `firefox` and `webkit` jobs of the run above.
- **Baselines:** no proposal is recorded, the pull request has no `record-baselines` label, and CI's visual rows pass. No inspection is owed.
- **Not covered:** Safari itself, a phone, a pen and a real touch outside Chromium, and the sizes, which I didn't measure again. FM-T17 isn't owed here.
- **Other sessions ran tests in the container at the same time.**

## The properties

| Property | Reading |
| --- | --- |
| #1014, the witnesses of the select, the extended FABs and the split button | Hold in the three engines. The real touch is read in Chromium |
| #1014, 1 and 2: the two pages | Hold. The pages were read |
| #1021, the five witnesses | Hold in the three engines, for both tooltips. The pen is read in Chromium |
| #1021, 1 and 2: the two pages | Hold. The pages were read |
| `RD-155` 4, hover | Holds, also for the middle button, for two presses during one stay, and for an `mx-button` and an `mx-icon-button`. No row keeps one part of it (feature-2) |
| `RD-155` 4, an open surface | Holds, also in `mx-rich-tooltip`, after a tooltip that had shown before the press, and once the list has closed under a still pointer. No row keeps the part on the 500 ms (feature-2) |
| `RD-155` 11: what the tooltip reads of its anchor | Holds, by the source |
| `RD-155` 18: the state `open` | Holds. Only `mx-select` and `mx-split-button` write it, and the manifest lists it for both |

The decision's two status sentences name #1103, and except `mx-fab-menu`.

**The rename to `expanded` is complete.** `FABCore.ts`, the extended sheet and the FAB's row are its only uses. The site and the documentation name the attribute `extended="open"`, which doesn't change, and never the state: the _"extended/open states"_ of `extended-fab.mdx` are the attribute's values. Both FABs have `expanded` exactly while `extended` is `open`, through each change of the attribute, and never `open`. With the old name left in the sheet, 13 rows fail in each engine.

## Findings

### feature-1: a new row passes or fails by what ran before it, because its element takes focus when it is inserted

**Tier B.** An instrument is unsound. No component is at fault.

- **Current behavior.** _"a page's own element with the state open should stay closed on a hover"_, in `tooltip-open-anchor.browser.test.ts`, fails at the unmutated head ([readings](checks/own-element.txt)):
  - with its describe block alone, in Chromium, Firefox and WebKit;
  - with its file alone, in WebKit, in 6 runs of 6, one of them by the documented command `MX_TEST_ENGINES=webkit aube exec just test <file>`;
  - in WebKit, also with the other `tooltip*` files, with the rich tooltip's file and with the select's.

  It passes in `verify` and in a run of the 23 affected files.

- **The cause.** The row's markup, `SURFACE`, has `autofocus`, which only the last row of the block needs. In a document that hasn't used its autofocus yet, the element takes a visible focus on insertion. The tooltip then shows at once, as property 4 says, and before the row sets the state `open`. The hover finds it open. In a fresh document, the three engines do this ([probe](probes/autofocus.browser.test.ts.txt)). Without `autofocus`, the row passes in WebKit with its file alone.
- **Why it is a problem.** The row passes only when something earlier has used the document's autofocus. A change of the order of the rows, or of how the files are shared out, can turn `verify` red with no defect. In WebKit, the file alone can't show whether a mutation breaks this row, because the row fails there in every run.
- **Required property.** The row starts with the tooltip closed and its element without focus, whatever ran before it. It passes alone and with its file alone in the three engines, and still fails when the hover doesn't read the state.

### feature-2: no row keeps two sentences of property 4 that the code meets

**Tier C.** The components do what the property says.

- **Current behavior.** Two mutations survive the unit's 30 rows in the three engines, and only my probe fails with them:
  - **R1, the long press reads the state at the `pointerdown`.** Property 4: _"The tooltip reads the state when it would show, so a list that opened during the 250 ms or the 500 ms counts."_ The rows have the 250 ms alone.
  - **R2, a press forgets the hover, so the next `pointerover` inside the anchor starts the 250 ms again.** Property 4: _"the pointer doesn't show the tooltip until it has left the anchor and the tooltip and come back."_ The rows press a button of one element, over which no further `pointerover` comes. A button with an icon and a label has one when the pointer moves between them.
- **Why it is a problem.** The hook's comment gives R2's case as the reason why `hovering` stays. A later change can lose either without a failed row.
- **Required property.** A row fails with R1, and a row fails with R2. The findings' witnesses don't name these cases, so this is a gap against the decision and not against #1014 or #1021.

## The mutations

**Repeated in the three engines, all 19:** M1 to M12, which I wrote again from the implementer's descriptions, and R1 to R7, which are mine. The numbers are failed rows of the unit, without my probe. WebKit's numbers leave out feature-1's row where it fails without the mutation's doing.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1 the press leaves the time of the hover running | 10 | 8 | 8 |
| M2 the hover doesn't read the state | 5 | 5 | 4 |
| M3 the focus doesn't read the state | 1 | 1 | 1 |
| M4 the focus that waits for a task doesn't read it | 1 | 1 | 1 |
| M5 the long press doesn't read the state | 2 | 1 | 1 |
| M6 the `touchend` is cancelled over an open surface | 2 | 1 | 1 |
| M7 the hover reads the state at the pointer's entry | 1 | 1 | 1 |
| M8 the check is in `show()` | 1 | 1 | 1 |
| M9 the press is kept past the pointer's leaving | 2 | 2 | 2 |
| M10 the press also stops the focus | 2 | 2 | 2 |
| M11 the tooltip keeps the state that it has read | 2 | 2 | 2 |
| M12 the FABs keep the state `open` | 3 | 3 | 3 |
| R1 the long press reads the state at the `pointerdown` | **0** | **0** | **0** |
| R2 the press forgets the hover | **0** | **0** | **0** |
| R3 only the main button ends the hover | 2 | 2 | 2 |
| R4 the release starts the hover again | 8 | 6 | 6 |
| R5 the select has no state `open` | 7 | 6 | 6 |
| R6 the split button has no state `open` | 1 | 1 | 1 |
| R7 the FABs' sheet keeps `:state(open)` | 13 | 13 | 13 |

The engines differ by the pen's rows and the real touch's, which only Chromium runs, and in M2 by feature-1's row. The implementer's counts for M1 to M12 in Chromium read the same for me.

**Read from the implementer's record:** the hook of `8bbc48fc7`, with which 20 rows fail, and the hook with #1021's repair alone, with which 9 fail.

## Observation

**#1017 matters more with this unit.** A select that a page moves with its list open can keep the state `open`, as #1017 says, and a tooltip around it then stays closed until the list has opened and closed again. #1017 already names this result, and `material-x/select-moved-1` repairs it. A focused select in Chromium loses the state at the move, and its tooltip shows again ([probe](probes/moved.browser.test.ts.txt)). I didn't read the other cases with a tooltip.
