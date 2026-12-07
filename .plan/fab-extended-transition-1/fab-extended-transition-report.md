# An extended FAB transitions only its opening and closing (#603): the report

**Implemented 2026-12-07 by the implementer, on `material-x/fab-extended-transition-1`,** on the coordinator's task for #603 r0, decisions at `42699a18c`, from `origin/main` at `42699a18c`.

## What changed

- **`packages/material-x/src/fab/styles/extended/main.styles.css`:** in the `.host` rule under `:host(:state(extended))`, the `transition` shorthand now comes before `transition-property: grid-template-columns, gap`, as in the `.label` rule. The shorthand no longer resets the property list to `all`.
- **`packages/material-x/tests/fab/fab-extended-transition.browser.test.ts`:** four rows over `mx-fab` and `mx-link-fab` with `extended` set. They read the shadow root's running `CSSTransition`s.
  - **Property 1.** With `--md-fab-unfold-duration: 123ms` and `--md-fab-unfold-easing: linear` on the host, the anchor's computed `transition-property`, `transition-duration` and `transition-timing-function` are `grid-template-columns, gap`, `0.123s` and `linear`.
  - **Property 2.** A change of `color` from the default to `secondary` changes the anchor's `background-color` and starts no transition.
  - **Property 3.** Setting `extended` from `closed` to `open`, and from `open` to `closed`, starts transitions of the anchor's `column-gap`, `grid-template-columns` and `row-gap`, and of the label's `opacity`. A transition of the `gap` shorthand runs as one transition of each longhand.

## Witness

[`checks/rows.txt`](checks/rows.txt) has the rows in Chromium. Without the fix, the sheet is as at `42699a18c` and the test file is as committed. The two rows of properties 1 and 2 fail for each element, and the property 3 rows pass. With the fix, all eight rows pass.

## Other checks

- All of `tests/fab` passes in Chromium: 5 files and 76 tests.
- material-x's typecheck passes, and format and lint pass on the test file and the sheet.
- No visual row changes. The only visual file that renders a FAB, `forced-colors.visual.browser.test.ts`, draws it in the test fixture, which turns transitions off.

## Limits

- Firefox and WebKit weren't run locally. CI's `verify` runs them.
