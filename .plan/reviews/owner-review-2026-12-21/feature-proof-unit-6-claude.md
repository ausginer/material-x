# Unit 6 of the owner's review, the select, the dialog and the shared hooks: feature proof

**Files read at `d80bf83bd`,** the head of `material-x/select-hooks-1` (#996), in slot k. The unit's diff is `be900149d..d80bf83bd`. Written by the reviewer on 2026-12-23, on the coordinator's task.

**Governing records:** [`repo:RD-205`](../../decisions/RD-205.md), [`RD-206`](../../decisions/RD-206.md), [`RD-207`](../../decisions/RD-207.md) properties 1 to 3, and the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-6-the-select-the-dialog-and-the-shared-hooks)'s unit 6. The implementer's record is [`unit-6.md`](../../owner-review-2026-12-21/unit-6.md).

**Verdict: accepted at `d80bf83bd`.** The properties that the unit implements hold in the three engines, and the only difference of behaviour that I found is the intended one. `verify` passed on this head. One finding of tier C doesn't block the unit, and one of tier A is a defect that `main` has too.

**No hook's interface needs a change,** so unit 7 can use them as they are.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: five parts of the select have no row that fails without them | C | the implementer |
| `reviewer-2`: a select that leaves the document while its menu is open stays announced as expanded | A, older than the unit | the architect, as an issue |

## Findings

### Five parts of the select have no row: `reviewer-1`, tier C

- **Contract.** `RD-205` property 8: nothing that a page can observe changes. The unit writes these parts again, and its rows are what holds them from now on.
- **Current behavior.** The code is right in each case. But each of these mutations passes every row that I ran with it, in the three engines:
  - **`Alt+Space` in the open menu no longer chooses** (`x1`). This is the prototype's fault that the implementer avoided, and he says that no row reads it.
  - **Other keys with `Alt` act as they do without it:** `Home`, `End` and a character open the closed menu (`x16`), and the arrows, the page keys and a character move in the open one (`x17`).
  - **A key with `Meta` is handled** (`x13`). The rows read `Ctrl` alone.
  - **The select ignores a later change of its `label` slot** (`x9`). The same mutation of the `support` slot fails two rows.
  - **The select doesn't write its form value again after a restore** (`x2`). The row of #214 for `mx-select` passes without the hook, while the same mutation of the checkbox, the radio, the switch and the switch buttons fails their rows.
- **Why it is a problem.** #418 changes the select next, and the first of these faults was already in a prototype that passed every test.
- **Limits.** The unit removed no row, so the gaps are older than it. I didn't run these mutations on `main`'s source.
- **Required property.** A row fails for each of the five.

### A select that leaves the document while open stays announced as expanded: `reviewer-2`, tier A, older than the unit

- **Current behavior.** A page moves a select to another parent while its menu is open. The menu closes, and the select keeps `aria-expanded="true"`, `:state(open)` and its active option until it is opened and closed again. This is so in Firefox and WebKit. In Chromium the focused select loses its focus first, which closes the menu properly. There I reached the state only with scripted events, on a select that was open without focus.
- **Contract.** The component documents `:state(open)` as _"The menu is open"_.
- **Why it is a problem.** A screen reader says that a closed select is expanded, and a page's style for the open state stays.
- **Evidence.** Section 3 of the [readings](checks/unit-6-readings.txt). `main`'s source gives the same states, so the unit doesn't cause it and it doesn't block the unit.
- **Required property.** The select's states and ARIA say that the menu is closed whenever it is.

## Is there any other difference of behaviour?

**None that I found.** A [probe](probes/unit-6-compare.browser.test.ts.txt) runs the same random actions on `main`'s source and on the unit's, and compares the state after each. The actions are keys, presses, changes of the options, the slots, the attributes and the connection, form resets and restores.

- **The select:** 400 sequences of 50 actions in each engine. No state differs while the select is in the document. The 774 that differ are its name or its description while it is out of it, which is `RD-207` property 3. As a control, the `x1` mutation of the unit's source changes the trace.
- **The dialog:** 100 sequences of 30 actions. Once the microtasks have run, a state differs only out of the document. A dialog that was never connected now has the headline as its name.

