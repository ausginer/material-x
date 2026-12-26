# Feature proof: `mx-bottom-sheet` (#682, #1097)

By the reviewer, on the coordinator's task, 2026-12-25.

- **Read at** `bf2c0ec22`, whose last commit that changed more than records is `96fcd0919`. The base is `main` at `8bbc48fc7`.
- **Contract:** `repo:RD-197`, `RD-205`, `RD-206`, `RD-207`, `RD-209`, `RD-159` property 6, `drag:DRD-83` and the [plan](../../bottom-sheets-1/bottom-sheets-plan.md).
- **Outcome:** six findings, three of tier A for the implementer, and one question for the architect. Every baseline is approved. The unit doesn't cause FN3's failures.

## Scope

**Covered:** the element, its hook and styles, `useDialogLayer`, `focusDialog`, `useDialogEvents`, `mx-dialog`'s change, `Drag.timeStamp`, the rows, the documentation page, the site's page and the baselines proposal #1098.

**Not covered:** a screen reader, Safari itself, a real phone's touch, the documentation's stories drawn in a browser, and forced colors on a real Windows theme.

## The runs

**CI:** `verify` [51798674198](https://github.com/ausginer/material-x/actions/runs/51798674198), on the reviewed head.

- **`firefox` and `webkit` pass,** and every affected file passes in both.
- **`chromium` fails** on V1 to V6 alone, _No existing reference screenshot found_, which #1098 supplies. 419 of its 420 files pass, drag's among them.
- **`docs` passes.** It builds the documentation and the site and loads their pages, so it stands for the `docs-build` and `docs-smoke` that the report didn't run after the merge.

**Local, one engine at a time:**

| What | Engine | Result |
| --- | --- | --- |
| the affected files of `material-x`, unmutated | Chromium and Node | 1865 pass, 12 skipped |
| drag's whole suite | Chromium | 1381 pass, 1 skipped |
| `bottom-sheet/bottom-sheet`; `complete` | size | 6.27 kB, of 6.4; 58.8 kB |

## FN3: the unit isn't the cause

- **On CI's runner,** FN3's 12 rows pass in Chromium, Firefox and WebKit on this head.
- **Beside `main`:** both sites were built on this machine, and the first contentful paint was read as FN3 reads it, 20 times for each page, build and engine, in turn ([probe](probes/first-paint.ts.txt), [output](checks/first-paint.txt)). None of the 360 readings reached 1000 ms. The load average was 17 to 25, below the 42 to 70 of the implementer's runs.

| Median, `main` / head | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| `/components/` | 268 / 280 ms | 188 / 195 ms | 464 / 475 ms |
| `/spec/components/navigation-rail/` | 232 / 248 ms | 278 / 286 ms | 327 / 345 ms |
| `/get-started/` | 184 / 212 ms | 162 / 153 ms | 220 / 230 ms |

- The tile adds 3448 bytes to `/components/`, 0.26% of its 1.34 MB. The other two pages have the same size in both builds, and their medians differ as much as that of `/components/` does, so this comparison shows no cost of the tile.
- **Inferred, not shown:** the machine's load caused the local failures. I didn't reproduce one.

## Findings

### reviewer-1: a canceled file picker in the sheet makes the sheet fire `cancel`

**Tier A.**

- **Observed:** a slotted `<input type="file">` fires a `cancel` that bubbles when the user dismisses its picker. It passes through the shadow tree's dialog, whose listener then fires a second `cancel` at the host. The page gets two events, the first with the host as its `target` and `cancelable` false, though nothing asked the sheet to close. The sheet stays open.
- **Contract:** `RD-197` property 6 and the `cancel` event's JSDoc: the host fires `cancel` before a close request closes the sheet. A native `<dialog>` fires none of its own here.
- **Why it matters:** the page can't tell this event from a real close request. The documentation tells it to check the `target` of a bubbling `change`, and here that check passes. The event also reads as the documented Escape that the page can't prevent.
- **Evidence:** [`probes/edges.browser.test.ts.txt`](probes/edges.browser.test.ts.txt), case A ([output](checks/probes.txt)). Chromium ran a real canceled file chooser too. Firefox and WebKit had a synthetic event.
- **`mx-dialog` does the same,** through the same hook, which this unit moves unchanged. So the defect is on `main` for the dialog, and new for the sheet.
- **Required property:** the host fires `cancel` only for a close request of its own dialog. A row holds it with a `cancel` that bubbles from a slotted element.

### reviewer-2: a short flick faster than 0.5px/ms doesn't count as fast

**Tier A.**

- **Observed:** the speed starts at 0 when the drag starts, and each move brings it only part of the way to the pointer's speed. So a short flick at a constant speed reads slower than it was. With exact event times, one move each 16 ms from a collapsed sheet, in the three engines:

| Constant speed | Settles as if slow | First counts as fast |
| --- | --- | --- |
| 0.6px/ms | up to 5 moves, 48px in 80 ms | 8 moves; 6 and 7 not run |
| 0.8 and 0.9px/ms | up to 3 moves, 38 and 43px in 48 ms | 4 moves |
| 1.2 and 1.5px/ms | 2 moves, 38 and 48px in 32 ms | 3 moves |

Upward, the sheet stays collapsed. Downward, the modal sheet stays open.

- **Contract:** `RD-197` property 10: the release's _"speed is a mean over about its last 50ms of moves"_, and _"a release faster than 0.5px/ms expands the sheet upward and collapses it downward"_. The mean of each of these moves is the constant speed.
- **Evidence:** [`probes/flick.browser.test.ts.txt`](probes/flick.browser.test.ts.txt) ([output](checks/probes.txt)). Flicks with real times read the same way, such as 3 moves of 14px at 0.64 to 0.88px/ms. B12's fast rows move 80px or more in two moves, so they don't show it.
- **Required property:** a release whose moves in the last 50 ms have a mean above 0.5px/ms is a fast one, however short the drag. If the owner's trial of P1 settled the present feel, the decision's text has to say that instead, which is the architect's.

### reviewer-3: a release closes a modal sheet that the page hid during the drag

**Tier A,** and rare.

- **Observed:** a modal sheet is dragged up by 200px, and the page sets `hidden` on it before the release. The drag goes on. At the release, the hidden dialog's height reads 0, which counts as far below the collapsed height, so the sheet fires `cancel` and closes. The three engines do the same.
- **Contract:** `RD-197` property 3: _"`hidden` hides an open sheet and doesn't close it."_
- **Evidence:** [`probes/edges.browser.test.ts.txt`](probes/edges.browser.test.ts.txt), case J ([output](checks/probes.txt)). `display: none` on an ancestor removes the same box, but I didn't run it.
- **Required property:** a release while the sheet has no box doesn't request its close.

### reviewer-4: no row holds what an interrupted drag does

**Tier B.**

- **Observed:** with the code for an interrupted drag removed, every row of the drag's file passes in Chromium and Firefox. In WebKit one run failed on another row, and three repeats passed.
- **Contract:** `RD-197` property 10: _"A drag that the platform interrupts, as with `pointercancel`, settles at the nearer height."_ B12 doesn't name it either, so the gap is the plan's too.
- **The behavior is right today:** four drags that end with `pointercancel` settle at the nearer height and don't close the modal sheet, in the three engines (case C).
- **Required property:** a row that fails when an interrupted drag settles nothing or requests the close.

### reviewer-5: a fast upward release below half the collapsed height closes the modal sheet

**Tier A, on the decision, for the architect.** It rests on judgement, and no sentence of Material's page contradicts it.

- **Observed:** a collapsed modal sheet is dragged down by 300px, then thrown up by 80px and released. It closes, in the three engines (case D).
- **Contract:** the code follows `RD-197` property 10, which makes a release below half the collapsed height a close request whatever its direction. The same property expands the sheet on a fast upward release only _"otherwise"_.
- **Why it is a problem:** the user who throws the sheet back up has changed their mind, and gets the opposite of the gesture.
- **What the architect settles:** whether the direction of a fast release comes before the place of the release.

### reviewer-6: three amendments still say that this unit's work is unimplemented

**Tier C.** The plan's step 4 and `documentation.md` §6 ask for the status sentences. These have none that names #1097:

- `repo:RD-159`'s amendment of 2026-12-23, on the page's `pointer-events`;
- `repo:RD-172`'s amendment of 2026-12-23, on the site's _Show_;
- `drag:DRD-83`'s first amendment of 2026-12-23, on `DRI-17`'s row.

**Required property:** each says what implements it.

## Notes without a finding

- **The plan's witness for B19 is wider than the engines allow.** It says that the row _"fails where it runs"_ with the slot as the scroller. The row runs in Firefox and passes there, because Firefox stops at such a slot. `RD-197` gives the reason for Chromium alone, so the decision is right.
- **One unexplained failure in WebKit:** _should keep the height that the drag drew, and end the drag, on close()_ failed once, during the mutation of `reviewer-4`, which can't affect it. It then passed 21 of 21 times. Its error wasn't kept.
- **`moveBefore()` during a drag,** which the plan lists as not read: in Chromium the drag goes on and settles, and in Firefox the sheet closes, as property 12 says.

## The baselines pass

The `baselines` pass inspected #1098, recorded at `96fcd0919` with its images in `fe934d822`. **It approves all six images.** It read them against the page `components/bottom-sheets` and its figures, and the list's token table in `components/lists`. The page behind the sheet it read against no page. I viewed the six images too and saw no defect.

It left two notes, which hold nothing:

- **Two fills:** the handle's band has the sheet's `surface-container-low`, and the list below it the list's own `surface`. The pass reads one fill in the page's figures with a list. The sheet's styles are right, so whether a list in a sheet takes the sheet's fill is a design question for the architect. It also makes V4 a weak image of the container's color, which B1 holds.
- **The focus ring:** the pass measures the ring closer to the handle than a figure draws it, and no sentence gives its size. The ring has the set's offset.

The owner accepts the baselines.

## Accessibility trees

Read in each engine's own tree ([probe](probes/sheet-names.ts.txt), [output](checks/trees.txt)). In all three, both variants are a `dialog` named by `aria-label` or by the slotted heading, and the handle is a button named by `handlelabel`. Without `handle` there is no handle in the tree. From the close on, neither the dialog nor the handle is in it.

## Mutations

[`checks/mutations.txt`](checks/mutations.txt) has each change and its failing rows.

**Repeated in the three engines, and caught in each:**

- the layer hidden once the standard dialog is open; hidden at the close; shown again at the close;
- the dialog not inert at the close, and not inert for the trial; no trial before the layer is hidden; no style read before the other variant;
- no initial focus; `focusDialog` without its last step; `initial` ignored; its motion not finished;
- no `close()` on leaving the document; no reset of `returnValue`; no reset of `expanded`; a prevented `cancel` not forwarded; `closedby="closerequest"`;
- the closing's height not held; the reduced-motion multiplier off; no top margin; no `overscroll-behavior`; a literal scrim color; `pointer-events: auto`; the content before the handle; no name for the handle;
- Escape settled as a release; the speed at 0; a speed that outlasts a rest; `start` draws nothing; the drag goes on after a close; one height settled as two; the standard sheet dismissed by a drag; a drag with transitions;
- `Drag.timeStamp` from the clock, not written after the press, and 0 for a command.

**Run where the contract says that an engine shows them:**

| Change | Caught in | Passes in |
| --- | --- | --- |
| the close at every disconnection | Chromium | Firefox, which hides the layer itself |
| the margins in a media query | Firefox, WebKit | Chromium |
| the slot as the scroller | Chromium | Firefox (the note above) |
| the forced-colors edge on the focused dialog | Chromium, Firefox | not run in WebKit, which has no emulation |
| no `touch-action` | Chromium | not run elsewhere, where the driver gives no touch |
| no write of `currentTime` | WebKit | not run elsewhere |

**Survive:**

- an interrupted drag settles nothing: `reviewer-4`;
- the sheet reads the clock and not `Drag.timeStamp`, in Chromium. The plan says that no row shows it. The source reads `drag.timeStamp` at each place.

**Read from the implementer's Chromium record:** the others of the report's three tables, the site's witnesses for CC13 among them.

## Open

- `reviewer-1` to `reviewer-4` and `reviewer-6` return to the implementer.
- `reviewer-5`, and the two fills, wait for the architect. `reviewer-2` does only if the present feel is meant.
- If `reviewer-1` isn't repaired in the shared hook, `mx-dialog`'s half needs an issue. I found none in the queue.
- `verify` can pass only once #1098 has merged.
