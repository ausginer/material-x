# The FAB's motion and its focused and pressed states (#1186, #1177, #1176): the report

**Implemented 2026-12-28 by the implementer, on `material-x/fab-motion-1`,** on the coordinator's task for #1186 r1, #1177 r0 and #1176 r0, from `main` at `afc77c186`. One commit for each finding, `4818a2107` for property 3 of #1177 r1, which the [ruling](transition-rows-ruling.md) added, and `a2dfb553d` for #1177 r3, after the [feature proof](../reviews/fab-motion-1/feature-proof-claude.md) and its [answers](feature-proof-answers.md). #1186 is at r2 now.

## What changed

- **#1186, `ab464709a`.** The closed column in `fab/styles/extended/main.styles.css` is `0fr` and not `0`, so it has values between it and the open column's `1fr`.
- **#1177, `a2dfb553d`.** One registered number, `--_unfolded`, moves the inline padding of an extended FAB, by [`repo:RD-265`](../decisions/RD-265.md). It is 0 closed and 1 open, and it has the transition in the padding's place. The extended sheet computes each side from it: the FAB's square, plus the way to the open space multiplied by the number. The new `fab/unfold.runtime.ts` registers it.
  - **Under a `zoom`** (property 4), the padding is right in Firefox too, because a number has no unit to scale.
  - **A drawn FAB that gets `extended`** (property 3) starts from its square, because the number is 0 on a FAB without `extended`.
  - **A percentage in `--md-fab-container-width`** (property 5) draws as at `main`, because no length is registered.
  - **When the `size`, the width or the icon's size of a drawn FAB changes,** open or closed, its inline padding has the new value at once, as property 1 allows.
  - **Earlier forms:** `3010b00bc` and `4818a2107` had two registered lengths. Firefox applied a `zoom` to them twice (reviewer-1).
- **#1176, `b90f772ea`.**
  - **Focused:** the ripple's `::before` has the focused state's opacity while the native element matches `:focus-visible`. The color needs no rule, because each of the twelve sets gives the focused state layer the color of the pressed one, which the FAB draws already.
  - **Pressed:** the rule of the hovered level doesn't apply during a press, so a pressed FAB has its level at rest, `--md-fab-level` and a toolbar's level included. In each set, `pressed.container.elevation` is the level at rest.
  - **Disabled:** a disabled FAB matches `:active` under a press in the three engines. The rule leaves it out, so its elevation stays as it was.
  - The `@cssprop` line of `--md-fab-level` says that it is the level at rest and pressed.

## Six rows changed in `tests/fab/`

#1177's repair changes six rows of `fab-extended-transition.browser.test.ts`, three for each element: they name the properties that have a transition, and those have the number in the place of the padding. The architect [ruled](transition-rows-ruling.md) that they are right, and #1177 property 1 and #1186 r2 property 2 say so. No row on a width or a size changed.

**New rows for #1177 r3:** 36 on the size under a `zoom`, on an ancestor and on the FAB itself, and 24 on `--md-fab-container-width`, in `fab-container-size.browser.test.ts`. Two more, in `fab-extended-motion.browser.test.ts`, hold the opening of a `large` `mx-fab` under a `zoom` at two times at which its padding is on its way.

**Alone, the six rows no longer show that the padding moves.** The four rows of #1177 in `fab-extended-motion.browser.test.ts` read the padding itself, so the two files together do.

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
| The padding has the transition, and the number none | the 6 rows on `transition-property`, in the three engines, and in WebKit also the 4 rows of #1177 on the padding and the 2 on the motion under a `zoom` |
| The number isn't registered | the 4 rows of #1177 on the padding, the 6 on a FAB that becomes a closed one, the 2 on the motion under a `zoom`, 4 of the 6 on `transition-property` and the 12 on the width of a closed FAB, in the three engines |
| A FAB without `extended` has the number 1 | the 2 rows on a `large` FAB that becomes a closed one, in the three engines |
| Only an extended FAB has two registered lengths, as at `708790623` | the 12 rows of #1177 property 3, in the three engines |
| The two registered lengths, as at `7729387a6` | the 36 rows on the size under a `zoom` and the 2 on the motion under one, in Firefox alone, and the 6 rows on `transition-property`, in the three engines |
| The FAB's square is registered as a `<length>` | the 12 rows with `50%`, in the three engines, and in Firefox also 26 of the 38 rows under a `zoom` |
| The hovered level applies under a press, as at `main` | the 14 rows on the pressed level, the row on `--md-fab-level` and the row on the transition, in the three engines |
| No focus layer, as at `main` | the 14 rows on the focused layer, the row with the pointer and the toolbar's row, in the three engines |
| The focus rule isn't more specific than the hover rule | the row with the pointer on the FAB |
| The focus rule is on `:focus` | the row on a click of the mouse |
| No exception for a disabled FAB | the row on a disabled FAB |
| A press ignores the toolbar and the page | the toolbar's row, the row on `--md-fab-level` and the disabled row |

