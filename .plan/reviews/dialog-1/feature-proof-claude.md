# #664's feature proof: `mx-dialog`

The reviewer reads PR #664 (`Fixes #659`) on `material-x/dialog-1` at **`c7d31535c`**, in slot e. The packages were rebuilt there with `aube exec nx run-many -t build`. The review reads against [`repo:RD-151`](../../decisions/RD-151.md) with its two amendments, decisions at `c7d31535c`, and the [plan](../../dialog-1/dialog-plan.md)'s rows D1 to D20 and V1 to V8 and their witnesses. The implementer's record is [`dialog-report.md`](../../dialog-1/dialog-report.md).

**Verdict: not accepted at `c7d31535c`.**

- `verify` 48305405379 failed on that head:
  - in Firefox and WebKit, on rows of the unit's files (`reviewer-1`, `reviewer-2`);
  - in Chromium, on the eight V rows, whose baselines proposal #665 hasn't merged.
- `reviewer-3` and `reviewer-4` are behaviour that the rows don't hold.
- `reviewer-5` holds one of the eight proposed baselines.
- Property 7's name holds in the three engines' own trees, so the axe listing stays as the second amendment says.

## Scope

- **Read:**
  - `src/dialog/` (`dialog.ts`, the template, the sheet);
  - the unit's test files and the suites that it changes;
  - `verify`'s three engine jobs;
  - the baselines proposal.
- **Run locally:**
  - the affected files unmutated in Chromium;
  - mutations in Firefox and WebKit, and three of the review's own in the three engines;
  - probes of the accessibility trees, of the fade and of two edges in the three engines;
  - the CI failures again, in their engines, those files only.
- **Not read:** the documentation page and the stories, beyond the size of the change. The implementer's size reading is taken as recorded ([`checks/size.txt`](../../dialog-1/checks/size.txt)): 3832 B Brotli, which is under the 4 KB line, with no ceiling (`repo:RD-24`).

## Chromium, unmutated

The affected files pass in Chromium:

- `tests/dialog/dialog.browser.test.ts`, `dialog-motion.browser.test.ts`, `dialog.spec.browser.test.ts`, `axe.browser.test.ts`, `core/hidden.browser.test.ts`, `reduced-motion.browser.test.ts` and `traits-baseline.browser.test.ts`: 568 rows across 7 files;
- the node project: 571 rows.

The visual rows are CI's.

## Firefox and WebKit, from `verify` 48305405379

| File | `firefox` 148308894671 | `webkit` 148308894577 |
| --- | --- | --- |
| `dialog.browser.test.ts` | 50, 4 skipped, pass | 50, 3 skipped, pass |
| `dialog.spec.browser.test.ts` | 47, **9 failed** (`reviewer-2`) | 47, 2 skipped, pass |
| `dialog-motion.browser.test.ts` | 4, **1 failed**, 1 skipped (`reviewer-1`) | 4, **3 failed**, 1 skipped (`reviewer-1`) |
| `reduced-motion.browser.test.ts` | 67, pass | 67, **1 failed**: _mx-fab extended, closed_ (below) |
| `core/hidden.browser.test.ts` | 265, pass | 265, pass |
| `traits-baseline.browser.test.ts` | pass | pass |
| `axe.browser.test.ts` | skipped, Chromium only | skipped, Chromium only |

- **The fab row in WebKit isn't this unit's.** _"should take no time for mx-fab extended, closed's motion"_ failed on its reading without reduced motion: _"expected [ false ] to include true"_. The unit doesn't change the FAB. The row runs before the dialog's rows in the file's order. It passed 6 of 6 times in WebKit locally: once in the file's full run and 5 times alone. It is the open #655's stale media result in WebKit.
- **`chromium` 148308894695** fails the eight V rows with _"No existing reference screenshot found"_, and nothing else: 11106 rows pass.

## The accessibility trees: property 7 holds in each engine

[`probes/dialog-names.ts`](probes/dialog-names.ts) opens one dialog per page and reads each engine's own tree: Chromium's through CDP, WebKit's through `DOM.getAccessibilityPropertiesForNode`, and Firefox's through Marionette's `nsIAccessible` ([`checks/dialog-names.txt`](checks/dialog-names.txt)). In Chromium 158, WebKit 27.2 and Firefox 159:

- the dialog is named by the slotted `<h2>`'s text, _"Discard draft?"_, and the heading keeps its role;
- a host `aria-label` names it instead;
- a slotted `<span>` headline names it too;
- the full-screen dialog is named by its headline;
- with `aria-label` removed after opening, the headline names it again;
- a headline whose text changes after opening gives the new name;
- with no headline and no `aria-label`, it has no name.

With `alert`, Chromium and WebKit give the role `alertdialog`. Firefox gives `dialog`, with `xml-roles` `alertdialog`, which is how Firefox exposes that role. Chromium and Firefox describe it by the content, _"Your changes will be lost."_. WebKit's protocol returns no description to read.

So no engine leaves the dialog unnamed, and the second amendment's condition for reconsidering the axe listing isn't met.

