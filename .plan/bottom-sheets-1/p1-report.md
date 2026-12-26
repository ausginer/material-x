# `mx-bottom-sheet`, prototype P1 — report

**Implementer's report on [P1](bottom-sheets-plan.md#prototype-p1), items 1 to 3,** on `material-x/bottom-sheets-1` from `3692cdd24`, against [`repo:RD-197`](../decisions/RD-197.md) and the owner's answers of 2026-12-20. P1 is provisional code at its normal source paths. It adopts nothing for production, and the implementer stops here for the owner's evaluation.

## Try it

From `packages/material-x`:

```sh
aube exec just docs-dev
```

Then open Storybook on port 6006, **Bottom sheet**, in a phone-sized window or the device toolbar, so that the touch drag can be tried. Each story has a `handle` control.

- **Modal Short:** a modal sheet of four actions, which has one height. An action closes it with its value, which the page shows.
- **Modal Long:** a modal sheet of 30 places, with both heights. The handle's press, Space, Enter and a drag change the height; without `handle`, a page button sets `expanded`. The `guarded` control prevents `cancel`, so Escape, the scrim and a drag down leave the sheet open.
- **Modal Long Expanded:** the same, with `expanded` set before `showModal()`.
- **Standard:** a player beside the page, opened with `show()` and closed with the page's Stop button. The page scrolls and stays interactive. The red bar is a positioned page element with `z-index: 10`, under the sheet, and the page's Menu button opens a menu over the sheet.

## Source

- `packages/material-x/src/bottom-sheet/bottom-sheet.ts`, `bottom-sheet.tpl.html`, `bottom-sheet.stories.tsx`
- `packages/material-x/src/bottom-sheet/styles/tokens.ts`, `main.css.ts`, `main.styles.css`
- `files.json`, `package.json`'s `files` and `exports` (the build writes the export), `src/react.ts`
- The suites that list elements, which list the sheet from `files.json`: `tests/axe.browser.test.ts` (two rows, modal with a handle and standard without), `tests/core/hidden.browser.test.ts` (opens the sheet), `preflight-restore.css`, and the `traits-baseline` snapshot. They pass in Chromium with `private-properties`, `manifest-exports` and `package-entries`.
- Probes in [`probes/`](probes/), with their output in [`checks/`](checks/). `drag.ts` and `exit.ts` load the stories, so Storybook runs while they do.

## The variant chosen for each probe

### The standard sheet's layer — the dialog is a manual popover

[`probes/standard-layer.ts`](probes/standard-layer.ts), [`checks/standard-layer.txt`](checks/standard-layer.txt). Observed, the same in the three engines unless the line says otherwise:

| Candidate | Over `z-index: 10` and over a page stacking context | Popover and modal dialog opened later | Page click | Focus after `close()` | `showModal()` after the standard sheet |
| --- | --- | --- | --- | --- | --- |
| `<dialog popover="manual">`, `show()` then `showPopover()` | above both | both over the sheet | reaches the page | **Chromium: `body`**; Firefox, WebKit: the opener | works, `:modal` |
| the same, and the sheet returns focus | above both | both over it | reaches the page | the opener, in all three | works |
| a `popover="manual"` wrapper of the dialog | above both | both over it | reaches the page | the opener | **the modal dialog isn't drawn**: the hidden wrapper is `display: none` |
| a fixed dialog with `z-index: 2147483647` | **under both**: the sheet's host is in a page stacking context | both over it | reaches the page | the opener | works |

**Chosen: the dialog is a manual popover,** and the sheet returns focus itself. `show()` calls the dialog's `show()`, then `showPopover()`; `showModal()` calls only the dialog's. The first `focusin` of the dialog after an opening keeps its `relatedTarget`, and the sheet focuses it, when focus is in the sheet, before it hides the popover and closes the dialog. Chromium doesn't return focus when a dialog that is also a popover closes, whatever the order of `hidePopover()` and `close()` (scratch reading, not kept). The wrapper fails the modal sheet, and the `z-index` fails a page's stacking context.

A popover has a `::backdrop` too: the sheet draws the scrim only on `:modal::backdrop`, and the probe's page click shows that a popover's backdrop takes no click.

### The heights — the height changes

[`probes/heights.ts`](probes/heights.ts), [`checks/heights.txt`](checks/heights.txt). Observed, in a 412×800 window with 200 rows:

- **A sheet as tall as its expanded height, translated down:** the collapsed content scrolled to its end leaves its last row 328px below the window, in the three engines.
- **A sheet whose `max-block-size` changes:** the last row ends at the window's bottom.
- **One step of a drag,** a change followed by a forced layout: the translation 3 to 22 µs, the height 25 to 103 µs, by engine, in one quiet run. An earlier run with the machine loaded read 22 to 122 µs and 168 to 521 µs. Either is far inside a frame.
- **The spring:** both run as one `CSSTransition` with the `linear()` easing in the three engines, and pass their target by 5px before they settle.

**Chosen: the height changes,** as `max-block-size`: collapsed, `min(var(--md-bottom-sheet-collapsed-max-height, 50%), 100% - top margin)`; expanded, `100% - top margin`. A change of `expanded` transitions it on the expressive default spatial spring. The slide is a separate `translate`, so the two are two mechanisms on the same spring. The collapsed sheet's content scrolls before the sheet is expanded, which `RD-197` property 8 left to P1.

### The drag — a pointer capture on the handle

[`probes/drag.ts`](probes/drag.ts), [`checks/drag.txt`](checks/drag.txt), on the element in the stories. Observed, the same in the three engines:

