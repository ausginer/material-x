# The Safari tests' repairs: the plan

**Planned 2026-12-16 by the architect, on `repo/safari-triage-1` at `613b005e8`,** on the coordinator's task. The input is the [triage](safari-triage-report.md) and the findings #650, #788, #789, #790, #791, #792, #793 and #796. Their bodies and [`repo:RD-12`](../decisions/RD-12.md), as amended on 2026-12-16, are the contract. This plan has the design, the Safari runs and the order of the work.

**When it is done,** every failure of the weekly Safari run that comes from a test, the harness or the job is gone. 16 rows stay red, and no one repairs them here:

- **#787's 13 rows,** until the `macos-26` image has Safari 27.3. The owner chose to wait for the image, and the job installs no update (`RD-12` property 7).
- **#365's 3 rows,** until the menu placement unit repairs it.

**Out of scope:** #787, its documentation and its one row included, and #365. No file under `src` changes, and no baseline does.

## One pull request, which the owner merges

The eight findings are one unit, with one pull request. It changes `.github/workflows/safari.yml`, so the coordinator doesn't arm it and the owner merges it.

**Why #793's workflow step isn't split off.** The findings hide each other: #650's failure hides 18 rows of #793 and 4 of #796. On one head, one Safari run reads all eight. Two pull requests would need a run for each head, and four runs are left. The step and the check that fails without it also have to land together, or every Safari file fails in between. The cost is one merge by the owner.

## The design

The triage's [trial repairs](probes/trial-repairs.patch.txt) pass in real Safari and are a source for each repair. They aren't the repair: the points below say where it differs.

### #650: the tag `playwright`

- **The tag** is defined for material-x's `browser` and `spec` projects in `.scripts/vitest-config.ts`, beside `measurement`. In a Safari project its definition has `skip: true`, and in the others no `skip`. Vitest then skips the tagged rows, whatever else their `describe` says.
- **The refusal** is a setup file of the same two projects, and not of `visual`. It puts a check in front of `emulateReducedMotion`, `emulateForcedColors` and `requestGC` on the page's `commands`. The check reads the running row from `TestRunner.getCurrentTest()` and throws when there is none or when it has no tag. The [probe](probes/playwright-tag.txt) shows that this works in a row, through `setReducedMotion`, and in `afterEach`, `onTestFinished`, `beforeAll` and `afterAll` ([readings](checks/playwright-tag-chromium.txt)).
- **An emulation ends with the row that set it.** The reset moves out of the files' `afterEach` and `afterAll` hooks, because a hook also runs for untagged rows. One shared place registers it with `onTestFinished` when a row sets the emulation, so no file resets by hand.
- **The tag replaces the condition** `server.provider !== 'playwright'`, and `server.browser === 'safari'` in `custom-states-collected.browser.test.ts`. A condition on `webkit` or `firefox` stays. 34 files call one of the three commands, themselves or through `setReducedMotion`, and each gets the tag on its smallest `describe` or row that holds the calls.
- **9 rows are newly limited:** 5 that set forced colours and 4 that set reduced motion. The report lists them.
- **What the refusal doesn't catch:** a row that calls a command of Chromium alone, such as `touch`, and leaves out Firefox and WebKit by name but not Safari. No row does that today.

### #790: the canvas

- `capture()` and `channels()` ask for a context with `willReadFrequently`.
- `capture()` contains the frame's paint while the picture is taken, as the trial does, and gives the frame its own style back also when the picture fails.

### #791: focus

| Rows | What they do in every engine |
| --- | --- |
| 5 that press Tab or Shift+Tab | Press the shared key: Option-Tab or Option-Shift-Tab in Safari, Tab or Shift+Tab elsewhere. `TAB` of `tests/focus-indicator.ts` is the one, and its counterpart for Shift goes beside it |
| 3 of the menu's focus return | Open the menu with the keyboard from its focused button, because the rows are about the return |
| 6 of the interactive card, 7 of the button groups, 3 of the slider's labels, 1 of the rich tooltip | Are about a press, so they expect what a press does to a native control of the same kind, which the row or its file reads in the same engine. The kinds are a button, a link, each also with a `tabindex` where the element has one, and a range input in a `<label>` |

No expectation names a browser. In Chromium the native control takes focus, so there the rows expect what they expect today.

### #792: input

- **14 rows reach the element by its own target,** with one way for every engine: the native button or link in the shadow root, or a press at the element's centre where the driver can't name or won't click the target. The rows keep what they assert about the host.
- **9 rows are newly limited,** with a condition on Safari and a comment that names what the driver lacks: 6 of the native drag, 1 of the text selection, 2 of Alt with an arrow. The other keys of those two `it.each` tables still run in Safari.

### #788 and #789

