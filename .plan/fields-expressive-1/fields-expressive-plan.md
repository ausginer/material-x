# The Expressive look of the text fields and the select — plan

**Status: decided as [`repo:RD-295`](../decisions/RD-295.md), and ready for the implementer once [what comes before it](#what-comes-before-the-code) is on `main`.** The owner answered both questions on 2027-01-01. Written 2027-01-01 by the architect, on the coordinator's task for [#1300](https://github.com/ausginer/material-x/issues/1300), on `material-x/fields-expressive-1` from `origin/main` at `b45776b88`. Where the decision and this plan differ, the decision governs. **Size: large, in one pull request.**

## What comes before the code

Read against `origin/main` at `55b8f56d5`, on 2027-01-01:

| What | State | What it means here |
| --- | --- | --- |
| #1355, enlarged text | On `main`, as `f2890e072` | The plan read its sheets at `550c011a0`. The sheets of the fields, the text fields' sources and tests and the notched outline are the same on `main`. In the select, only its keys and texts changed |
| #1365, the token set | In the merge queue | The plan read it at `d54b1b25d`. Only its feature proof came after. Without it there is no `md.comp.text-fields` to read |
| [#1357](https://github.com/ausginer/material-x/issues/1357), [#1370](https://github.com/ausginer/material-x/issues/1370) and [#1374](https://github.com/ausginer/material-x/issues/1374) | Before this unit's code. Their readings are on `material-x/higher-text-field-1`, and no code yet. #1357 and #1370 are repaired together | They change the value's line and the press beside the value, in the same sheets and elements. #1374 is the search view's. [Below](#what-the-other-units-have-to-know) |
| #1178, the date dialog | In the merge queue | This unit records its three images with the field again |

**The implementer starts** when #1365 and the repairs of these three findings are on `main`: merge `main` into this branch, and then begin with [the work](#work). The branch holds records only, so it isn't merged with `main` before that.

## The owner's answers

[The page](probes/look.html) draws today's look beside the new one in each state, and opens with his two answers. It has a switch for each question, for what is under the fields and for the dark theme. It is a drawing by hand from the values, and not the component.

1. **Q1: does a field also get darker while it has the focus? Yes:** the ring, and a layer of 10% over the field. It was the recommended option.
2. **Q2: what color has the ring of a focused field with an error? Red,** as the thicker line is today. His reason is that the spec doesn't seem to say anything about it. The recommended option was the primary color, as in every other field.

**What the second answer changes:** the color of that ring, which is the set's `error.container.outline`, a part of T8 and one mutation. Forced colors and the disabled field stay as they were: the first tell an error by a dashed edge, and the second has no ring.

## What a user sees change

| Part | Today | New |
| --- | --- | --- |
| Corners | Filled 4px at the top and none at the bottom, outlined 4px | 12px, all four |
| Filled field | A fill and a dark line at the bottom | A lighter fill and no line |
| Outlined field's label | Moves up onto the outline, which opens a gap | Stays inside, above the value. The outline is always closed |
| Outlined field's edge | `outline` | `outline-variant`, lighter |
| Hover | Filled: a layer. Outlined: a darker outline and label | A layer of 8% in both, and nothing else |
| Focus | A 3px line or outline, and the label in the primary color | A 3px ring inside the edge, a layer of 10%, and the label stays gray |
| Error | A red line or outline, darker on hover | Filled: a light red fill. Outlined: a red outline. Hover adds only its layer. Focus draws the ring in red |
| Disabled | The fill at 4%, the outline at 12% | Both at 10%, and no line |
| Raised label, supporting text, counter | 12px | 11px, a little bolder |
| Space beside an icon | 12px to the edge | 16px, so the text starts 4px further in |
| Supporting text | 4px under the field | 2px |
| Prefix and suffix | Gray | The value's color |

## What a page's author notices

- **No name changes.** Every attribute, slot, part, state and CSS property stays. Two defaults change: `--md-text-field-container-icon-padding-inline` is 16px, and `--md-text-field-supporting-text-row-gap` is 2px. A page that sets them sees no difference in that place.
- **An outlined field's value stands 8px lower** when the field has a label, because its label is above it, and no label stands out of the field's top any more. A page that left room above the field for it can take that away.
- **At a container height of 40px,** an outlined field's label and value fill the height exactly, as a filled field's do. Below 40px they overlap in both styles.
- **The select** looks as the text field does, with its arrow 16px from the edge.

## Which components it reaches

| Component | Reached | Why |
| --- | --- | --- |
| `mx-text-field`, `mx-multiline-text-field` | Yes | They share every sheet. Material's figure `specs-4` draws the multiline field in the same style |
| `mx-select` | Yes, its field | The owner's answer. Its open menu doesn't change |
| `mx-scroll-field` | No | Its own set, `md.comp.scroll-field`, and its own sheets |
| `mx-search-bar`, `mx-search-view` | No | Their own sets, and a native input of their own. Material lists search by itself |
| `mx-modal-date-picker` (#1178) | Through the `mx-text-field` inside it | [Below](#what-the-other-units-have-to-know) |

## The contrast of the edges at rest

[The reading](checks/contrast.txt) has every state in both themes, in the package's default colors and in Material's. In the package's:

| Under the field | New outline, light / dark | Today's outline | New fill, light / dark | Today's bottom line |
| --- | --: | --: | --: | --: |
| `surface`, a page | 1.62 / 1.98 | 4.24 / 5.85 | 1.10 / 1.13 | 8.91 / 10.90 |
| `surface-container-low`, a sheet | 1.53 / 1.83 | 4.02 / 5.42 | 1.05 / 1.05 | 8.45 / 10.11 |
| `surface-container` | 1.47 / 1.75 | 3.84 / 5.18 | **1.00 / 1.00** | 8.08 / 9.67 |
| `surface-container-high`, a dialog | 1.39 / 1.53 | 3.64 / 4.53 | 1.06 / 1.14 | 7.65 / 8.45 |
| `surface-container-highest`, a filled card | 1.31 / 1.31 | 3.44 / 3.88 | 1.12 / 1.34 | 7.24 / 7.23 |

- **On `surface-container`, a filled field at rest can't be seen at all,** only its label and icons. The list for the owner named 1.1:1 on a page and not this. Material says _"Don't use a filled text field when the background surface is too similar to the container"_, and to use an outlined one there.
- **The outlined field's edge falls under 3:1 everywhere.** A page whose readers need 3:1 for the edge gives the field another color: `--md-sys-color-outline-variant: var(--md-sys-color-outline)` on the element brings back today's 4.24:1 on a page.
- **What Material asks for holds.** On a page, the label has at least 5.0:1 in every state but disabled, where 4.5:1 is asked, and the icons the same, where 3:1 is asked. The ring has at least 4.5:1 against the field, and the red ring 5.1:1, both on a page. The reading's column _ring (primary)_ in an error is of the option that the owner didn't choose. The red ring's numbers are in the column of the error's color.

## Readings

- **The set against the four older ones:** [tokens](checks/tokens.txt). It gives each typeface as one `type` token, without the parts `font`, `size` and the rest that the field's sheets read today. `tproc` expands a `type` into names such as `label-text.type.font-size`, which the chips and the lists already use.
- **Material's figures:** [pixels](checks/figures.txt). Corners of 12dp, a hover layer of 8%, a disabled fill of `on-surface` at 10% and a disabled outline of 12%, disabled texts of `on-surface` at 38%. `specs-8` gives each measurement of `RD-295` property 4, and 56dp for the height.
- **The raised label's width:** [label-width](checks/label-width.txt). With the raised weight and spacing, the label's box at 16px is 1 to 10px wider in Chromium, and 1 to 8px in Firefox and WebKit, for labels of 4 to 30 letters. The box gives a content-sized field its width ([#828](https://github.com/ausginer/material-x/issues/828)).
- **The code,** at `550c011a0`, and the same on `main`:
  - `src/core/styles/field/` has the layout for the three elements. The outlined sheet, `renderRaisedOutlinedLabel()` and `core/animations/notched-outline/` exist for the gap alone. No other component uses the notched outline.
  - The box `.notched-outline` is also what the select's menu is anchored to, `--field`, and what the select reads a press on.
  - The text fields and the select each have a tokens module for each style, over four sets.

## The approach

- **One tokens module for the field,** shared by the text fields and the select. The set is one, and only the arrow's motion is the select's own.
- **The outlined style becomes the filled one with another edge:** no fill, and the outline. Its own placement of the label goes, and #1355's rules for the band, the value and the icons then serve both styles. That repair is the base of this one, and its filled half stays as it is.
- **The notched outline goes whole:** its sheet, its template and its place in the three templates. The container stays one element, with the select's anchor and its presses.
- **The label keeps its `scale`,** now 11/16. The scale runs without a new layout in each frame, and #1355's place for enlarged text rests on it. The weight and the spacing change with the raise, and the spacing is divided by the scale so that it is drawn at 0.5px.
- **The ring takes no room in the layout,** so focus moves nothing.

The implementer designs the code and may argue with any of this.

## Properties and their witnesses

The existing rows of the text fields, the select and forced colors stay unless a row below replaces them. Each row runs for the three elements, filled and outlined, unless it says otherwise. A spec row compares with the token that `RD-295` names, as [`repo:RD-85`](../decisions/RD-85.md) says.

| # | Property (`RD-295`) | Witness |
| --- | --- | --- |
| T1 | **The container** (2). 12px at each corner at rest, hovered, focused, in error and disabled. A filled field has its fill and no border. An outlined one has no fill and an edge of 1px on all four sides. | Spec rows. They fail with the older sets' shape, and with a line at the bottom. |
| T2 | **The outline is closed** (2), at rest, with a value, focused, with a label and without one. | A browser row that reads the pixels along the top edge. It replaces `field-outline`'s and `field-rtl`'s rows on the gap. It fails with today's gap. |
| T3 | **The label's place** (3). With a value and with the focus, its middle is the middle of a 16px line that starts 8px below the top edge, in both styles and both directions of text. At rest, and in an empty unfocused field in error, it is in the middle of the field. | Spec rows. They fail with the outlined label on the edge, and with a label that an error raises. |
| T4 | **The label's type** (3). Drawn at 16px, 400 at rest, and at 11px, 500 and a spacing of 0.5px when raised. | Spec rows that read the computed values times the drawn scale. They fail with the scale of 0.75, and with a spacing that the scale shrinks. |
| T5 | **Measurements** (4). Each of them from the token, with and without icons, in both directions of text. | Spec rows. They fail with 12px beside an icon and with 4px above the supporting text. |
| T6 | **Colors in each state** (3 to 8): label, value, prefix, suffix, icons, supporting text, counter, caret, fill, outline. | Spec rows by state, with real pointer and key input. They fail with the primary color on a focused label. |
| T7 | **The state layer** (5 to 8): hovered, focused, both, in error, and none when disabled, in both styles. | Spec rows. They fail without the layer on an outlined field. |
| T8 | **The ring** (6, 7): its width, its color, its corners and its place inside the edge, after Tab and after a press, and with the select's list open. No part and no box moves at focus, in a field with a width of its own. **In an error its color is `error.container.outline`'s,** hovered or not, and it is the focus's again when the error goes while the field has the focus. | Spec rows, and a browser row for the boxes. They fail with a border that grows, and with the focus's color on a field in error. |
| T9 | **The ring is the field's own** (6). While an `mx-icon-button` in `trail` has the focus, the field has no ring and no focus layer, and its label is raised. | A browser row with real keys. It fails with `:focus-within` as the ring's condition. |
| T10 | **Forced colors** (10). Each style has its closed edge at rest and disabled. The rest, focused, error, focused error and disabled states all differ, and no box moves. | The existing rows of `RD-123` property 6, for a closed edge, and new container rows for its property 3. They fail with a filled field without an edge. |
| T11 | **Motion** (11). The label's move is the only transition that focus starts, with those of the prefix and the suffix, and under reduced motion they take no time. The label's color has no transition. | The existing rows of reduced motion, without the outline's. |
| T12 | **Enlarged text.** An outlined field at 130% and 200% meets what #1347 asks of a filled one. | #1355's rows, in `field-enlarged.browser.test.ts`, with the outlined cases' expectations changed to the filled ones. They fail with the outlined placement. #1347's exception for a low outlined field, whose letters share rows at 200%, isn't needed any more. |
| T13 | **The select's menu** opens at the field's box and as wide as it, and a press at each point of the container opens it. | The existing rows of `closing-place` and of the select's presses. |
| T14 | **A page's stronger edge** (13). `--md-sys-color-outline-variant` on the element changes the outline. | A browser row. |
| T15 | **The site.** The text fields' page shows `md.comp.text-fields`. Prerendered fields have the same boxes before and after the upgrade. | The existing rows, and the fixture rows without the notch. |

**Mutations for the report,** each with the row that fails: a gap in the outline (T2); the label's old outlined place (T3); the scale at 0.75 (T4); 12px beside an icon (T5); the primary label (T6); no layer on an outlined field (T7); the ring as a growing border, and the focus's color on the ring of a field in error (T8); `:focus-within` for the ring (T9); no forced edge on a filled field (T10).

**Engines.** The rows name none, but for #1355's, whose emulation one engine has. The feature proof runs the three.

## Images

**19 images change:**

- `select.visual`: all four.
- `forced-colors.visual`: 11, which are the two of the fields, the eight of a focused text field and select, and the open select.
- `dialog.visual`: the four that draw a full-screen dialog with its form, `dialog-basic-over-full-screen` among them.

**Three more change once #1178 is on `main`:** `input`, `input-error` and `low-input-stacked` of `modal-date-picker.visual`. In `input-error` the field is outlined, in an error and focused, so it is the one image in color of the red ring. T8's spec rows prove the color for the filled field too.

**Two are new,** because no image draws a text field in color by itself: `text-field-filled` and `text-field-outlined`. Each has a field at rest, one with a value and both icons, a focused one, one in error with its message, a disabled one and a multiline one with two lines.

The pull request opens with `record-baselines`.

## Work

1. **The field's tokens and sheets,** and the three elements' templates, as in [the approach](#the-approach).
2. **The rows** above, the visual rows, and the snapshot of the traits if it changes.
3. **The documentation of the three elements,** their JSDoc included:
   - where a filled field is hard to see, and `outlined` for it: on `surface-container`, and in a dialog, a sheet or a card;
   - a stronger edge by `--md-sys-color-outline-variant`;
   - one style for each form, as Material asks;
   - _Anatomy_ loses the gap of the outline, and the deltas name what `RD-295` property 14 names, and the red ring, for which Material has no token;
   - the defaults of the two CSS properties, where a text gives them;
   - the JSDoc of `--md-text-field-focus-duration`, which says that the label's color keeps the duration under reduced motion.
4. **The stories** of the bottom sheet and the modal side sheet use `outlined` fields, which stand on `surface-container-low`.
5. **The site.** `content/text-fields.ts` names `md.comp.text-fields`. The playgrounds of the text field and the select start `outlined`, because their area is `surface-container-low`, where a filled field has 1.05:1. The filter of the spec pages stands on the page itself and stays filled. `tests/support/snapshot.ts` and `snapshot-fixture.node.test.ts` lose the notch.
6. **A report** in this directory: the rows, the mutations, the sizes of the three entries and of `complete` before and after, and `verify`'s state. `RD-295`'s status sentence, once the pull request has its number.

**Bundle size.** The gap's code and three of the four tokens modules go, so the entries should get smaller. That is an expectation and no reading.

**Why one pull request.** The three elements share the sheets, so the new layout reaches all of them at once. A split would put a select in the new layout with its old colors on `main`, or need both layouts side by side for a time.

**It also closes [#823](https://github.com/ausginer/material-x/issues/823),** the gap that opens without its motion in WebKit, because no gap is left.

## What the other units have to know

- **#1355, enlarged text:** it has merged. This unit changes its outlined rows to the filled field's expectations (T12), and takes away its sheet's outlined half.
- **#1357, #1370 and #1374, the value's line in a higher field and the press beside the value:** they come before this unit's code.
  - **Their properties hold here unchanged,** in an outlined field too. Its label is then inside the field and still above the first line, so a press on it puts the caret at the start of the value.
  - **Their rows hold unchanged** if they compare the value with its prefix, its icon and the same field at its own height, and take each point of a press from the parts' boxes. A row with a fixed number for an outlined field gets the filled field's.
  - **#1374 is the search view's,** which this unit doesn't change. If it shares the code of #1370's press, that code stays as it is.
- **#1178, the date dialog:** its field is an outlined `mx-text-field`, so it changes with no code of its own. The label is inside the field, and the three images with the field change: `input`, `input-error` and `low-input-stacked`. #1178 is in the merge queue, so this unit records them again. Its rows read the field's `error` attribute and the native `input` in its shadow root, and nothing of the outline, so they hold.
- **The docked date picker, the unit after #1178:** its plan draws its field with the text field's sheets and the notched outline, which is gone after this unit. Its architect amends that plan. Its field takes the same look.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row needs an engine condition that it doesn't have today;
- the raised label can't have the token's weight and spacing without moving a part of a field that has a width of its own;
- a field needs a script that measures the label;
- the ring of T9 needs a change of a template beyond the notch's removal.

If the implementer finds a way to keep a content-sized field's width while its label rises, the known limit of `RD-295` goes, and the decision is amended.

## Not read

- No component was drawn with the new values. The page of the questions is a drawing, and the readings of the contrast are computed and not read from pixels.
- Material's videos of the label's motion, and its own implementations.
- The code of the repairs of #1357, #1370 and #1374, which isn't written yet. The findings were read, at revisions 2, 1 and 0.
- The size of the entries.
