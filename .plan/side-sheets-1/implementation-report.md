# `mx-side-sheet` — implementation report

By the implementer, on the coordinator's task for #937, by the steps of the [plan](side-sheets-plan.md#work), under [`repo:RD-221`](../decisions/RD-221.md). The pull request is #1164.

**Status: implemented.** The plan's stopping boundary wasn't reached: no decision changed, and no size limit is passed.

## What there is

- **`useDialogLayer`** has a fourth parameter, `isInPage`. The standard dialog is then a box of the page's layout, and its layer isn't shown. The layer has the class `in-page` from the opening until the closing's motion ends. The hook also changes the variant of an open dialog and keeps an open in-page dialog open through a move. A caller without the parameter gets what it had.
- **`src/side-sheet/`:** the element, its template and its styles. The dialog is a grid with fixed columns, so the content keeps one width while the dialog's width grows, and no element wraps the parts.
- **The overshoot:** the spring moves the docked modal sheet up to 1.5% of its width from the window's edge. A shadow 8px wide in the container's color fills the gap.
- **Documentation, the site's page and V1 to V5,** as the plan lists them.

## Size

Brotli bytes, on the merged tree, by composition:

| Row | `main`'s hook, no sheet | the hook of this unit, no sheet | with the sheet |
| --- | --: | --: | --: |
| `side-sheet/side-sheet` | — | — | 4459, of 5120 |
| `bottom-sheet/bottom-sheet` | 6342 | 6502 | 6502 |
| `dialog/dialog` | 3841 | 3841 | 3841 |
| `complete` | 59717 | 59853 | 60744 |

`complete` grows by 1027 B, of the 1.5 KB that the task allows: 891 B for the sheet and 136 B for the hook. **A page that loads only the bottom sheet carries 160 B** for the in-page dialog and the change of variant, which that sheet doesn't use.

## Witnesses

Each change was made alone and restored. The engine is Chromium where none is named.

| Change | Rows that fail |
| --- | --- |
| the closing left to transitions of `display` and `overlay` | S13, S14 and S18 in Firefox, 17 rows. S13, S14, S15 and S12's slide in WebKit, 15. S13's modal rows, S14, S15 and S12's slide in Chromium, 10 |
| the scrim's color as a literal | S6, the page's `--md-sys-color-scrim` |
| the layer hidden at the close | S13's modal rows, S14 and S18, 12 |
| the dialog shown as a popover at the close | S18, what was opened over the sheet, 3 |
| the content sized by the dialog's current width | S12, 3 |
| the change of variant without the focus put back | S8, 3 |
| the change's native `close` forwarded | S8, and S19's change after the event, 8 |
| `initial` ignored | S11 |
| the initial-focus step removed | **none in Chromium.** In Firefox, S9's first two rows in both variants, and a row of S8, 5 |
| the corners written for LTR alone | S1, RTL |
| the slot as the scroller | S20's first row, both variants |
| the forced-colors edge on the focused dialog too | S17, the ring |
| the standard sheet closed at each disconnection | S21's standard rows, 4 |
| the opening's motion left to run after a move | S21's standard rows, 2 |
| a modal sheet left open after a move | S21's modal rows, 2 |
| the scrim's fade left to run at the change to the modal sheet | S8, to the modal sheet |

- **The first witness** changes the styles in Chromium in more than the closing. The modal dialog's place depends on `:popover-open`, which stops matching at the close, so its rows fail there too.
- **The initial-focus step** has no failing row in Chromium, because the browser's own step focuses the same slotted element. So that witness ran in Firefox, the behavior file only.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/side-sheet`, `tests/bottom-sheet`, `tests/dialog`, `tests/core`, `tests/support`, `tests/forced-colors` and the suites that list elements | Chromium and Node | 2496 pass, 1 skipped |
| after the merge of #1138: `tests/side-sheet`, `tests/forwarded-slots` and `useDialogLayer`'s | Chromium | 384 pass |
| the motion file | Firefox | 30 pass |
| the motion file | WebKit | 30 pass |
| the behavior file | Firefox | 66 pass, 6 skipped |
| the site's rows on components, the roadmap, the home page and the output, on the merged tree | the site's own | 377 pass. 1 timed out under a load average of 37, a search for the Buttons page, and passes alone |

V1 to V5 were looked at as screenshots of a scratch copy, and the stories in Storybook. Format, lint and typecheck pass on the changed files, and so does the check of American spelling. The legacy scan's one finding is a test's listener that calls the host's `showModal()`, which no declarative command can call.

## What the plan didn't foresee

- **An empty forwarded slot (S2)** took room in every element that marks its slots. #1138 repaired the shared marks. It is merged here, and the side sheet is in the list of `tests/forwarded-slots.browser.test.ts`, besides S2's own row.
- **The witness of the initial focus** needs Firefox, as above.
- **The gap of a grid** stays while the sheet is closed, because the empty `auto` track keeps it. S4 asked for the whole layout with a `gap`. It holds in a flex row, and the documentation page says what a grid does.
- **No padding under the content without actions.** The plan's tokens name none, so content that scrolls ends at the sheet's edge.

- **The story's title** is `Containment/Side sheet`, by `repo:RD-258` on `repo/site-categories-1` (#1163), on the coordinator's word during the unit. The bottom sheet's page links to it by that title.

## Not checked

- Firefox and WebKit, but for the two files above. S10 reads the accessibility tree in Chromium alone. The plan asks the feature proof for the three engines.
- A screen reader, a touch device and real Safari.
- `docs-build` and `docs-smoke`, which `verify` runs. The visual rows run on GitHub's runner only.