The last four ran in Chromium alone. With `src/fab/` of `ab464709a`, the rows of #1177 properties 3, 4 and 5 pass in the three engines, and with that of `7729387a6`, those of property 5 do, as their witnesses ask.

## Other checks

- **In the three engines, no failure:** `tests/fab`, `tests/toolbar`, `tests/forced-colors`, `tests/axe` and `tests/core/focus-layer`, 2,283 rows. Then the reduced-motion, first-paint, default-keywords, traits, preflight, private-properties, custom-states, fieldset, forwarded-slots, press-target, ripple and focus-forwarding files, 2,529 rows.
- **At `4818a2107`, in the three engines, no failure:** `tests/fab`, `tests/toolbar`, `tests/forced-colors`, `tests/axe`, and the private-properties, navigation-rail, elevation, preflight, reduced-motion, first-paint and custom-states files, 3,347 rows. The other files above weren't run again.
- **At `a2dfb553d`, in the three engines, no failure:** the FAB's, the toolbar's and the navigation's folders, the forced-colors and axe files, and the private-properties, preflight, reduced-motion, first-paint, default-keywords and custom-states files, 1,493 rows in each, of which Firefox skips 207 and WebKit 390 ([output](checks/zoom-number.txt)). The Firefox and the WebKit run overlapped. The elevation, focus-layer and hover-layer files of `tests/core` pass too.
- **Without a `zoom`, a FAB that opens, closes, or gets or loses `extended` is drawn at `a2dfb553d` as at `7729387a6`:** the architect's probe has the same widths and paddings in its 126 readings ([output](checks/zoom-number.txt)). The reviewer's zoom probe has each size multiplied once.
- **The architect's probe at `4818a2107`** gives the widths and the paddings of `ab464709a` in its 126 readings, and the padding also starts from what is drawn when the elevation moves at the same moment ([readings](checks/becoming-extended-repair.txt)).
- **On the built package:** `tests/list/press.node.test.ts` has a row more, which reads that the build renames the registered number with the extended sheet. At `a2dfb553d` its file passes with the package-entries, manifest-exports and css-properties files, 174 rows.
- Format, lint and material-x's typecheck pass on the changed files. The scan for legacy patterns has no finding.
- **Size,** in Brotli bytes: `fab/fab` 5287 to 5372, `fab/link-fab` 5344 to 5420, `complete` 59929 to 59860. Other elements move by up to 79 bytes either way with no change of their source, which fits the build giving the private names new short names. At `4818a2107`: `fab/fab` 5372, `fab/link-fab` 5403, `complete` 59941. On `main` at `6f5c959b2`, the two lengths against the number: `fab/fab` 5372 to 5352, `fab/link-fab` 5403 to 5402, `complete` 60040 to 60081.
- **No visual image changes,** by reading the visual files: they draw a FAB only at rest, open or closed, and in forced colors the ripple isn't drawn. The visual rows weren't run.

## Limits and what is left

- **Safari itself wasn't read,** for the repair or for the report to WebKit.
- **A press by touch and by the keyboard has no row.** The rule reads `:active` alone.
- **The FAB menu's close button** (#1176 property 3): #1157 wasn't on `main` when this was written, so whichever of the two merges second has its rows.
- **The FAB menu's own motion** (#1157): it moves a FAB that isn't extended through `--md-fab-container-width`, which the FAB's inline padding reads. At `4818a2107`, a [probe](probes/moved-container-width.browser.test.ts.txt) of that form has the same readings as before, in the three engines, also while the elevation moves ([readings](checks/becoming-extended-repair.txt)). #1157's own code wasn't run with this unit, so whichever merges second reads that its FAB still moves to the close button and back.
- **`material-x/focus-and-state-1`** (#1189) adds a rule to the same default sheet, in its forced-colors block. This unit doesn't touch that block.