## Initial focus, light dismiss, and D4's Firefox skip

- **Initial focus (Q1, D12).** `dialog.browser.test.ts` passes in each engine's job, so D12's cases hold in the three engines. The implementer's mutation, the step removed, fails 2 rows in Chromium and 4 in Firefox and in WebKit, as the plan says. The review's mutation of the step, `focuses()` always `true`, is in the table below.
- **Light dismiss (D20).** D20 passes in each engine's job. With the host's `closedby` not given to the dialog, 4 rows fail in Firefox and in WebKit, as in Chromium. With the host's `cancel` not forwarded, D13's and D20's prevented rows fail in the three engines.
- **D4's Firefox skip.** The page row is `it.skipIf(server.browser === 'firefox')`. Its comment states the two readings that the second amendment allowed it on, and the mechanism row runs in every engine. With `overscroll-behavior` removed, the page row and the mechanism row fail in WebKit, and the mechanism row fails in Firefox (the implementer's record).

## Mutations

[`probes/mutate.py`](probes/mutate.py), one engine at a time, the source restored after each ([`checks/mutations.txt`](checks/mutations.txt)).

| Mutation | Firefox | WebKit | Chromium |
| --- | --- | --- | --- |
| the `returnValue` reset removed | the record: D11, D20 | D11 _""_ after `showModal()`, D20 _""_ after a click on the scrim | survives, as the plan says: Chromium resets it itself |
| the template's `closedby` as `any` | D5 _without closedby_ | D5 _without closedby_ | the record |
| the host's `closedby` not given to the dialog | D20: 4 rows | D20: 4 rows | the record |
| the host's `cancel` not forwarded | D13 prevented on Escape and on `requestClose()`, D20 prevented | the same 3 rows | the record |
| `overscroll-behavior` removed | the record: the mechanism row | D4's page row and mechanism row | the record |
| `show()` in place of `showModal()` | D11 _modal_, _a page button takes no focus_ | the same 2 rows | the record |
| the on-scroll state removed | D8 | D8 | the record |
| the `close` slot drawn in the basic layout | D10 | D10 | the record |
| the slotted heading's rule removed | D2's headline type, LTR and RTL. Three action rows also fail, and they fail unmutated too (`reviewer-2`) | D2's headline type, LTR and RTL | the record |
| no `aria-labelledby` to the headline (the review's) | D16 _the headline slot as its name_ | the same | that row, and the tree's two rows |
| no `alertdialog` role (the review's) | D16 _alertdialog with alert_ | the same | that row, and the tree's _alertdialog_ row |
| `focuses()` always `true` (the review's) | D12 _a paragraph_, _the `<form>`_ | the same | D12 _the `<form>`_ |

No mutation survived in an engine where its row runs, and no row caught one in one engine and missed it in another without a reason that the row states. The `returnValue` reset is the plan's Firefox and WebKit witness, because Chromium resets `returnValue` itself. `focuses()` always `true` leaves Chromium's own initial focus in place, so it fails one row there, and its two rows fail in the engines that don't focus slotted content.

**Read from the implementer's Chromium record** ([output](../../dialog-1/checks/witnesses/output.txt)): every mutation of the plan's list in Chromium; the initial-focus step in the three engines; the `returnValue` reset and the `overscroll-behavior` mechanism in Firefox. Every one failed the rows that the plan names.

## Findings

### reviewer-1: D18's rows fail in Firefox and WebKit

**Tier B.** An instrument that the gate relies on is unsound in two engines, and `verify` fails on it.

- **Observed:**
  - in both engines, the closing row expects four transitions: the dialog's and the backdrop's opacity, `display` and `overlay`. Firefox and WebKit run none ([`checks/fade-probe.txt`](checks/fade-probe.txt)): right after `close()`, the dialog's `getAnimations()` is empty, and it is no longer drawn, with `checkVisibility()` false. Property 11 says _"Where an engine doesn't transition `overlay`, the dialog leaves at once"_, and the plan's _Readings_ say that Firefox and WebKit don't.
  - In WebKit, the opening row and the reduced-motion row also fail, although the fade runs. Both opacity transitions run for 212 ms on the dialog. Their failures:
    - the backdrop's `KeyframeEffect.pseudoElement` reads `""`, not `::backdrop`, so the row's target is `""`;
    - WebKit serializes the `linear()` easing to two decimals, `linear(0.00 0%, 0.00 0.781%, 0.01 1.563%, …)`. The row compares it with the computed `transition-timing-function`, which has four.
- **Evidence:**
  - `verify`'s `firefox` job: 1 failed row of `dialog-motion.browser.test.ts`. Its `webkit` job: 3 failed rows of that file, the same as the local WebKit run.
  - The fade probe, [`probes/fade.browser.test.ts.txt`](probes/fade.browser.test.ts.txt), in the three engines.
- **Required property:** D18's rows hold property 11 in each engine that they run in:
  - the opening fade of the dialog and of its backdrop, with its duration and easing;
  - in Chromium, the exit's fade, `display` and `overlay`;
  - in an engine that doesn't transition `overlay`, a dialog that leaves at once.

  Each comparison reads what that engine reports for the same fade.

### reviewer-2: nine spec rows of D2, D3 and D7 fail in Firefox on sub-pixel positions

**Tier B.** The rows can't pass in one of the gate's engines, although the layout holds there.

- **Observed:** in `verify`'s `firefox` job, the rows compare layout positions for exact equality, and Firefox's layout returns fractions:
  - D2's actions: `255.99996948242188` and `7.99993896484375` for 256 and 8, and `536.0000305175781` for 536;
  - D2's RTL headline start: `23.999984741210938` for 24;
  - D3's centres: `639.9916381835938` and `640.0083618164062` for 640;
  - D7's action end: `12.000015258789062` for 12, and D7's RTL headline start: `56.00001525878906` for 56 and `24.000015258789062` for 24.

  Every difference is under 0.01px.

- **Evidence:** `verify` 48305405379, job 148308894671, the 9 failed rows of `dialog.spec.browser.test.ts`. The same file passes in Chromium and WebKit.
- **Required property:** each of D2's, D3's and D7's spec rows passes in each engine whose layout meets the measurement. A difference that no engine draws doesn't fail a row.

### reviewer-3: a scrolled full-screen dialog that opens again draws its header at rest over scrolled content

**Tier A.**

- **Observed:** the `close` listener clears the state `scrolled`, and the state is set again only by the content's next `scroll` event. The content keeps its scroll position across a closing and an opening. In the three engines, a full-screen dialog is opened, its content scrolled to 200px, then closed and opened again. Its content reads `scrollTop` 200, the host doesn't match `:state(scrolled)`, and the header's `::before` is `rgb(249, 250, 239)`, its resting `header.container.color`.
- **Contract:** `RD-151` property 10: the header _"takes `header.on-scroll.container.color` and `.elevation` while the content is scrolled from its start"_. D8 reads one opening only.
- **Evidence:** [`probes/edges.browser.test.ts.txt`](probes/edges.browser.test.ts.txt), _scrolled state on reopening_ ([`checks/edges.txt`](checks/edges.txt)).
- **Required property:** each time the dialog opens, the header's state matches the content's scroll position. A row reads it after an opening on scrolled content.

### reviewer-4: `showModal()` on an open dialog moves focus and resets `returnValue`

**Tier A.**

- **Observed:** in the three engines, an open basic dialog has its second action focused and `returnValue` set to `"kept"`. A second `showModal()` throws nothing, moves focus to the first action, and reads `returnValue` as `""`. A native `<dialog>` in the same state keeps the focus on its second button, and keeps `returnValue` `"kept"` ([`checks/edges.txt`](checks/edges.txt), _second showModal()_).
- **Contract:**
  - property 5 says what _opening_ focuses, and this call opens nothing;
  - property 4 says that _"`showModal()` sets it to `""` first"_, which the reset follows to the letter;
  - property 2 makes the element a native modal `<dialog>`, whose `showModal()` on an open modal dialog does nothing.

  Whether property 4's reset applies to a call that doesn't open is the architect's to state. The focus move contradicts property 5 either way.

- **Required property:** `showModal()` on an open dialog moves no focus. `returnValue` follows what the architect states.

### reviewer-5: baseline V5 records a hovered text field

**Tier B.** A proposed baseline records a state that its row doesn't name.

- **Observed:** in proposal #665's `dialog-full-screen-scrolled-chromium-linux.png`, the second _Location_ field, at x 24 to 388 and y 476 to 531, has a darker fill than every other field: a hover state layer. The reviewer viewed the image, and V4's image has no such field. The row scrolls with `userEvent.wheel(content, …)`, which moves the pointer to the content's centre first. At 412×915, the content runs from y 56 to 915, so its centre, about y 485, is on that field.
- **Contract:** the plan's V5 is _"V4 with its content scrolled, the header in its on-scroll colour"_. It names no field state, and a change of the text field's hover would fail the dialog's baseline.
- **Required property:** V5's image shows the fields at rest, as V4's do.

## The baselines pass

The `baselines` pass read proposal #665 (base `material-x/dialog-1`, recorded at `c7d31535c`, images in `8c43a5e47`). It read the images against the plan's V rows, the visual test and `m3-spec/pages/components/dialogs.md`'s tokens and measurements, without that page's redline images.

- It approves V1, V2, V3, V4, V6, V7 and V8, within that scope.
- It holds V5, which is `reviewer-5` above.
- On V7 it notes, without a defect, that in forced colors the dialog is set apart from the page only by its edge, as RD-151 property 10 asks.

The owner accepts the baselines.

## Not established

- WebKit's description of the alert dialog, because its protocol gives none.
- The Safari run, which is weekly and outside this unit.

## Open

- `reviewer-1` to `reviewer-5` return to the implementer. `reviewer-4`'s `returnValue` half waits on the architect's reading of property 4.
- `verify` passes only when `reviewer-1` and `reviewer-2` are repaired and #665's images have merged. `reviewer-5` holds V5 among them.