**The pull request's _"at once"_ is not exact for the dialog.** The headline's name goes or returns at once, but the page's own `aria-label` still reaches the inner dialog a microtask later, through `useARIA`, as `RD-207` property 5 leaves it. For that microtask the dialog has no name. Nothing is drawn or announced in between, so it isn't a finding.

## The implementer's points

- **`Alt+Space` stays, and that is right.** `main` chooses the active option with it, by a real key press in each engine, and so does the unit. The plan calls the unit a refactoring, so the prototype's difference was a fault. The missing row is in `reviewer-1`. The documentation's key table doesn't name the key, before the unit or after it.
- **The clean-up that he kept is needed.** The withdrawal takes the option's own states back, and nothing else clears the combobox's active descendant. Without it the new row fails in the three engines (`m1`). The plan's sentence was wrong on this point.
- **The wider hooks are within `RD-205` property 3.** Each function that `useSelection` adds has a caller: `getLabel` the typeahead, and `giveTo` the active descendant in the constructor. `useSlottedReferences` also takes the tooltip's text, which came with `repo:RD-223` after the plan.
- **The `tabs-reduced-motion` row isn't the unit's.** The tabs import none of the files that the unit changes, and his [readings](../../owner-review-2026-12-21/checks/unit-4-tabs-flake.txt) have the failure before unit 4. It passed in my run and in `verify`.

## The properties

| Property | Reading |
| --- | --- |
| `RD-205` 1 to 4, the constructor and the files | **Holds** for `mx-select`, by reading. Its constructor has no listener and no `use` |
| `RD-205` 5, `useFormStateRestore` | **Holds** in the select, `SwitchCore.ts` and `CheckableCore.ts` (`x3`, `x4`). Only the select's use has no row |
| `RD-205` 6, a default attribute | **Holds** in its four places (`m8`, `x18`, `x19`) |
| `RD-205` 8, nothing else changes | **Holds** (the probe) |
| `RD-206`, second names | **Holds** in `select.ts` and its hooks, by reading. The one kept state, `pressedOpen`, has its reason |
| `RD-207` 1, `observedAttributes` | **Holds** (`m2` to `m5`, `m7`) |
| `RD-207` 2, the manifest | **Holds** (`m6`). `custom-elements.json` is the same file, byte for byte, from `main`'s source and from the unit's |
| `RD-207` 3, out of the document | **Holds** (the rows, the probe) |

- **The rows owed are there,** and the test title has its new text.
- **The three decisions say what #996 implements.**
- **The sizes** agree with the implementer's figures at the precision that `size-limit` prints, `complete` at 56.6 kB included. I didn't measure the base again.

## What ran

- **`verify` on `d80bf83bd`,** run [51306318761](https://github.com/ausginer/material-x/actions/runs/51306318761), a full run: every job passed. I read the affected files' pass in Firefox and WebKit from it, and the visual rows.
- **Chromium, unmutated:** 85 files that test the changed source, 4444 rows passed and 9 skipped.
- **Firefox and WebKit, unmutated,** as a control for the mutations: 10 files each, all passing.
- **Mutations repeated in the three engines:** the implementer's `m1` to `m5`, `m7` and `m8`, and mine that survived in Chromium, `x1`, `x2`, `x8`, `x9`, `x11`, `x13`, `x16` and `x17`. `m6` ran again in Node, where its row is.
- **Mutations read from his record:** none.
- **Mine in Chromium alone:** `x3` to `x7`, `x10`, `x12`, `x14`, `x15` and `x18` to `x22`. Each fails a row.
- **Two survivors aren't findings.** `x8`, the close of a disabled select, fails its rows in Firefox and WebKit, and the rows say why Chromium can't show it. `x11`, the name written at the connection, is written again by the `slotchange` that follows.
- **Baselines:** the branch has no proposal, and the visual rows pass on the committed images, so there was nothing to inspect.
- **Not run:** the rest of the suite locally, which `verify` ran.

The [readings](checks/unit-6-readings.txt) have each mutation and its rows, and the [second probe](probes/unit-6-cases.browser.test.ts.txt) reads the real key and the moved select.
