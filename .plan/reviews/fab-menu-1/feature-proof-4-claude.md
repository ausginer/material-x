# Feature proof: the sixth step of `mx-fab-menu`, and its images (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: the element does what the contract says, and its nine images are right. I accept both at `d7a6fd9f5`.** One finding is on the rows, tier C: the new rule on the keys works, but parts of it can be removed and every row still passes. Nobody sees a difference today. Whether this unit adds the rows before the merge is the architect's to say. `verify` fails on the nine visual rows alone until #1194 is merged, and has to pass on the head that has the images.

- **Read at** `d7a6fd9f5`, against `9c8ee1d3c`, the head of the [third proof](feature-proof-3-claude.md). Look and motion are compared with `9bd77541d`, where the owner accepted the closing.
- **Contract:** the plan's [sixth step](../../fab-menu-1/fab-menu-plan.md#the-sixth-step), `repo:RD-196` with its last two amendments, `repo:RD-265`, and [#1176](https://github.com/ausginer/material-x/issues/1176) r1 properties 3 and 4.

## Finding

### reviewer-1: the rows on the keys don't hold the rule's end, nor any key but Enter and Escape

**Tier C.** The behavior is right in the three engines. It is also a finding on the plan, because FM-T24 asks for Enter and Escape alone, and its witness removes the whole rule at once.

- **The contract:** `RD-196` property 7.2. While the FAB has the focus only for an item's `click`, no key but `Escape` acts at it. That time ends when the item has its focus back, or when the FAB menu has closed and the tasks of the `click` have run.
- **The evidence:** four changes to `useItemClickFocus.ts`, each made alone. None fails a row in any engine ([mutations](checks/proof-4-mutations.txt)):

| Change | What a person then has | Where |
| --- | --- | --- |
| The time never ends | After the first `click` on an item, the FAB takes no key: Enter and Space no longer open the FAB menu | The three engines |
| It ends one task early | Enter held, with a `keydown` listener of the page that clicks the item and a `click` that is canceled, presses the FAB 14 times in 16. That is the fault that the rule repairs | Firefox. In WebKit, Space during an ordinary `click` opens the FAB menu again |
| `keyup` isn't canceled | Space held, with a `keydown` listener of the page that clicks the item and stops the event, presses the FAB, and the FAB menu closes | The three engines |
| `keydown` isn't canceled | Tab moves the focus on from the FAB | The three engines |

- **How wide it is:** the first change also passes the FAB menu's other files, `forwarded-children`, forced colors, three sweeps, `tests/core` and `tests/tooltip`: 2570 rows in Chromium, 2320 in Firefox and 2095 in WebKit.
- **Why it is a problem:** a later change of the hook can take the keyboard from the FAB, or bring the repaired fault back, with every check green.
- **Required property:** a row fails when the FAB takes no key after an item's `click`, when the time ends before the second task, and when Space or Tab acts at the FAB during it.

## What the step promises

| Property | Result in the three engines |
| --- | --- |
| No key but `Escape` acts at the FAB during an item's `click` (7.2) | **Holds.** The architect's 116 cases on this head: at a canceled or stopped `click` no key presses the FAB, held or new, for items of the page, passed on, and of a fallback content, also in a closed shadow root. `Escape` closes. Afterwards the FAB takes Enter and Space again, also when the item or the FAB menu left the page in the listener. The keys of a dialog that the listener opens work at once |
| An item of a page's own element (15) | **Holds.** It takes a press and focus, closes the FAB menu and gets its focus back. Items of a fallback content fade together, as the property says |
| The focused state layer and the pressed elevation (10, 11.3; #1176) | **Holds,** closed, open and in motion |
| The rows of #1176 on motion | **Right.** Each fails without its mechanism. The 21 changed and new rows pass six times out of six in each engine |
| The link to the menu's page | **Right.** `docs` passes on this head |

## What a person sees differently

**Only what the plan names** ([readings](checks/proof-4-frames.txt)). I compared 720 frames of the opening and the closing and 216 pictures at rest in each engine with the source that the owner accepted.

- **The size, the corner, both icons and the items' width** are the same in every frame.
- **The tint** is there whenever the button has the keyboard's focus, closed, open and moving. Without it, the pictures are the same: the button at rest and hovered, and an item at rest, hovered and focused.
- **The shadow** differs only where the pointer arrives with the press, because the press now lowers it.
- **Four pictures in Chromium** differ with the same values: `medium` at 84 ms of the closing, as in the third proof.

## The images

**All nine of #1194, at `4ec41fc11`, recorded from this head, are approved.** The `baselines` pass inspected each one and holds none.

- **Read against the Material 3 pages of the FAB menu and the FAB:** the eight in color.
- **`fab-menu-open-forced-colors`** was read against the page for its layout alone. Neither page was read for forced colors, so that approval rests on the row and on visible defects.
- **I also looked at eight of them myself,** all but `fab-menu-open-secondary-rtl`: the order and the side are right in both directions, the button is at rest, and nothing is clipped.

## Notes, not findings

- **Another element in the default slot takes no press,** as the author says. A page's `<button>` there is drawn, and `Tab` can still reach it, but a press goes to what is under it on the page and closes the FAB menu. At `9bd77541d` the element took the press. It agrees with the contract: the slot is for items alone, the JSDoc and `fab-menu.mdx` say so, and property 5 has every other area take no press. An `mx-fab-menu-item` inside a `<div>` still takes its press and still doesn't close the FAB menu.
- **Without a transition of the elevation, two of the eight rows on it pass in WebKit:** those where the pointer leaves after the press that opens. The other six fail there, and so does the row on the elevation of the open button, so the change is caught in every engine.
- **In WebKit the color of a `tonal` button was at its end from the first frame in 1 of 144 held runs,** and with the accepted source in 1 of 144 too. This step didn't bring it, and in real time I didn't see it while the shadow moves.

## Runs

**The affected files, unmutated,** run locally, one engine at a time: `tests/fab-menu`, `tests/fab`, forced colors, `forwarded-children`, the sweeps, and the four files of `tests/core` that have the FAB menu. The visual files are left out.

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 2408 |      11 |    0 |
| Firefox  | 2193 |     226 |    0 |
| WebKit   | 2001 |     418 |    0 |

**`verify`** [52288067744](https://github.com/ausginer/material-x/actions/runs/52288067744) on this head fails on the nine visual rows alone, which have no image yet, and 17441 rows pass. It ran Chromium only.

**Mutations repeated in the three engines: 15.** They are the ten of the implementer's record, and five of mine on parts of the rule on the keys. Of mine, four are the finding, and the one without `keypress` fails a row in each engine. The implementer's ten fail in every engine, and the padding that moves in place of the number fails the rows on the elevation in WebKit alone, as he says. **Read from the implementer's record alone:** none.

## Scope

**Not covered:** Safari itself, a screen reader, a touch screen, the site's rows in Firefox and WebKit, the size in bytes, and what #1200, #1175 and #1180 change outside the FAB menu, which have their own reviews. Firefox and WebKit are Playwright's.

**For the merge:** #1194 first, then `verify` on the new head. When #1204 merges before this unit, the sentence in `CONTRIBUTING.md` on the button family, the list items and the switch goes.