- a press on the handle without a move, and a touch tap, toggle `expanded` once, with one `change`;
- a mouse drag of the standard sheet's handle leaves the page at its scroll position, and so does Chromium's touch drag through `Input.dispatchTouchEvent`, which goes through its gesture recognition. Firefox's and WebKit's drivers give only a tap, so their touch drag isn't read;
- the releases below, on the modal sheet in a 412×800 window (collapsed 400px, expanded 728px); slow is 0.25px/ms.

| From      | Drag                    | Result                  |
| --------- | ----------------------- | ----------------------- |
| collapsed | down 150 or 190px, slow | collapsed               |
| collapsed | down 220px, slow        | `cancel`, then closed   |
| collapsed | down 80px, fast         | `cancel`, then closed   |
| collapsed | up 100px, slow          | collapsed               |
| expanded  | down 150px, slow        | expanded                |
| expanded  | down 200 or 400px, slow | collapsed, one `change` |
| expanded  | down 150px, fast        | collapsed               |
| expanded  | down 420px, fast        | `cancel`, then closed   |

**The thresholds, as implemented** (`RD-197` property 10 left them to P1):

- a press drags once it has moved 4px; the sheet's height then follows the pointer from where the press began;
- the release's speed is a mean over about the last 50ms of moves, and a release more than 100ms after the last move has none;
- on a modal sheet, a release below the collapsed height closes it when it is below half the collapsed height, or when it is a downward fling faster than 0.5px/ms. The close is `requestClose()`, and with `cancel` prevented the sheet settles collapsed;
- otherwise a fling up expands, a fling down collapses, and a slow release settles at the nearer height. A standard sheet never closes. A sheet whose content fits its collapsed height has one height, which a drag doesn't change;
- a drag of the content scrolls the content, also at its start, and doesn't move the sheet. `RD-197` property 10 left that choice to P1 too.

The heights are read once, when a press becomes a drag: the sheet's classes switch its transitions off, `expanded` is set each way and the dialog's height read, two layouts in all. During the drag, the dialog's inline `--_drag-height` is its height.

### The exit — Chromium only, as `mx-dialog`'s fade

[`probes/exit.ts`](probes/exit.ts), [`checks/exit.txt`](checks/exit.txt), on the element in the stories, with `mx-dialog` beside it. Observed:

- **Chromium:** `close()` runs `translate`, `display` and `overlay` transitions, and both variants slide to the window's bottom edge and past it (to 805px of 800) before the box goes, at about 415ms.
- **Firefox 159 and WebKit 27.2:** `CSS.supports('overlay', 'auto')` is false, `close()` runs no transition, and the sheet has no box at once. `mx-dialog`'s fade does the same in both.
- **The entry** slides up in the three engines, from `@starting-style`, and passes its rest by 4px before it settles. The container's colour continues below the window's edge, through an `::after`, so the overshoot shows no gap.

**Chosen:** `display` and `overlay` transitioned `allow-discrete` over the spring's time, as `mx-dialog`'s are. The plan's stopping boundary allows an engine that doesn't transition `overlay`. While the sheet slides out, a `max-block-size` transition of `0s` delayed by the same time keeps its height, so a closing that sets `expanded` to false doesn't shrink it on the way out.

## Size

`aube exec just size --json` from `packages/material-x`, Brotli bytes, on the tree of this report's commit:

| Row | Bytes |
| --- | --- |
| `bottom-sheet/bottom-sheet` | 3906 |
| `complete` | 56520 |
| `complete` without the sheet (its `files.json` entry removed for the run) | 55433 |
| `dialog/dialog`, for comparison | 3721 |

The sheet adds 1087 B to `complete`. Its entry is under the plan's 5 KB.

## What is missing

Not owed at P1, as the plan and the coordinator say: the rows B1 to B15, the visual rows V1 to V6, and the `.mdx` page. The forced-colors CSS is written and isn't tested. The suites that list elements include the sheet, because `files.json` lists it, and pass in Chromium.

Not built: Android's predictive back, a minimized sheet, a collapse or close button that the sheet draws, and `aria-expanded` on the handle, which no source asks for.

## Known defects and limits

- **The exit isn't drawn in Firefox and WebKit,** which don't transition `overlay` (observed, above).
- **In Safari before 27.3, a click on the modal sheet's scrim doesn't close it,** because `closedby="any"` is what closes it, as `mx-dialog`'s documentation says of its own. Playwright's WebKit 27.2 is such a build. Inherited, not probed here.
- **The touch drag is read only in Chromium's emulation.** No real device has tried it; the owner's trial is the first reading.
- **A release doesn't carry its speed into the settle:** the CSS transition starts the spring from rest at the released height.
- **A press that becomes a drag stops any running transition of the sheet,** because the heights are read with transitions off. A drag that starts during the slide or a change of height jumps to its end.
- **The standard sheet returns focus itself,** to the element that focus came from at its first `focusin` after the opening, because Chromium returns none (observed). A `<form method="dialog">` that closes the sheet bypasses that return.
- The CSS property's name, `--md-bottom-sheet-collapsed-max-height`, is a proposal, which the plan fixes after P1.

## Verification

- `aube exec just fmt`, `lint-fix`, `fmt` and `lint` on every changed file of `packages/material-x`: clean. `aube exec just typecheck`: clean.
- The probes, repository-level files, formatted with `oxfmt`. `oxlint` and ESLint ignore `.plan/`, so lint didn't apply to them.
- `aube exec just test` in Chromium on `axe`, `core/hidden`, `private-properties`, `traits-baseline` (snapshot updated for the sheet), `preflight-restore`, `manifest-exports` and `package-entries`: pass.
- No pull request, so no `verify` run.
