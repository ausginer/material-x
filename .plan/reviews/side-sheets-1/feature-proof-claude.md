# Feature proof: `mx-side-sheet` (#937, #1164)

By the reviewer, on the coordinator's task, 2026-12-26.

- **Read at** `3da7ef3fb50f8289ba2f3914c1f6694657f6f6f6`. The base is `main` at `8c5457c5d`.
- **Contract:** [`repo:RD-221`](../../decisions/RD-221.md), `RD-159` property 6, `RD-172` property 7, the titles of `RD-258` (#1163), and the [plan](../../side-sheets-1/side-sheets-plan.md).
- **Outcome: not ready to accept.** Eight findings: five of tier A, two of tier B and one of tier C. `reviewer-1` loses what a person types, and `reviewer-5` fails the merge queue's Firefox job. `reviewer-1` to `reviewer-3` need the architect, because `RD-221` prescribes the mechanism or is silent.
- **The five images are approved.**

## Scope

**Covered:** the element, its template and styles, `useDialogLayer` and what it does for `mx-bottom-sheet`, the rows, the documentation page, the site's entry, and the baselines proposal #1165.

**Not covered:** a screen reader, Safari itself, a touch device, the stories drawn in a browser, the size readings, and the visual rows, which run on CI alone.

## The runs

**CI:** `verify` [51995953536](https://github.com/ausginer/material-x/actions/runs/51995953536), on the reviewed head. `static`, `docs`, `windows` and `measurements` pass. **`chromium` fails** on six rows:

- V1 to V5, _No existing reference screenshot found_, which #1165 supplies;
- the site's SH1 row in `highlight.node.test.ts`, a timeout at 30 s. The unit doesn't change that file, and the same row took 17.6 s in run 51995019586. The whole file ran 1.6 times slower than there, 77 s against 49 s, so I read a slow runner. I didn't reproduce it.

`firefox` and `webkit` don't run on a pull request, so I ran them here.

**Local, one engine at a time, unmutated.** The files are `tests/side-sheet` without the visual file, `tests/bottom-sheet`, `tests/dialog`, `useDialogLayer`'s, and the suites that list elements:

| Engine | Result |
| --- | --- |
| Chromium | 1399 pass, 1 skipped. An earlier run ended with a failure whose name wasn't kept, and I can't say which row it was |
| Firefox | **3 fail**, 1206 pass, 191 skipped: `reviewer-5`'s two rows, each time, and `reviewer-6`'s, once |
| WebKit | 1192 pass, 208 skipped |

**S10 in each engine's own accessibility tree** ([probe](probes/engine-trees.ts.txt), [output](checks/engine-trees.txt)): in Chromium, Firefox and WebKit, both variants are a `dialog` named by the headline, or by the host's `aria-label` instead. While the sheet closes, it isn't exposed.

**`useDialogLayer`:** without `isInPage`, each path does what it did. `mx-bottom-sheet` is the only other element that uses it, and its rows pass in the three engines. `mx-dialog` doesn't use it.

## Findings

### reviewer-1: after a change of variant, the next key replaces the whole text of an `mx-text-field`

**Tier A. Chromium.**

- **Observed:** a person types `abcdef` in an `mx-text-field` in the open sheet, with the caret at 3. The page calls the other method. The field has focus, and its whole text is selected. The next key, `X`, leaves the value `X`. It happens in both directions.
- **Contract:** `RD-221` property 7: focus is _"on the same element afterwards, with a field's caret where it was"_. The documentation page says that _"the caret and the scroll position stay as they are"_.
- **Why it matters:** this is the need that property 7 gives for the change of variant, a person who types while a tablet is turned. They lose what they typed.
- **Evidence:** [`typing`](probes/typing.browser.test.ts.txt) with real keys ([output](checks/probes.txt)). Firefox and WebKit keep the caret. A native `<input>` and `mx-multiline-text-field` keep it in all three.
- **Cause:** Chromium selects the text of an `<input>` that takes focus through its host's `focus()`. A `focus()` of the inner input keeps the caret.
- **The plan is wrong here too:** property 7 prescribes the `focus()` of the event's target, and that can't keep this caret. The plan's probe and S8's row have a native `<input>` alone.
- **Required property:** the caret and the selection of the package's own fields survive the change in every engine, and a row holds it.

### reviewer-2: a change of variant loses focus that is inside a slotted element's shadow tree or an `<iframe>`

**Tier A. All three engines, but for the last case.**

| Focus before the change | After it |
| --- | --- |
| the remove button of an `mx-input-chip` | the chip's primary button |
| the second input of an element with `delegatesFocus` | its first input |
| an input of an element without `delegatesFocus` | the sheet's close button, or outside the sheet at a change to the standard sheet |
| a field in an `<iframe>` | outside the frame: the sheet at a change to modal, nothing at a change to standard |
| Firefox: the scroller of a long text, reached by Tab | the close button, or the page's opener. `PageDown` no longer scrolls the text |

- **Contract:** property 7, _"If focus was in the sheet, it is on the same element afterwards"_, with no exception.
- **Why it matters:** a page's own form element is a usual child of a sheet. After the change, Enter or Space acts on another control.
- **Evidence:** [`variant-change`](probes/variant-change.browser.test.ts.txt) and [`unsaved-and-overshoot`](probes/unsaved-and-overshoot.browser.test.ts.txt) ([output](checks/probes.txt)).
- **For the architect:** the sheet keeps the element that the event names, which is the outermost host. Either the mechanism reaches the element that has focus, or property 7 and the documentation name the cases that it leaves out.

### reviewer-3: a change to the modal sheet covers a dialog that the page has open over the sheet, and the documentation's own example then leaves no way to answer it

**Tier A. All three engines.**

- **Observed:** with the page's code from _Unsaved input_, a person edits a standard sheet and asks to close it, and the page's confirm dialog opens. The window narrows, and the page calls `showModal()`, as _One sheet for each width of the window_ says. The sheet and its scrim now cover the confirm dialog. A press at its _Discard_ button reaches the sheet's scrim instead. The sheet's close button and Escape fire `cancel`, which the page prevents, and its `confirm.showModal()` does nothing, because that dialog is open already. The probe pressed Escape once. By the documentation, a later Escape can close the sheet whatever the page does, and the question then stays open.
- **Contract:** silent. Property 12's fourth item protects what opened after the modal sheet, and its fifth lets an opening cover everything. Neither names a change of variant. `OpenDialogLayer`'s comment says that the dialog is then above everything.
- **Evidence:** [`unsaved-and-overshoot`](probes/unsaved-and-overshoot.browser.test.ts.txt), first case ([output](checks/probes.txt)).
- **For the architect:** what a change to the modal sheet does while a modal dialog is open over the page, and what the documentation tells the page to do.

### reviewer-4: in Chromium, a change to the standard sheet takes focus out of a dialog that is open over the sheet

**Tier A. Chromium.**

- **Observed:** a page's modal dialog is open over the modal sheet, with focus on its button. After `show()`, focus is on `<body>`. For a dialog slotted in the sheet, it goes from the button to the dialog. Firefox and WebKit keep it on the button.
- **Contract:** property 7: with focus outside the sheet, _"a change to the standard sheet leaves it"_.
- **Evidence:** [`variant-change`](probes/variant-change.browser.test.ts.txt), _a page dialog over the sheet at the change_. Mutation m14 changes nothing here, so the hook's own `focus()` and `blur()` aren't the cause.
- **Required property:** focus that is outside the sheet stays where it is.

### reviewer-5: two of the unit's rows fail in Firefox

**Tier B, and it blocks the merge:** the merge queue runs Firefox.

- **Observed:** _should align the buttons at the start, with the literals around them, ltr_ in `side-sheet.spec.browser.test.ts`, for both variants. The space between the buttons reads 8.000015258789062, and the row asks for exactly 8. It failed in every unmutated Firefox run whose output I have, three times ([output](checks/firefox-actions-rows.txt)).
- **The drawing is right.** The difference is the rounding of Firefox's text widths. The implementer ran this file in Chromium alone, and the report says so.
- **Required property:** the row passes in the three engines, and still fails for a space that is one pixel off.

### reviewer-6: a row of the hook fails now and then in Firefox

**Tier B.**

- **Observed:** `useDialogLayer.browser.test.ts`, _a change to the modal dialog › should return focus to the opener and fire one close at a later close, in the same task too_, failed once with no `close` event, in a run of all affected files. It then passed six times alone in Firefox and six in Chromium.
- **I found no lost event:** 150 changes with a `close()` in the same task, in each direction, gave one `close` each time, in 900 repeats in Firefox and 300 each in Chromium and WebKit ([probe](probes/close-after-change.browser.test.ts.txt)).
- **Inferred, not shown:** the row waits one frame for the event and doesn't poll for it, so a slow machine can read it too early. S8's row for the element polls.
- **Required property:** the row tells a late event from a missing one.

### reviewer-7: in forced colors, the overshoot shows the page beside the docked modal sheet

**Tier A, small. Chromium and Firefox.** WebKit wasn't read, because the emulation doesn't run there.

- **Observed:** forced colors remove `box-shadow`, and the shadow is what fills the space at the spring's overshoot. With a 400px sheet the space is 5.9px, and the dimmed page shows in it.
- **Contract:** property 12's second item: _"The spring's overshoot shows no gap between a docked sheet and the window's edge."_
- **Evidence:** [`unsaved-and-overshoot`](probes/unsaved-and-overshoot.browser.test.ts.txt), last case. S12's row reads normal colors alone.
- **Required property:** no gap in forced colors either, or a decision that excepts them.

### reviewer-8: a row doesn't do what its name says, and a mutation survives in Chromium without a reason

**Tier C.**

- **S8's** _should close on Escape as the modal sheet, and not as the standard one_ presses Escape on the standard sheet alone, and closes the modal one by a click on the scrim. Escape after a change to modal does fire `cancel` and `close` in the three engines, by my probe, but no row holds it.
- **m14** removes the hook's `dialog.focus()` and `dialog.blur()` after a change to the standard sheet. Rows fail in Firefox and WebKit, and none in Chromium. Neither the row nor the report says why.

## What holds

By my probes, in the three engines unless a bullet says otherwise:

- a rich text, a `<textarea>` and a native `<input>` keep focus and the caret or selection at a change;
- the change in RTL, docked and detached, leaves the box where it was and runs no animation;
- `close()`, then changes in the same task, give one `close`;
- `show()` on the modal sheet inside another popover's `beforetoggle` changes it and throws nothing;
- an endless animation in the content doesn't hold the closing;
- `moveBefore()` during a closing ends with no box and one `close`, in Chromium and Firefox;
- a change of variant while the sheet is `hidden` keeps it open and fires nothing.

**Not a finding:** a change of variant makes an edited field fire its own `change` and `blur`, and the opener `focus` and `blur`, because the native close moves focus for a moment. Property 7 speaks of the host's events alone.

## Mutations

Each was made alone and restored. The numbers are the rows that fail, without `reviewer-5`'s two in Firefox. The rows are [named here](checks/mutations.txt).

**Repeated in the three engines:**

| # | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| m1 | closing not held: the layer goes at the close | 17 | 17 | 17 |
| m2 | focus not put back at a change | 6 | 4 | 4 |
| m3 | change's native close forwarded | 12 | 11 | 12 |
| m4 | motion left to run at a change | 4 | 5 | 4 |
| m5 | initial focus step removed | 0 | 5 | 4 |
| m6 | standard sheet closed at each disconnection | 6 | 6 | 5 |
| m7 | opening motion left to run after a move | 4 | 5 | 4 |
| m8 | modal sheet left open after a move | 7 | 10 | 7 |
| m9 | closing dialog not inert | 57 | 53 | 51 |
| m10 | closedby not changed with the variant | 1 | 1 | 1 |
| m11 | the slot as the scroller | 10 | 8 | 8 |
| m12 | no overscroll containment | 4 | 2 | 4 |
| m13 | the dialog not inert while it changes its variant | 2 | 6 | 5 |
| m14 | focus not taken from the page after a change to standard | 0 | 2 | 2 |
| m15 | the page's focus not moved at a change to modal | 1 | 1 | 1 |
| m16 | layer shown after the open dialog is touched | 2 | 2 | 2 |
| m17 | no reflow before the other variant opens during a closing | 6 | 7 | 6 |
| m18 | in-page class kept at the other variant | 2 | 2 | 4 |
| m19 | the content sized by the dialog's width | 3 | 3 | 3 |
| m20 | no shadow for the overshoot | 2 | 2 | 2 |
| m21 | the slide written for LTR alone | 3 | 3 | 3 |
| m22 | pointer-events auto on the dialog | 2 | 2 | 2 |
| m23 | the standard sheet over the page | 8 | 8 | 8 |
| m24 | the headline doesn't name the dialog | 3 | 1 | 1 |
| m25 | the edge on the focused dialog in forced colors | 1 | 1 | 0 |
| m26 | initial moves focus | 2 | 2 | 2 |
| m27 | the corners written for LTR alone | 1 | 1 | 1 |

- **m5** survives in Chromium for the reason that the implementer's report gives.
- **m9** fails so many rows because the fixture waits for `inert`.
- **m12** has no wheel row in Firefox, and **m25** no forced-colors row in WebKit, as the rows say.

**Read from the implementer's record:** the closing left to transitions of `display` and `overlay`, which ran in the three engines; the scrim's color as a literal; the layer hidden at the close, which m1 covers; and the dialog shown as a popover at the close.

## The images

**The `baselines` pass approves all five images of #1165,** recorded at `68637ade9` and held in `07ebf2152`. It read V1 to V5 against `components/side-sheets`, and against the pages of the buttons, the icon buttons and the divider for the parts that each image draws. I opened the five images myself and found no defect. After `68637ade9` only the story's title, two links and records changed.

Its notes hold nothing: the actions take 80px with 40px buttons, by the page's own 16px and 24px; no image has a back button in RTL, a focus ring or a detached standard sheet, and the plan asks for none.

## Next

The architect answers `reviewer-1`, `reviewer-2` and `reviewer-3`. The implementer repairs the others. `verify` has to pass on the repaired head, with #1165 merged.
