# #806's feature proof: the repairs of the weekly Safari run's tests

The reviewer's feature proof of pull request #806. It reads branch `repo/safari-triage-1` at **`5d3da9ccaeaf59ec76be4a485e848769a318d812`**, against #650 r6, #788 r1, #789 r1, #790 r1, #791 r1, #792 r1, #793 r2 and #796 r1, with [`repo:RD-12`](../../decisions/RD-12.md) at `356261642`, and the [plan](../../safari-triage-1/safari-tests-plan.md).

**Verdict: accepted, apart from one point of #650 that the architect rules on first (proof-1).** Every row of the unit does what its finding asks, in Safari and in the gate's three engines. What doesn't hold is a promise about later rows: `RD-12` property 5 says that `verify` fails on a row that would throw in Safari, and one kind of tagged row passes `verify` and throws there.

| Finding | Tier | Route |
| --- | --- | --- |
| proof-1: `verify` passes a tagged row with a condition of its own, which then runs and throws in Safari | B | Architect, before the merge |
| proof-2: four rows no longer show that focus returns after a press opened the menu | C | Architect: #791 asks for the change, and the witnesses of #428 and #774 read otherwise |
| proof-3: three chip rows pass when their click never arrives | C | Implementer |
| proof-4: `capture()` draws a fixed descendant from outside the frame into the frame's picture | C | Architect: the plan names the mechanism. No row is affected |
| proof-5: #650 r6 asks for a row that #692 removed | C | Architect: the finding's text |

## The eight findings

| Finding | Met | What shows it |
| --- | --- | --- |
| #650 | **Witnesses yes, the gate's item not whole** | No error in run 2 names a command that needs Playwright. All 457 tagged rows are skipped with the tag's `skip`, and no other row of their files needs the commands. The untagged reset fails the 21 untagged rows of `badge.spec` in three engines. The gap is proof-1, and the missing row is proof-5 |
| #788 | Yes | The row passes in run 2 and in `verify`, and fails in three engines without the vibrant set |
| #789 | Yes | Both rows pass in run 2 and in `verify`, and fail in three engines when a press doesn't focus the switch |
| #790 | Yes | No `InvalidStateError` in run 2, no row of a canvas is newly skipped, and `list-item.spec` passes whole. proof-4 is a case that no row has |
| #791 | Yes | The 25 rows pass in run 2, and their files' skipped rows don't grow but for #792's. The rows about a press fail in three engines when the press gives no focus |
| #792 | Yes | The 14 rows pass in run 2, the 9 are skipped there, and those 9 run wherever they ran before |
| #793 | Yes | The 33 rows pass in run 2. In run 1, the file before the job's step fails with _"Safari's scroll bars take 17px of a page"_ and the setting's name |
| #796 | Yes, as far as it was read | The four snackbar rows pass, and after each logged change the window shows the whole frame, 1280 × 720 included. No frame was larger than the screen, so that branch has no reading |

## The two departures, and the check that was owed

- **The 17th failed row is #365's, and the attribution holds.** The unit doesn't change the row. It fails as it did in three of the triage's runs, 49547875556, 49558900137 and 49564829746, with the last option 555 to 595 px below the menu's edge, as when the list is at the top. The report names only the third. #365 property 3 says that WebKit loses the reveal of `End` on some runs. Whether this failure lost the position or never had it can be settled only in Safari, and doesn't change the route.
- **The four rows of #798** are #791's cause, and they pass in Safari. They lost something in the other engines: proof-2.
- **Each row that is skipped in Safari still runs elsewhere.** For every file and engine, the number of skipped rows in `verify` on the head equals `main`'s at the merge base ([readings](checks/logs-compared.txt)). In Safari, the skipped rows grow by 18 in the 11 files that the report lists, and one chip row now runs.
- **Rows that got weaker in the other engines:** the four of proof-2 and the three of proof-3. The rows that now compare with a native control didn't: they still expect focus in Chromium, Firefox and WebKit, and fail there without it.

## Findings

### The gate misses a tagged row that has its own condition (proof-1)

- **Current behavior:** a row with the tag `playwright` that is made with `it.skipIf(…)` or `it.runIf(…)`, its tag its own or its `describe`'s, has a `skip` of its own, which wins over the tag's. A Safari project runs it, and its command throws. In Chromium, Firefox and WebKit the row has the tag, so nothing refuses it.
- **Contract:** `RD-12` property 5's item: _"A Safari project skips each row with the tag, and the row needs no other condition for Safari"_, and _"So `verify` fails on a row, a hook or a shared helper that would throw in Safari."_
- **Why it is a problem:** #650 has come back once, because nothing in `verify` read a row for Safari. This is the form that came back within this unit: run 1's two rows of #650 were tagged, and had `it.skipIf`. Those two had `it.skipIf` for WebKit, which forced colours need. Only a comment in `playwright-commands.ts` warns of it.
- **Evidence:** the [probe](probes/conditional-tag.browser.test.ts.txt). Its four rows of that form pass as `verify` runs them, in three engines. With Safari simulated, all four run and throw, while the plain row and the `describe.skipIf` are skipped ([readings](checks/mutations.txt)). No row at the head has the form.
- **Required property:** `verify` fails on a tagged row that a Safari project wouldn't skip, or `RD-12` says that the gate doesn't cover it.