- **#788:** the row opens the menu before its first reading.
- **#789:** in both rows the native checkbox has `tabindex="0"`, and their titles say so. `mx-switch` doesn't change.

### #793: the scroll bars

- **The job's step** follows _Turn off Reduce Motion_: it writes the setting, logs it, and ends `cfprefsd` and Safari. Safari may not be running, and that doesn't fail the step. The triage's recipe did this in this order, and Reduce Motion stayed off.
- **The check** is in Safari's setup file, `.scripts/safari-window.browser.ts`, before the window is fitted, so every package's Safari projects have it.

### #796: the window

- **In Safari's setup file,** `page.viewport` fits the window again after the provider has set it, as the [trial](probes/safari-window.browser.ts.txt) does.
- **The trial catches every error, and the repair doesn't.** Only a frame that the screen can't hold is allowed to stay cut off, and then the call logs what the window shows. An error of the driver fails the call. The fit before a file's first row stays strict.
- The log line of the fit has the frame's and the window's heights, which is the reading that the finding asks for.

## The work, in order

1. Merge `origin/main` into the branch.
2. Make the repairs, and run the changed files and these witnesses in Chromium:
   - **The refusal:** an untagged `emulateForcedColors(false)` in a top-level `afterEach` of one spec file fails that file's untagged rows.
   - **A limited row isn't a disabled one:** the 18 newly limited rows run and pass.
   - **#791's comparisons:** for each kind, a change that stops the element from taking focus on a press fails its row.
3. Safari run 1, below.
4. Take the temporary commit out, and repair what run 1 shows within the eight findings.
5. Open the pull request, and wait for `verify`.
6. Safari run 2 on that head. Then only records change.
7. Add to `RD-12`'s amendment of 2026-12-16 that the pull request implements it, and report the head, `verify`, both runs and the 18 rows.

The feature proof reads run 2 and starts no Safari run of its own.

## The Safari runs

**Two runs are planned, and two of the owner's four stay in reserve,** for a repair after run 2 or after the review. A run that ends before it reads anything, as four of the triage's did without a runner, doesn't count and is started again. When the four are used and a question is open, the implementer stops and the owner decides.

**Start each run with the branch's own workflow file:** `gh workflow run safari.yml --ref repo/safari-triage-1`, with no `ref` input. The triage started its runs from `main` with that input, which runs `main`'s workflow file, and so wouldn't have the new step. A run takes about 38 minutes once it has a runner. If the job takes more than 40, the workflow's comment asks for a higher limit.

| Run | Commit | What it reads |
| --- | --- | --- |
| 1 | The repairs, with one temporary commit that adds a workflow step before the scroll bars' step. The step runs one file of `browser/box-quad/safari` and goes on when it fails | That file fails with the error that names the scroll bars, which is the witness of the check. Then the whole workflow, as in run 2 |
| 2 | The unit's head, without the temporary commit | The witnesses of the eight findings |

**What both runs show on Safari 27.2:**

- `spec/material-x/safari` fails no row.
- `browser/material-x/safari` fails 16 rows: #787's 13 and #365's 3, each with the error that [`failures-by-cause.txt`](checks/failures-by-cause.txt) has.
- The other five projects pass, as on 2026-12-14. The triage didn't run them with the new setting of the scroll bars, so run 1 is their first reading with it.
- No error names a command that needs Playwright, `InvalidStateError`, `StrictSelectorError` or the scroll bars, apart from run 1's temporary step.
- The 18 newly limited rows are skipped, and the 25 rows of #791, the 14 of #792 and `RD-149`'s row of #650 run and pass.

The workflow's result is red because of the 16 rows, so the report compares the failed rows by name and doesn't read the result alone. If the image has Safari 27.3 by then, #787's 13 rows pass, and _"should stay open on Escape when the host’s cancel is prevented"_ fails, which is #787's too.

## When to stop

- **A row fails in Safari for a cause that none of the eight findings has.** Stop, and report it to the architect. This includes the rows that reached `main` after `98a52abcc`, such as #777's of the text field and the select, which no Safari run has read. Don't limit or disable such a row.
- **A project that passed on 2026-12-14 fails with the new setting of the scroll bars.** Stop.
- **The scroll bars still take space after the step.** Stop, under `RD-12` property 10.
- **One exception:** _"should draw the hovered state layer and label in the action’s colours"_ of `rich-tooltip.spec`, in `rtl`, failed once in the triage and then passed 30 times of 30. If it fails alone, record its error and go on.

## The rulings on the feature proof

**Ruled 2026-12-16 by the architect, at `33986a909`,** on the coordinator's task, on the [feature proof](../reviews/safari-triage-1/feature-proof-claude.md) of #806. The [readings](checks/feature-proof-rulings.txt) are the architect's, in Chromium, with the [probes](probes/feature-proof-rulings.txt).

