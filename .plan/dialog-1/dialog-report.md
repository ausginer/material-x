# `mx-dialog` — implementation report

**Implemented on `material-x/dialog-1`, on the coordinator's task for #659, from the [plan](dialog-plan.md) and [`repo:RD-151`](../decisions/RD-151.md) at `810c76a8e`, to `e50b7ac58`.** Written by the implementer on 2026-12-09.

**The unit first stopped at the plan's [stopping boundary](dialog-plan.md#stopping-boundary),** at `da332ac42`: D4's page row needed an engine condition that the boundary didn't list. The architect's rulings at `e785c4e77`, which amend `RD-151` and the plan, settle the points listed [below](#for-the-architect), and are merged.

## Outcome

- **The element:** `packages/material-x/src/dialog/` — `dialog.ts`, `dialog.tpl.html`, `styles/tokens.ts` (`dialogTokens`, `fullScreenDialogTokens`), `styles/main.css.ts` and `styles/main.styles.css`, `dialog.mdx` and `dialog.stories.tsx`. It is an entry of `files.json` and of `package.json`'s `files` and exports, typed in `react.ts`, and listed in `preflight-restore.css`.
- **The rows:** `packages/material-x/tests/dialog/` —
  - `dialog.browser.test.ts`: D4, D5's clicks, D10 to D17 and D20, with the Chromium tree rows of D16;
  - `dialog-motion.browser.test.ts`: D18, with its Chromium exit row;
  - `dialog.spec.browser.test.ts`: D1 to D3, D5's colour, D6 to D9 and D19;
  - `dialog.visual.browser.test.ts`: V1 to V8, with no baselines;
  - `dialog.fixtures.ts`: the fixtures that the files share.
- **The suites that list elements:**
  - the bridge's registry, `dialog` and `full-screen-dialog` in `tests/support/visual-contracts.node.ts`, with rows in its test;
  - `axe.browser.test.ts`: the dialog open basic, as an alert dialog with an icon, and full-screen;
  - `core/hidden.browser.test.ts`, which opens the dialog before its rows, as it opens the search view;
  - `reduced-motion.browser.test.ts`: the opening, in both layouts;
  - `traits-baseline.browser.test.ts`, with `DialogLike` and its snapshot;
  - `private-properties.browser.test.ts`, which the dialog passes with an `@layer` of its unset properties, as the card's sheet has.
  - `preflight-restore`, `package-entries` and `manifest-exports` read `files.json`. `press-target` takes no row, because the dialog has no press target.

## Choices the plan left to the implementer

- **The template places the slots** in one `<dialog>`, which is a flex column in the basic layout and a grid in the full-screen layout: the close button, the headline and the actions share the header's row, over the content's. The header's box is the dialog's `::before`, under the header's slots and over the content, so the content scrolls under the header.
- **The layout properties are the closed dialog's too.** Only `display` is declared on `[open]`. With `flex-direction` on `[open]`, the closing dialog laid out as a row partway through its exit, which D18's Chromium exit row caught.
- **The header observes the content's scrolling** through the content slot's `scroll` event, which sets the custom state `scrolled` while the slot is scrolled from its start. Each opening reads the slot's position again.
- **The scrim literal isn't shared** with the search view's: each package names `0.32` with its own reason, and each row cites it.
- **The close slot is the close button's 48px target,** 4px from the start edge, with its content centred. A slotted 40px `mx-icon-button` puts its icon 16px from the edge. The target's size is a named literal, `header.close.target-size`, beside the other measurements of figure `specs-4`.
- **Initial focus** is the dialog's own step after `showModal()`: the slotted element with `autofocus`, else the first slotted element whose `focus()` takes focus, in the template's order, else the dialog.

## For the architect

Each point is settled by the rulings at `e785c4e77`, as its last sentence says.

1. **D4's page row needs an engine condition (the boundary).** In Firefox, the row can't show `overscroll-behavior: contain`:
   - Under Vitest, which runs a test in an iframe, Firefox passes the wheel from a scroller at its end to the page from the second turn on, with `contain`. This holds for a plain light-DOM scroller with `contain` in a plain `<dialog>` too: the page scrolled 0, 300, 600 and 900px over four turns, for `mx-dialog` and for the plain scroller alike. Chromium and WebKit read 0 throughout.
   - Run by Playwright alone, Firefox doesn't pass the wheel to the page with `contain` or without it, in the top document or in an iframe ([probe](probes/overscroll.ts), [output](checks/overscroll.txt)), so it can't tell them apart either. Chromium and WebKit pass it on without `contain` and not with it.

   The row is `it.skipIf(server.browser === 'firefox')`, and its comment states both readings. D4's other rows run in every engine, and a mechanism row, _should contain the content's scrolling_, reads the content's computed `overscroll-behavior-block` in every engine. **Ruled:** the skip is allowed as an instrument limit (`repo:RD-12` property 5), and the boundary names it.

2. **D7's icon colour departs from `RD-151` property 9.** D7 says that a slotted `mx-icon-button`'s icon takes `header.icon.color`. Property 9 says that the slotted buttons draw their own, and the icon button draws its icon in its standard colour, `on-surface-variant`. `header.icon.color` is `on-surface`. The close slot gives `header.icon.color` and `.size` to what inherits them, a slotted `mx-icon`, as the top app bar's slots do. D7's colour and size row observes a slotted `mx-icon`. The icon button's position row observes the button. **Ruled:** D7 follows the implementation.

3. **D2's headline type needs a rule on a slotted element.** A slotted `<h2>` keeps the browser's margins, size and weight. Like the top app bar, the sheet gives a slotted heading `margin: 0; font: inherit`, through `.headline::slotted(:is(h1, h2, h3, h4, h5, h6))`. Property 9 said that the dialog styles no slotted element. **Ruled:** property 9 allows the rule, and a witness fails D2 without it.

4. **axe reads no name for the alert dialog.** axe's `aria-dialog-name` checks only an explicit role, so it checks `alert`'s `alertdialog` and not the basic dialog. It reads the text of the `<slot>` that `aria-labelledby` references, and not the headline slotted into it. Chromium's tree names the dialog by the headline (D16). `axe.browser.test.ts` lists the violation with the owner `repo:RD-151`. **Ruled:** property 7 names it, and the listing stays.

5. **The template's `closedby` witness fails one row of D5, not two.** With the template's `closedby` as `any`, the row without the attribute fails. The row with `closedby="closerequest"` passes, because the host's value is given to the dialog. **Ruled:** the plan's witness names that row.

## Verification, in Chromium

On `e50b7ac58`, with the packages rebuilt (`aube exec nx run-many -t build`):

- `just typecheck`: clean. `just fmt`, `lint-fix`, `fmt`, `lint` on every changed file: no error.
- `vitest run --project browser`: 3519 passed, 12 skipped. `--project spec`: 3248 passed, 1 skipped. `--project node`: 571 passed.
- `tests/dialog/dialog.browser.test.ts` also ran in Firefox (45 passed, 4 skipped) and WebKit (46 passed, 3 skipped), because D11 and D12 show their properties there.
- **The visual rows need eight new baselines,** which change none: `dialog-basic`, `dialog-basic-icon`, `dialog-basic-rtl`, `dialog-full-screen`, `dialog-full-screen-scrolled`, `dialog-basic-over-full-screen`, `dialog-basic-forced-colors` and `dialog-full-screen-scrolled-forced-colors`. They come through the owner's proposal flow. The rows ran once locally, which the vitest config reserves for CI, and the images that run wrote were looked at and deleted. The full-screen rows capture the dialog element, which fills the window past the frame's margins.

### Witnesses

Each mutation of the plan's list, applied and run by [`checks/witnesses/mutate.py`](checks/witnesses/mutate.py), fails the rows named, and the source is restored ([output](checks/witnesses/output.txt)).

| Mutation | Engine | Failing rows |
| --- | --- | --- |
| the initial-focus step removed | Chromium | D12 _the slotted `<form>`_, _autofocus_ |
| the initial-focus step removed | Firefox, WebKit | D12 _a paragraph_, _the close button_, _the `<form>`_, _autofocus_ |
| the reset of `returnValue` removed | Firefox | D11 _"" after `showModal()`_, D20 _"" after a click on the scrim_ |
| the template's `closedby` as `any` | Chromium | D5 _without closedby_ |
| the host's `closedby` not given to the dialog | Chromium | D20 _cancel, then close_, _focus_, _prevented_, _set on an open dialog_ |
| the host's `cancel` not forwarded | Chromium | D13 _prevented_ for Escape and `requestClose()`, D20 _prevented_ |
| `overscroll-behavior` removed from the content | Chromium | D4 _the page in place_, _contain the content's scrolling_ |
| `overscroll-behavior` removed from the content | Firefox | D4 _contain the content's scrolling_ |
| the slotted heading's rule removed | Chromium | D2 _the headline's type_, LTR and RTL |
| `show()` in place of `showModal()` | Chromium | D11 _modal_, _a page button takes no focus_ |
| the on-scroll state removed | Chromium | D8 |
| the `close` slot drawn in the basic layout | Chromium | D10 _no close button in a basic dialog_ |
| `overlay` removed from the exit's transitions | Chromium | D18 _drawn at its place partway through its exit_ |

## Size

Brotli, by composition ([`checks/size.txt`](checks/size.txt)): `dialog/dialog` 3832 B. `complete` reads 46815 B, against 45676 B without the dialog, so the dialog adds 1139 B to `complete`. No limit applies before the first release (`repo:RD-24`), and the reading is under the boundary's 4 KB. The search view reads 4235 B on the same build, against the 2562 B that the plan cites from its report.

## Remediation of #664's feature proof

**On the [feature proof](../reviews/dialog-1/feature-proof-claude.md) at `c7d31535c`, from `5ea4857b3`, with `RD-151`'s third amendment.** In slot e, on 2026-12-09.

- **`reviewer-1`, D18 in Firefox and WebKit.** `dialog-motion.browser.test.ts` reads what each engine reports for the same fade:
  - the expected easing is the token's, as a `KeyframeEffect` serializes it, because WebKit's animations round a `linear()` stop to two decimals and its computed style doesn't;
  - WebKit's backdrop effect, whose `pseudoElement` is `""`, reads as `::backdrop`;
  - the closing row with its four transitions runs where the engine transitions `overlay`, `CSS.supports('overlay', 'auto')`. Elsewhere a new row reads that the dialog leaves at once, with no transition and `checkVisibility()` false, as property 11 says. The Chromium exit row takes the same condition.
- **`reviewer-2`, nine spec rows in Firefox.** D2's, D3's and D7's positions compare within 0.05px (`expect.closeTo(value, 1)`), a difference that no engine draws.
- **`reviewer-3`, the header on reopening.** `showModal()` sets `scrolled` from the content's `scrollTop` after it opens the dialog, and closing no longer clears it. D8 has a row that opens the dialog again over content still scrolled.
- **`reviewer-4`, a second `showModal()`.** `showModal()` on an open dialog returns at once, so focus and `returnValue` stay, as the third amendment says. D11 has the plan's row of a second call.
- **`reviewer-5`, V5's hovered field.** `userEvent.wheel` leaves the pointer at the content's centre, over a field. V5 then moves the pointer to the headline, and settles the dialog's animations again. V8 shares the step. A Chromium probe read one field matching `:hover` after the wheel and none after the move. The images are the coordinator's to propose again.

**Verification.**

- Chromium: `dialog.browser.test.ts`, `dialog.spec.browser.test.ts` and `dialog-motion.browser.test.ts`, 103 passed and 1 skipped. Firefox: 98 passed and 6 skipped. WebKit: 97 passed and 7 skipped. The three files ran in the three engines because `reviewer-1` and `reviewer-2` show only in Firefox and WebKit, and `reviewer-3` and `reviewer-4` in all three.
- **Witnesses** ([output](checks/witnesses/remediation.txt), [script](checks/witnesses/remediation-mutate.py)): with the early return removed, D11's row of a second call fails in the three engines. With the read at opening removed and the clear at close restored, D8's row of an opening over scrolled content fails in the three engines. Each fails that row only.
- `just fmt`, `lint-fix`, `fmt`, `lint` on the five changed files: no error. `just typecheck`: clean.
- **Size:** `dialog/dialog` reads 3844 B Brotli, 12 B more than at `e50b7ac58`.
- The visual rows weren't run: V5 and V8 change, and their images come through the coordinator's proposal.

## Remediation of #664's recheck

**On the [recheck](../reviews/dialog-1/feature-proof-recheck-claude.md) at `ca55c4023`, from `5ea4857b3`.** In slot e, on 2026-12-09.

- **`reviewer-6`, no row for the read at opening.** D8 has a row that scrolls the full-screen content to 200px, closes the dialog, replaces the content with one sentence and opens it again. The row reads a `scrollTop` of 0 and the header's resting colour and elevation. Firefox fires no `scroll` for content that shrinks while the dialog is closed, so there only `showModal()`'s read drops the state. The source doesn't change.

**Verification.**

- `dialog.spec.browser.test.ts`: 49 passed in Chromium and in Firefox. The file ran in Firefox because the row's property shows only there.
- **Witness** ([output](checks/witnesses/reopen.txt), [script](checks/witnesses/reopen-mutate.py)): with the read at opening removed, the new row fails in Firefox, and it alone. Chromium fires a `scroll` at the reopening, so the row passes there, as the recheck's probe read. WebKit wasn't run: the recheck's probe reads that it fires the same `scroll`.
- `just fmt`, `lint-fix`, `fmt`, `lint` on the changed test file: no error. `just typecheck`: clean.

## Open

- **Engines:** the unit asks for a feature proof, which reads the dialog's name and role in Firefox's and WebKit's trees.
- **The eight baselines** come through the owner's proposal flow.
