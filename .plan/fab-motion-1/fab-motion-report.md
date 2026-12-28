# The FAB's motion and its focused and pressed states (#1186, #1177, #1176): the report

**Implemented 2026-12-28 by the implementer, on `material-x/fab-motion-1`,** on the coordinator's task for #1186 r1, #1177 r0 and #1176 r0, from `main` at `afc77c186`. One commit for each finding.

## What changed

- **#1186, `ab464709a`.** The closed column in `fab/styles/extended/main.styles.css` is `0fr` and not `0`, so it has values between it and the open column's `1fr`.
- **#1177, `3010b00bc`.** The inline padding of an extended FAB reads two registered lengths, `--_inline-start-space` and `--_inline-end-space`, and they have the transition in its place. The new `fab/space.runtime.ts` registers them, as `button/press.runtime.ts` does for the button family. They take percentages, so `--md-fab-container-width: 50%` draws as before.
- **#1176, `b90f772ea`.**
  - **Focused:** the ripple's `::before` has the focused state's opacity while the native element matches `:focus-visible`. The color needs no rule, because each of the twelve sets gives the focused state layer the color of the pressed one, which the FAB draws already.
  - **Pressed:** the rule of the hovered level doesn't apply during a press, so a pressed FAB has its level at rest, `--md-fab-level` and a toolbar's level included. In each set, `pressed.container.elevation` is the level at rest.
  - **Disabled:** a disabled FAB matches `:active` under a press in the three engines. The rule leaves it out, so its elevation stays as it was.
  - The `@cssprop` line of `--md-fab-level` says that it is the level at rest and pressed.

## Rows changed in `tests/fab/`, for the architect to rule on

Property 2 of #1186 has as its witness that the present rows of `tests/fab/` pass unchanged. At #1186's own commit they do. #1177's repair then changes six rows of `fab-extended-transition.browser.test.ts`, three for each element: they name the properties that have a transition, and those are now the two spaces and not the padding. No row on a width or a size changed.

A repair that keeps those rows was tried and doesn't work. With `padding-left` and `padding-right` in place of the logical padding, WebKit still draws the end value, because the FAB's block padding is constant and has a `var()`.

## What WebKit's fault depends on

[`checks/webkit-page.txt`](checks/webkit-page.txt), by the [probe](probes/webkit-page.mjs.txt), has 31 forms in the three engines. #1177 left the whole condition open. While a registered property of the element moves:

- a logical property that moves draws its end value, when its value before or after has a `var()`;
- so does a physical margin or padding, when the element also has a constant padding with a `var()`;
- `width`, `column-gap`, `opacity` and `color` don't, and neither does a value that is a registered length that moves itself.

This describes the readings and isn't WebKit's own rule, which wasn't looked up in its source. The [text for WebKit](webkit-report.md) and its [page](webkit-report-page.html) are ready for the owner to send.

## Witnesses

[`checks/mutations.txt`](checks/mutations.txt) has each run. The new rows pass in Chromium, Firefox and WebKit.

| Mutation | What fails |
| --- | --- |
| The closed column is `0`, as at `main` | the 18 rows of #1186, in the three engines |
| The padding has the transition, as at `main` | the 4 rows of #1177, in WebKit alone |
| The two spaces aren't registered | the 4 rows of #1177, in the three engines |
| The hovered level applies under a press, as at `main` | the 14 rows on the pressed level, the row on `--md-fab-level` and the row on the transition, in the three engines |
| No focus layer, as at `main` | the 14 rows on the focused layer, the row with the pointer and the toolbar's row, in the three engines |
| The focus rule isn't more specific than the hover rule | the row with the pointer on the FAB |
| The focus rule is on `:focus` | the row on a click of the mouse |
| No exception for a disabled FAB | the row on a disabled FAB |
| A press ignores the toolbar and the page | the toolbar's row, the row on `--md-fab-level` and the disabled row |

The last four ran in Chromium alone.

## Other checks

- **In the three engines, no failure:** `tests/fab`, `tests/toolbar`, `tests/forced-colors`, `tests/axe` and `tests/core/focus-layer`, 2,283 rows. Then the reduced-motion, first-paint, default-keywords, traits, preflight, private-properties, custom-states, fieldset, forwarded-slots, press-target, ripple and focus-forwarding files, 2,529 rows.
- **On the built package:** `tests/list/press.node.test.ts` has a row more, which reads that the build renames the two registered names with the sheet. It passes with four other node files, 115 rows.
- Format, lint and material-x's typecheck pass on the changed files. The scan for legacy patterns has no finding.
- **Size,** in Brotli bytes: `fab/fab` 5287 to 5372, `fab/link-fab` 5344 to 5420, `complete` 59929 to 59860. Other elements move by up to 79 bytes either way with no change of their source, which fits the build giving the private names new short names.
- **No visual image changes,** by reading the visual files: they draw a FAB only at rest, open or closed, and in forced colors the ripple isn't drawn. The visual rows weren't run.

## Limits and what is left

- **Safari itself wasn't read,** for the repair or for the report to WebKit.
- **A press by touch and by the keyboard has no row.** The rule reads `:active` alone.
- **The FAB menu's close button** (#1176 property 3): #1157 wasn't on `main` when this was written, so whichever of the two merges second has its rows. #1157's own sheet moves the `padding` of a FAB that isn't extended, which this unit doesn't change.
- **`material-x/focus-and-state-1`** (#1189) adds a rule to the same default sheet, in its forced-colors block. This unit doesn't touch that block.