| Finding | Ruling | #806 waits for it |
| --- | --- | --- |
| proof-1 | A Safari project skips a tagged row whatever its own condition. `RD-12` property 5 says so, and #650 r7 has the witness | Yes |
| proof-2 | Both contracts hold. The four rows with a key stay, and each gets a row beside it that opens the menu by a press. #791 r2 | Yes |
| proof-3 | As the review asks: a row that expects no change also shows that its click arrived | Yes |
| proof-4 | `capture()` doesn't cover such a descendant, and its comment says so. #790 r2 | Yes, for the comment |
| proof-5 | #650 r7 no longer names the row. Nothing is owed in the code | No |

### The reasons

- **proof-1.** The gate can't refuse the form: a false `it.skipIf` leaves nothing on the row that an engine of `verify` could read. So the Safari project itself has to skip the row. A `beforeEach` of the setup file that skips each tagged row does it for every form that the review tried, and for `{ skip: false }`. It stays beside the tag's own `skip`, which still skips the rows of today before any hook runs. Alone, the hook would be one mechanism in place of two, but it would change how all 457 rows are skipped, and Safari run 2 wouldn't read that. This replaces the plan's sentence _"Vitest then skips the tagged rows, whatever else their `describe` says"_, which holds for a `describe` and not for a row.
- **proof-2.** #791 property 1 is about a row that needs focus, and a row that reads where focus goes after a press is about what a press does, which is its property 2. #428 and #774 ask for the press. Focus returns after a press exactly where a press focuses a native button, so a comparison with one holds in each engine, and the row isn't limited in Safari. The rows with a key stay, because in Safari they alone read a return.
- **proof-4.** Paint containment makes the frame the containing block of its fixed descendants, and also of an absolute descendant whose containing block was outside the frame. Both move into the picture in the reading. No row is affected. Another way to cut the picture, such as `clip-path`, would have to be read in Safari first, and no row needs it.

### What the implementer owes

1. **The skip of proof-1,** in the setup file of the `browser` and `spec` projects, in Safari alone. The comment in `playwright-commands.ts` that tells a row to take its condition from its `describe` goes, because the rule isn't needed any more. The rows that moved to a `describe` can stay.
   - **Witness, in Chromium with Safari simulated** as the review's [edits](../reviews/safari-triage-1/probes/mutations.txt) do it, and with the hook's own condition on Safari taken as true: each tagged row of the review's [probe](../reviews/safari-triage-1/probes/conditional-tag.browser.test.ts.txt) is skipped, and an untagged row of the same file runs. Without the hook, the four rows with their own condition fail.
   - Without the simulation, no row is newly skipped in Chromium, Firefox or WebKit.
2. **Four rows for proof-2,** for `mx-assist-chip`, `mx-button`, `mx-icon-button` and `mx-split-button`. Each opens the menu by a press and closes it with <kbd>Escape</kbd>. Focus is then in the element exactly when a press focuses a native `<button>` in the same engine, which `pressFocuses` reads.
   - **Witness:** with the review's edit that gives the package's elements no focus at a press, each of the four fails in Chromium. The feature proof's recheck reads `verify` for the other two engines.
3. **The three chip rows of proof-3.** Witness: each fails when `clickCentre` presses nothing.
4. **The comment of `capture()`** says that a descendant positioned against a box outside the frame can be drawn in the picture at a place where the page doesn't draw it.
5. **The status of `RD-12`'s second amendment of 2026-12-16,** and the report.

### Safari

**No Safari run is owed, and the two in reserve stay.** Run 2 read `5db52f674`. The hook does nothing for an untagged row, and each tagged row of today is skipped before it, so run 2 still stands for every row that these points don't change. The four new rows and the three chip rows have no reading in Safari on this head. The first scheduled run after the merge gives it, on a Monday at 05:00 UTC. For the new rows, some parts are read in Safari: a press focuses neither a native button nor an `mx-button`, and a menu that a press on a native button opened leaves focus on the page. A press on the assist chip isn't. If one of these rows fails there, its finding comes back.

**Stop and report to the architect** if the work changes which of today's rows a Safari project skips, or changes the setup file in another way that Safari would run before an untagged row. Then one run of the reserve would be needed.

## The ruling on the recheck

**Ruled 2026-12-16 by the architect, at `200fb5f3b`,** on the coordinator's task, on recheck-1 of the [recheck](../reviews/safari-triage-1/recheck-claude.md) of #806.

**`RD-12` property 5 says that it doesn't cover the two forms, and the code stays as it is.** An `aroundEach` or an automatic fixture that calls a Playwright command, for a tagged row with a condition of its own, runs before the hook that skips the row. The property now names this as its one exception, and its rationale says why it is accepted and when it ends. **#806 doesn't wait for a repair, and no later unit is owed.** #650 r7 stays true: its witness is a row with a condition of its own and without either form.
