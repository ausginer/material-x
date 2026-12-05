# material-x in forced colors — plan

**Status: decided as [`repo:RD-123`](../decisions/RD-123.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-05, on the coordinator's task for #240 (`repo:RF-133`), on `material-x/forced-colors-1` from `origin/main` at `9a0357551`. #240's body is the finding's contract, with its witnesses, and `RD-123` holds the properties. Where this plan and either of them differ, they govern. Size: large.

## Inputs

- **The finding:** `repo:RF-133`, now #240's body. It asks for a survey first, on every element and state and not only at rest, and for one approach for the package, starting from the slider's rule.
- **The order:** the owner's answer to W7-Q2 (a): #240 is repaired before the landing site, whose rail uses the FAB (`repo:RD-110`).
- **Beside it:**
  - `repo:RD-122` property 9, on `material-x/link-icon-button-1`: `mx-link-icon-button` and `mx-link-fab` draw what their button forms draw, through shared sheets, and that unit adds no forced-colors rule.
  - #526's forced-colors image of the navigation rail, on #525's branch: the FAB has no container.
- No owner hypothesis.

## Readings

All at `9a0357551`, through Vite's dev transform, in Playwright's Chromium 158.0.8127.18 and Firefox 159.0. WebKit has no forced-colors emulation.

- **The survey:** 100 cells, each one element in one state, in three modes: no emulation, forced colors light, and forced colors dark. The interactive cells were also read hovered, pressed and focused ([probe](probes/survey.mjs.txt), [reading](checks/survey.txt); images: [Chromium, no emulation](checks/survey-chromium-none.png), [Chromium, light](checks/survey-chromium-forced-light.png), [Chromium, dark](checks/survey-chromium-forced-dark.png), [Firefox](checks/survey-firefox-forced-light.png)).

  | Element and state | Chromium | Firefox |
  | --- | --- | --- |
  | Filled, tonal and elevated `mx-button`; filled `mx-link-button`; filled `mx-split-button`; filled and tonal `mx-icon-button`; `mx-fab` in each color, size and extended form | No container and no edge: the same as a text button | The native button's `ButtonFace`, with no edge |
  | `mx-switch-button` and `mx-switch-icon-button`, checked and not, in filled, tonal, elevated and text, and standard for the icon button | **Identical** | Only the corner shape differs, except the standard icon button, which is **identical** |
  | Outlined `mx-switch-button` and `mx-switch-icon-button` | Only the corner shape differs | The same |
  | `mx-connected-button-group`, either value | **Identical** | Only the corner shapes differ |
  | `mx-checkbox` checked, indeterminate | The mark with no box | The same |
  | `mx-checkbox`, `mx-text-field`, `mx-multiline-text-field` and `mx-select`, filled and outlined, with `error` | **Identical** to the field without it | The same |
  | `mx-select`'s dropdown arrow | Not drawn | Not drawn |
  | `mx-card` filled and elevated | No edge, and **identical** to each other | The same |
  | `mx-list-button-item` selected | **Identical** | Only the corner shape differs |
  | `mx-list-link-item` selected | **Identical** | **Identical** |
  | `mx-navigation-item` selected | No active indicator. The label is bolder | The same |
  | `mx-loading-indicator` `contained` | **Identical** to the plain one | The same |
  | Disabled buttons and list button items | `GrayText`, from the native disabled `<button>` | The same |
  | `mx-radio`, `mx-switch`, `mx-slider`, `mx-badge`, `mx-divider`, the progress indicators, the outlined variants | Drawn, with each state told apart | The same |
  | `mx-top-app-bar`, `mx-navigation-bar` | No container | The same |

- **An open menu** ([probe](probes/survey.mjs.txt), [images](checks/menu.png)): in both engines its surface has no edge, a hovered item doesn't change, and the disabled item is drawn like the others. Opening focuses the first item, and Chromium draws its focus ring.
- **An open select** ([probe](probes/select.mjs.txt), [images](checks/select-open.png)), opened with Enter and moved with ArrowDown: in both engines the list has no edge, and the selected option, the active option that `aria-activedescendant` names and the disabled option look like the others. A keyboard user can't see where the active option is.
- **Hover and press.** In Chromium, nothing changes on hover, and a press changes only the outlined variants, `mx-switch`, `mx-slider` and the fields, which it focuses. Firefox changes the native button's face. The ripple draws nothing.
- **Focus** ([probe](probes/focus.mjs.txt), [images](checks/focus.png)): Tab draws a visible ring on `mx-button`, `mx-fab`, `mx-list-button-item` and `mx-navigation-item` in both engines. The survey's own focus readings clip the ring at the cell's box, so they don't count.
- **The palettes** ([probe](probes/sys.mjs.txt)):
  - Chromium's emulated `Highlight` is `rgba(5, 0, 73, 0.8)`, its `GrayText` is `rgb(96, 0, 0)`, and its dark palette differs from the light one.
  - Firefox's `ButtonBorder` is `rgb(129, 127, 132)`, and its emulation draws the same palette for a dark color scheme: the light and dark captures are the same file, so only the light one is kept.
  - Both engines support `SelectedItem` and `ButtonBorder`.
- **A capture beyond the viewport drops the forcing in Chromium** ([probe](probes/persist.mjs.txt)). A full-page screenshot of a page taller than the viewport paints the author's colors, and so do later viewport captures, until an element capture, while the media query still matches. The survey's first run hit it, and the kept run fits its viewport. No test in `packages/material-x/tests` takes a full-page screenshot, so the visual rows aren't exposed. A probe or a reviewer that captures a long page is.
- **Not rendered:** a sortable list in flight. Its styles show a lifted item drawn by elevation and container color, and a drop zone drawn by `background-color`. Forced colors remove both.

## The decision in short

`RD-123`: under forced colors, each container that Material draws by fill or elevation keeps a `CanvasText` edge. An on, checked or selected state is a `Highlight` fill with `HighlightText` content. Disabled is `GrayText`, and error is a different edge. The open select shows its selected and its active option. The parts that the package draws itself stay visible. Hover and press aren't drawn. The forced-colors rules already merged keep what they draw, and without the preference nothing changes.

## Design notes for the implementer

These are readings to start from, not requirements.

- **Shared sheets.** The button family, the FAB, the fields and the list items each share styles. A rule in a shared sheet reaches every element that uses it, `RD-122`'s link forms included, as `RD-122` property 9 expects.
- **The native button.** Where an element's container is a native `<button>`, both engines paint `ButtonFace`, which is `rgb(233, 233, 237)` in Firefox's emulation and white, as `Canvas` is, in Chromium's. Property 3's edge is what makes the two agree.
- **The edge and the box.** `mx-badge`'s edge is an outline with a negative offset, which moves no box. An edge drawn with an outline has to stay distinct from the focus ring, which the engines also draw as an outline.
- **The error edge** is the one place where `RD-123` leaves the form open. Property 6 lists what it must differ from. The owner sees it in the baselines proposal.
- **`Highlight` in Chromium's emulation is translucent,** so a `Highlight` fill over `Canvas` is lighter than the system's color. That is the palette's, and a row reads the computed color, not the pixel.

## Work

On this branch, in order:

1. **If `material-x/link-icon-button-1` or #525 has merged,** merge `main` first, and bring their elements under the rule (`RD-123` property 11).
2. **The rules,** `RD-123` properties 1 to 10, in each element's styles. The containers and the FAB first, because the landing site waits on the FAB.
3. **The rows** that #240's _Required property_ lists, each with its witness at `9a0357551`'s styles, in each engine that it names.
4. **The survey again** at the head, with the [probe](probes/survey.mjs.txt) and the menu and select probes, saved in `checks/`. Each identical pair in the table above, except filled and elevated `mx-card`, now differs.
5. **Sizes:** the change of each element's bundle size, from the package's size reading.
6. **Documentation:** `accessibility.md`'s section on forced colors, prepared as a patch in this unit's `.plan/` for its own documentation unit (`RD-123` property 12).
7. **The report,** with what differs from this list, and `RD-123`'s status sentence once the pull request has its number. The pull request says `Closes #240`, carries the `record-baselines` label, and is followed by the baselines inspection of `repo:RD-112`.

## Stopping boundary

The implementer stops and returns to the architect if:

- an element can't take its property without moving a box, or without a change of its public surface, such as a new attribute or part;
- the error edge can't differ from the focused edge in a field without moving a box;
- an engine draws a system color that a row reads as something else;
- `material-x/link-icon-button-1` or #525 merges while this unit is in progress, and its elements take more than a row.

## Not in this unit

- **RTL** is `repo:RF-134`.
- **A real contrast theme, Windows and Safari.** The readings are the engines' emulation.
- **Hover and press in forced colors** (`RD-123` property 10).

## Rulings on the feature proof (2026-12-05)

**By the architect, on the coordinator's task,** on the [feature proof](../reviews/forced-colors-1/feature-proof-claude.md) of #557 at `e40026037`, read at `bba18b5a1`, and on #240 at revision 1. #240 is amended to revision 2 for `reviewer-1`, `reviewer-4` and `reviewer-6`. The review's confirmations stand: the cards, and the dashed error edge in its five forms, are consistent with `RD-123`.

| Finding | Ruling | Route |
| --- | --- | --- |
| `reviewer-1` (A) | The implementer's `forced-color-adjust: none` on the five parts is ruled. On the checkbox's mark it is within `RD-123` property 2 as written, because the rule draws the mark entirely in system colors and nothing is slotted there. On the four parts that hold slotted content, [`repo:RD-127`](../decisions/RD-127.md) decides it: `none` stays, the component draws each assigned element in the fill's content color over any color the author gives it, an assigned avatar is a `Canvas` surface under `CanvasText`, and an assigned image or video keeps `auto`. The descendants of an assigned element are the author's. The [reading](checks/backplate.txt) shows why no other form is readable in both engines | The implementer, work items 2 and 6 below |
| `reviewer-2` (B) | The rows' place is changed, not the workflow, so this unit doesn't wait on `.github/`. `baselines.yml`'s pathspec `'packages/*/tests/**/__screenshots__/**'` misses `tests/__screenshots__`, which is a defect of the workflow whatever this unit does. Its repair is the owner's, and it is proposed to him as a finding. `split-button-sizes-chromium-linux.png` in #558 is #552's noise and not this unit's change. #240's witness 1 reads the proposal that merges with the unit, and #558 isn't it, because it lacks the unit's 24 images | The implementer, work item 1. The coordinator, for the new `record-baselines` run, #558's replacement and the split button's image under #552. The owner, for the pathspec |
| `reviewer-3` (B) | No contract change: #240's witness 3 already asks for the selected option's `HighlightText` content and for a disabled selected option's `GrayText` fill and `Canvas` content. The rows are missing | The implementer, work item 3 |
| `reviewer-4` (B) | The pixel rows must fail without the mark's `none` in both engines, which both show (Firefox: 72 and 108 pixels against 315 and 306). #240's witness 3 now asks for content on the fill to be read by its pixels | The implementer, work item 4 |
| `reviewer-5` (C) | The report is the record that the acceptance reads, so it states what holds at the head that the pull request proposes | The implementer, work item 5 |
| `reviewer-6` (C) | #240's witnesses now name the rows that pass at `9a0357551` too: the box rows, the absent edges, the error field's unmoved box and the unchecked box's edge. Each guards a state that already holds there | None: #240 at revision 2 |

**Work, on this branch, in order:**

1. **Move** `tests/forced-colors.spec.browser.test.ts` and `tests/forced-colors.visual.browser.test.ts` into `packages/material-x/tests/forced-colors/`, so that `baselines.yml`'s pathspec collects the visual rows' images. The two files stay together. Nothing in `.github/` changes, so the pull request keeps `record-baselines`.
2. **`RD-127` properties 1 and 2** in the four parts' sheets, with the rows of #240's witness 11. The probe's second test shows that a shadow style reaches an assigned element over an inline `!important` ([reading](checks/backplate.txt)). The mechanism is the implementer's.
3. **`reviewer-3`'s rows:** the selected option's content in `HighlightText`, and a disabled selected option, `GrayText` under `Canvas`, each failing without its declaration in each engine that emulates forced colors.
4. **The pixel rows of #240's witness 3:** the checked and the indeterminate box fail without the mark's `none` in both engines, with a comment that says what each engine paints. A row reads the text of an element assigned to a selected list item on its fill, and fails without the slot's `none` in an engine that paints a backplate, which the reading shows Chromium does and Firefox doesn't.
5. **The report** at the new head: the number of images, the navigation bar's image that changes as `RD-123` property 4 asks, the sizes at that head, and what items 1 to 4 changed. `RD-127`'s status sentence gets _"**Implemented** by #557"_.
6. **The documentation patch,** [`accessibility-forced-colors.md`](accessibility-forced-colors.md), gains `RD-127` property 3's text.

**Stopping boundary,** besides the plan's: an assigned element that the component can't draw in the content color in one of the two engines; an assigned avatar that can't be a `Canvas` surface without moving a box.

**Next:** the implementer, then a feature proof of the repairs. The `baselines` inspection of `repo:RD-112` stays pending until its agent reaches `main` (#539).

## The remediation's `!important` and the surviving mutations (2026-12-05)

**By the architect, on the coordinator's task,** on the report's section _The feature proof's remediation_ at `048bfa3a3`.

- **The seven `!important` declarations** aren't settled by `repo:RD-78` as written: its definition of a page rule doesn't reach an assigned element, and its reason does. The owner ruled `RD-78`, so [`repo:RD-127`](../decisions/RD-127.md) Q1 asks him, and recommends (b): no `!important`, and an assigned element that the author colors is the author's. #240's _Questions_ links it. Under (b), the implementer drops `!important` from the seven declarations and reads witness 11 with an assigned element that the author doesn't color. Under (a), the declarations stay, and `RD-78`'s exception is written into `CONTRIBUTING.md` §CSS in a documentation unit of its own.
- **M3 and M6 surviving is accepted, and no row is owed.** In both engines' emulated palettes, `Canvas` and `HighlightText` compute to the same color, so a computed color or a pixel can't separate a disabled selected element's content from a selected one's. The rows assert `Canvas`, and they fail at `9a0357551`, where that content was a forced mix. They would separate the two in a palette where the colors differ. The same holds for every _"`GrayText` under `Canvas`"_ row of `RD-123` property 4.
- **Next:** the feature proof of the repairs waits for Q1's answer, because (b) changes the seven declarations and witness 11's rows.

## RD-127 Q1 answered (2026-12-05)

**By the architect, on the coordinator's task.** The owner answered [`repo:RD-127`](../decisions/RD-127.md) Q1 (b): no `!important`. `RD-127` properties 2 and 3 are amended in place, and #240 is at revision 4 for witness 11.

**Work, on this branch, in order:**

1. **The seven declarations lose `!important`,** in the four sheets that the report's section _The feature proof's remediation_ lists. A declaration that no row needs, because the assigned element already inherits the content color from its slot, is removed rather than kept without a witness. One that outranks the package's own color on an assigned element, such as a slotted `mx-icon`'s or the avatar's, stays.
2. **Witness 11's rows** read an assigned element that the author doesn't color, among them one that the package's own sheet colors where the part has one. Each row fails without the declaration that it reads, in each engine that emulates forced colors. The rows for an author-colored element in the unselected or unchecked element stay.
3. **The documentation patch,** [`accessibility-forced-colors.md`](accessibility-forced-colors.md), says that an assigned element that the author colors, and anything inside it, keeps the author's color on a selected fill, and that the author draws such content in system colors under `@media (forced-colors: active)`.
4. **The report,** at the new head: what items 1 to 3 changed, the witnesses, and the sizes. `RD-127`'s status sentence gets _"**Implemented** by #557"_ after the amendment's _Unimplemented_.

**Stopping boundary:** an assigned element that the package colors and that its forced-colors rule can't draw in the content color without `!important`.

**Next:** the implementer, then the feature proof of the repairs.

## Ruling on the repairs' feature proof: images in the other parts (2026-12-05)

**By the architect, on the coordinator's task,** on `reviewer-3` (B) of the [feature proof of the repairs](../reviews/forced-colors-1/feature-proof-repairs-claude.md), at `3a9a61497`, read at `79c8abcc3`, with its [transcript](../reviews/forced-colors-1/checks/repairs-3a9a61497.txt) §2, mutations Mb, Mn and Mo.

- **The rows are owed.** [`repo:RD-127`](../decisions/RD-127.md) property 2 keeps an assigned image's or video's forcing on every part that property 1 names, and #240's witness 11 is that property's witness. The witness tied its image to the selected list item by an antecedent that its sentence didn't mean to narrow, so it is met as worded and still doesn't witness the property. Without a row, the declaration in the button's, the navigation item's and the option's sheet can go and nothing fails, while an image there loses the user's forced colors.
- **#240 is amended to revision 5:** witness 11 names the image rows for each kind of element in property 1's list, says that they pass at `9a0357551` too, where nothing set `none`, and asks each to fail without its own element's declaration in each engine that emulates forced colors. The list item's present row is one of them.
- **No change to `RD-127`.**

**Work, on this branch:** the rows that #240's witness 11 asks for at revision 5, beside the list item's row, and the report's witness table with them.

**Next:** the implementer, with the repairs of `reviewer-1`, `reviewer-2` and `reviewer-4`.