### Four rows no longer read the focus after a press (proof-2)

- **Current behavior:** _"should return focus into the chip at Escape"_, _"should return focus into the button at Escape"_ for `mx-button` and `mx-icon-button`, and _"should collapse the trailing button and focus it at Escape"_ open the menu with `Enter`. On `main` they open it with a press.
- **Contract:** #791 property 1 asks for the keyboard here. The witness of #428 reads _"A press opens the menu"_ and then _"Escape returns focus into the element"_, and #774's opens its menu with presses.
- **Why it is a problem:** in Chromium, Firefox and WebKit, a press on these elements gives focus, and the page gets it back at <kbd>Escape</kbd>. With a press that gives the package's elements no focus, the four rows of `main` fail in each engine, and at the head none of the four does. For the assist chip, no other row of `tests/chip` fails either. Members of a connected group stay covered by `button-group-focus.spec`.
- **Evidence:** [readings](checks/mutations.txt).
- **Required property:** the architect's ruling on which contract holds in the three engines. If it is #428's, a row in them reads the focus after a menu that a press opened.

### Three chip rows pass without a click (proof-3)

- **Current behavior:** _"should keep selected at a real click"_, twice, and _"should leave the chip in the document after remove"_ expect that nothing changes. They now press through `clickCentre`, which doesn't know whether the press arrives. `userEvent.click` failed on a covered element.
- **Why it is a problem:** each passes with no click at all, so alone it verifies nothing.
- **Evidence:** they pass with `clickCentre` pressing nothing, and with a cover over the page. `main`'s version of the file fails the three under the same cover. The rows beside them, which expect the event of the same press, fail without the press, so the package doesn't lose the fault. That makes it C.
- **Required property:** a row that expects no change also shows that its click arrived.

### The contained picture moves a fixed descendant (proof-4)

- **Current behavior:** `contain: paint` makes the frame the containing block of its `position: fixed` descendants. One at the window's corner, outside the frame, is drawn inside the frame's picture.
- **Contract:** #790 property 2: in every engine, the picture _"covers the frame's own box and nothing beyond it, whatever overflows the frame"_.
- **Why it is a problem:** a later pixel row could read something that the page doesn't draw there.
- **Evidence:** the [probe](probes/capture-and-reset.browser.test.ts.txt): a red 1px box at 0, 0 of the window is 1 red pixel in the picture of a frame at 100, 100, in three engines. The same picture without the containment has none. No row is affected: the list's live region is clipped to nothing, and the 14 files whose rows take a picture pass in three engines with both pictures taken.
- **Required property:** #790 property 2 for a fixed descendant too, or a statement that the helper doesn't cover one.

### #650 names a row that doesn't exist (proof-5)

- **Current behavior:** r6 asks that `RD-149`'s row of `reduced-motion.browser.test.ts` runs in Safari and isn't skipped. #692 (`525ab4306`) removed it. The row in its place, of `RD-153` property 1, sets reduced motion and is tagged.
- **Why it is a problem:** the witness can't be met as it reads. The implementer reports it, and is right.
- **Required property:** #650's body names no row that isn't in the tree.

## Scope

- **Read:** the whole diff from the merge base `6cda2cc2c`; the eight findings with `node .scripts/finding.ts`; `RD-12`, whose later change is only its status sentence; #365, #428, #771, #772 and #774. The logs of Safari runs 49794968152, 49820021429 and 49402212210, and of `verify` runs 49830697320 and 49793656246.
- **`verify` run [49830697320](https://github.com/ausginer/material-x/actions/runs/49830697320) passes on the head,** with the affected files in its `chromium`, `firefox` and `webkit` jobs. The unmutated pass in Firefox and WebKit is that run's. It includes #779, which `main` has since the branch's last merge.
- **Run in slot h, one engine at a time:** the 48 changed test files and 6 more unmutated in Chromium, 3119 rows; the mutations; the probes. Other worktrees' tests ran on the machine meanwhile. One early Chromium run ended before its rows did, with no error, and was repeated in smaller groups.
- **Repeated in the three engines:** the untagged reset, a press that gives no focus, the tooltip that takes focus back, the menu without its vibrant set.
- **In Chromium alone:** Safari simulated by the tag's `skip`, `clickCentre` without a press, and a cover over the page.
- **Read from the implementer's record alone:** none. His three witnesses are repeated here and agree.
- **Baselines: none owed.** The unit changes no source and no visual row, there is no proposal, and no `baselines` pass was launched.
- **Nothing in `src` changes,** and no baseline.

**Not covered:**

- No Safari run was started. Safari's readings are the two runs', on `8a4387c2f` and `5db52f674`, and only records change after the second.
- Only Safari can show these, and nothing has: a frame larger than the runner's screen after `page.viewport`, and an error of the driver in that call.
- The mutations of the scroll bars and the window. Run 1's temporary step reads the first, and the triage's run 49572733883 reads the second.
- Input by a person's hand in Safari, and Safari 27.3.
