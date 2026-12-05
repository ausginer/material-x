# PR #557 — feature proof of the repairs (#240 r4, `repo:RD-123`, `repo:RD-127`)

**Files read at:** `3a9a61497`, the head of PR #557 (`material-x/forced-colors-1`), pulled in slot g on 2026-12-05. The repairs run from `bba18b5a1` to `3a9a61497`: `7d2ef0d55`, `036d2495f`, `048bfa3a3` and `3a9a61497`, with `main` merged at `ae461146e`. Each mutation was written into slot g's sources and restored after its run, and the tree is clean. Browsers: Playwright's Chromium 158 and Firefox 159, one at a time. WebKit doesn't emulate forced colors, and the row file skips its rows there.

**Subject:**

- #240 at revision 4, read with `.scripts/finding.ts 240 r4`, with decisions at `26089de4a`: `RD-123` properties 1 to 11, and `RD-127` as amended for the owner's answer (b) to its Q1;
- the [plan](../../forced-colors-1/forced-colors-plan.md)'s _Rulings on the feature proof (2026-12-05)_ and _RD-127 Q1 answered (2026-12-05)_;
- the [report](../../forced-colors-1/forced-colors-report.md)'s _The feature proof's remediation_ and _RD-127 Q1 answered_, with `checks/remediation-witnesses.txt` and `checks/rd-127-q1-witnesses.txt`;
- [my feature proof](feature-proof-claude.md) at `bba18b5a1`;
- the baselines proposal, PR #558, at `4ebacb3fd`.

Evidence: [`checks/repairs-3a9a61497.txt`](checks/repairs-3a9a61497.txt), with [`probes/repairs-mutations.sh`](probes/repairs-mutations.sh), [`probes/disabled-field-content.probe.ts.txt`](probes/disabled-field-content.probe.ts.txt) and [`checks/images/checkboxes-zoom.png`](checks/images/checkboxes-zoom.png).

**Verdict: findings. Nothing is accepted, and #558 can't merge as it is.** The first feature proof's six findings are repaired, and `RD-127` as amended holds in Chromium and Firefox. But:

- reviewer-1 (A): under forced colors, a disabled text field and select draw their label, value and supporting text at opacity 0.38. My first feature proof missed it;
- reviewer-2 (B): three of #558's images don't show what their rows say: the indeterminate checkbox, the split button's arrow and the closed extended FAB;
- reviewer-3 (B): no row reads `RD-127` property 2's `forced-color-adjust: auto` on an image in a checked button, a selected navigation item or a selected option;
- reviewer-4 (C): the report misses an image that changes, and one of its claims doesn't hold.

## `verify`

Run [47566662280](https://github.com/ausginer/material-x/actions/runs/47566662280) on `3a9a61497` (`pull_request`) **failed**, in `chromium` alone:

- `chromium` (145820035160): 27 of 9135 rows fail, all of them visual:
  - the 24 rows of `forced-colors.visual.browser.test.ts`, whose images are in #558;
  - `navigation-bar`'s and `navigation-rail`'s forced-colors rows, whose changed images are in #558;
  - `split-button.visual`'s _"sizes, closed and open"_, by 4 pixels. That is #552, open, on unchanged code, and #558 leaves the image out. It can fail again after #558 merges.

  Every other row passes, `forced-colors.spec.browser` (171) and `axe.browser` (119) included.

- `firefox` (145820035108): 190 files passed and 1 skipped. `forced-colors.spec.browser` passes 171 rows, and `axe.browser` runs in Chromium only.
- `webkit` (145820035109): 189 files passed and 2 skipped. `forced-colors.spec.browser` skips its 171 rows there by design.

## The first feature proof's findings

- **reviewer-1 (A), repaired** under `RD-127` as amended. A selected or checked part keeps `forced-color-adjust: none`, and no declaration is `!important`. In the green theme, an assigned element that the author doesn't color computes `HighlightText` on each part of property 1, and `Canvas` disabled. An author-colored element in an unselected element is forced. The avatar is `Canvas` under `CanvasText`, and an image in a list item keeps `auto`. The mutations below fail these rows in both engines.
- **reviewer-2 (B), repaired.** The rows are in `tests/forced-colors/`, and #558 holds their 24 images.
- **reviewer-3 (B), repaired.** M9 and M10 fail the option rows in both engines.
- **reviewer-4 (B), repaired.** M11 fails both pixel rows in both engines, and the comment says what each engine paints.
- **reviewer-5 (C), partly repaired:** see reviewer-4 below.
- **reviewer-6 (C), repaired** in #240's text since revision 2.

## Mutations

### Repeated in Chromium and Firefox

The spec file, 171 rows, under each mutation ([script](probes/repairs-mutations.sh), [transcript](checks/repairs-3a9a61497.txt) §2). Unmutated, 171 rows pass in each engine.

| Mutation | Chromium | Firefox |
| --- | --- | --- |
| D1, the checked button's assigned `HighlightText` | 2: the two icons | 2 |
| D2, the disabled checked button's assigned `Canvas` | 3 | 3 |
| D3, the avatar's `background: Canvas` | 1 | 1 |
| D4, the avatar's `color: CanvasText` | 1 | 1 |
| M8, the list item's image `auto` | 1 | 1 |
| M12, the list item's slot `none` | 1, the pixel row | 0, because Firefox paints no backplate (`RD-127`, the row's comment) |
| Mh, the checked button's `.host` `none` | 4: the assigned icons | 0, because Firefox paints no backplate and keeps `HighlightText` (`RD-127` _Rejected_) |
| P1, `none` on every list item's slots | 6: the five unselected author-colored rows and the avatar | 6 |
| P1o, `none` on every option's slots | 2: the unselected author-colored rows | 2 |
| M9, the option's `HighlightText` label | 2 | 2 |
| M10, the disabled selected option's `GrayText` fill | 1 | 1 |
| M11, the checkbox mark's `none` | 2 | 2 |
| Mi, the navigation item's icon and label `none` | **0** | **0** |
| Ms, the option's slot `none` | **0** | **0** |
| Mb, Mn, Mo, an image's `auto` in the checked button, the navigation item and the option | **0** each | **0** each: reviewer-3 |

Where the engines differ, the difference is one that the contract or the row states.

**The visual rows** under the four `none` mutations, in Chromium (§3). #558's images differ from this machine's rendering by 472 to 7776 pixels in every row. So I recorded the 24 rows here with the tree unmutated, confirmed a clean rerun, ran each mutation, and removed the local images:

- Mh fails the two switch-button images and the group's;
- Mi fails the navigation items' image;
- Ms fails the open select's;
- M12 fails the list items'.

So the `none` parts that no spec row catches are caught by the images, in the engine that paints the backplate.

### Read from the implementer's record

The record's witnesses for the three kept declarations and the avatar are reproduced above. The record says that the four removed declarations failed no row in the green theme. That was read before they were removed, so it can't be repeated. At the head, the witness-11 rows of those parts pass without them, in both engines. M3 and M6 survive and are accepted with no row owed, as the plan's ruling records.

## reviewer-1 (A) — a disabled field draws its content at opacity 0.38 under forced colors

- **Current behaviour.** Under forced colors, in a disabled `mx-text-field`, `mx-multiline-text-field` or `mx-select`, filled or outlined, several parts compute `opacity: 0.38`: the shadow `label`, `.input`, `.support` and `.counter`, and the `lead` and `trail` slots. That holds in Chromium and in Firefox. The value, the label and the supporting text therefore draw at 0.38 opacity: GrayText (96, 0, 0) in Chromium paints the label no darker than (194, 157, 157). In #558's `forced-colors-fields` image, the disabled column's underline is GrayText (96, 0, 0), and its label and supporting text are pale. The control in §3, which takes `disabled.styles.css` out under forced colors, changes both field images.
- **The cause, as read.** `core/styles/field/field.styles.css`'s forced-colors block sets `opacity: 1; color: GrayText` on `:host(:disabled) .input, .label, …`. `core/styles/field/disabled.styles.css` sets `opacity: var(--_…-opacity)` on `:host(:disabled) .input`, `.label`, `.lead`, `.trail`, `.support` and `.counter`, with the same specificity. `text-field/styles/default/main.css.ts` and `select/styles/default/main.css.ts` join it after the field sheet, so it wins by order.
- **Contract.**
  - `RD-123` property 2: _"A part drawn in a system color is drawn opaque: no `color-mix()`, no alpha and no `opacity` below 1."_
  - Property 5: _"every disabled element draws its content and its edges in `GrayText`."_
  - The report's table says _"A disabled field's indicator and text are `GrayText` at opacity 1"_. The documentation patch says _"A part drawn in a system color is opaque."_
- **Why it is a problem.** A contrast-theme user reads a disabled field's label and value at 38 % of `GrayText`, which no contrast theme guarantees. The rule that the unit wrote for it never applies. No spec row reads a disabled field's content, so nothing fails. My first feature proof's mutations removed only the edge's `GrayText`, and I didn't read the content.
- **Evidence.**
  - [Probe](probes/disabled-field-content.probe.ts.txt), [reading](checks/repairs-3a9a61497.txt) §4, in both engines;
  - #558's image, §5;
  - the control in §3.
- **Required property.** Under forced colors, a disabled field's content and edges are `GrayText` at opacity 1, in each engine that emulates forced colors. A row fails without the rule that gives it.
- **Route.** The implementer. `RD-123` properties 2 and 5 already state it.

## reviewer-2 (B) — three of #558's images don't show what their rows say

The forced-colors fixture sets `--md-icon-font: Switch Icons`. `switch-icons.ttf` holds only `check` and `close`, and the property inherits into each element's own `mx-icon`.

- **`forced-colors-checkboxes`.** The row's order is rest, error and disabled, each unchecked, checked and indeterminate. The three indeterminate boxes draw a check, the same as the checked ones ([zoom](checks/images/checkboxes-zoom.png)), because `check_indeterminate_small` has no glyph in that font. The checked mark's `check_small` draws as `check` too. `checkbox-states-chromium-linux.png`, the checkbox's own row, draws the dash.
- **`forced-colors-group-and-split`.** Each split button's trailing part draws a letter where its `keyboard_arrow_down` should be. The split button's own row loads a family that holds that glyph.
- **`forced-colors-fabs`.** The fixture puts `<mx-icon>` in the default slot, which `fab.ts` documents as _"Label content for extended FAB"_, and not in `slot="icon"`. So every FAB draws its icon as part of the label, and the `extended="closed"` FAB, which hides its label, draws an empty box.
- **Contract.** #240's witness 9: _"a visual row in forced colors for each family: … the FAB; the checkbox in each state; … the open split button"_. The README of `tests/support/fonts/` says of a missing glyph: _"Add the glyph and regenerate rather than accepting such a baseline."_
- **Why it is a problem.** The owner reviews these images as the forced-colors rendering that mustn't change. They show a check for the indeterminate state, letters for an arrow, and no icon in the closed FAB. A regression of those parts couldn't show in them.
- **Evidence.** #558 at `4ebacb3fd`, [§5](checks/repairs-3a9a61497.txt). `src/button/split-button.tpl.html`'s `keyboard_arrow_down`, and `src/fab/fab.ts`'s `@slot` lines.
- **Required property.** Each forced-colors image draws its elements with their own glyphs and slots, in the states that its row names.
- **Route.** The implementer: the fixtures.

## reviewer-3 (B) — no row reads the image's `auto` in three of `RD-127` property 1's parts

- **Current behaviour.** Three rules give an assigned `img` or `video` `forced-color-adjust: auto`: `:host(:state(checked)) ::slotted(:is(img, video))` in the button's sheet, `&::slotted(:is(img, video))` in the navigation item's, and `::slotted(:is(img, video))` in the option's. With each removed alone, the 171 rows pass in Chromium and in Firefox (Mb, Mn, Mo). Only the list item's image has a row (M8).
- **Contract.** `RD-127` property 2: _"An image or a video assigned there keeps `forced-color-adjust: auto`"_, on every part that property 1 names. #240's witness 11 asks for the row in a selected list item only, so the witness is met as worded.
- **Why it is a problem.** Without its rule, an image in a checked button, a selected navigation item or a selected option inherits `none`, and the user's forced colors don't reach it, and no row fails.
- **Evidence.** [Transcript](checks/repairs-3a9a61497.txt) §2, Mb, Mn and Mo.
- **Required property.** A row fails in each engine that emulates forced colors when the image's `auto` is removed from any part that property 1 names.
- **Route.** The architect: whether witness 11 owes these rows.

## reviewer-4 (C) — the report misses an image that changes

- **The rail's image.** The report's _Images_ says that `navigation-bar-forced-colors-chromium-linux.png` is the existing image that changes. #558 also changes `navigation-rail-forced-colors-chromium-linux.png`, #525's. Its selected item gains the `Highlight` indicator, and its FAB a 1px `CanvasText` edge, as `RD-123` properties 4 and 3 ask. The change is right, and the record doesn't name it.
- **The disabled field's opacity:** reviewer-1.
- **Required property.** The report states every image that changes and what the head draws.

## Baselines: PR #558

**The proposal:** base `material-x/forced-colors-1`, recorded commit `3a9a61497`, head `4ebacb3fd`. It has 26 images: the 24 forced-colors images, new under `tests/forced-colors/`, and the navigation bar's and the rail's forced-colors images, changed. It has no split-button image.

**The `baselines` pass.** `.claude/agents/baselines.md` is on `main`, and this session didn't have the agent type when it started. I ran its definition as a read-only sub-agent, on Sonnet, with the definition's procedure. It approved all 26 images. It read the M3 pages `m3-spec/pages/components/navigation-bar.md`, `navigation-rail.md` and `menus.md`, and no page states forced-colors drawing. I viewed the images myself, and I don't confirm its verdict on five:

- **Hold:**
  - `forced-colors-checkboxes`, `forced-colors-group-and-split`, `forced-colors-fabs` (reviewer-2). The sub-agent read the indeterminate boxes as dashed: they are the unchecked error boxes;
  - `forced-colors-fields` and `forced-colors-fields-outlined`, whose disabled column draws reviewer-1's defect.
- **Approve, viewed:**
  - the buttons and the disabled buttons;
  - the switch buttons and the disabled switch buttons;
  - the list items, the navigation items, the open select and the open menu;
  - the two changed images. The bar's selected item gains the `Highlight` indicator under a `HighlightText` icon. The rail's item does too, and its FAB gains its edge. Each difference is the unit's change.
- **Approve, on the sub-agent's reading only:**
  - the cards, the loading indicators and the sortable list;
  - the eight focused-field images.

**#558 can't merge as it is.** Five images hold. When reviewer-1 and reviewer-2 are repaired, the images change, and a new `record-baselines` run proposes them. `verify` can still fail after that on #552's split-button image, which isn't this unit's.

## Scope

- **Covered:**
  - the repairs' source diff, line by line, and `RD-127` as amended;
  - the affected files, unmutated in Chromium: 42 files, 2646 passed, 1 skipped;
  - 18 runs of the spec file in Chromium and Firefox, 17 of them mutations;
  - the visual rows under five mutations in Chromium, on local recordings;
  - the disabled-field probe in both engines;
  - #558's 26 images;
  - `verify` on the head;
  - the documentation patch and `RD-127`'s status sentence.
- **Not covered:**
  - the sizes, which I didn't re-measure. CI's `measurements` passed;
  - WebKit, Safari, Windows and a real contrast theme;
  - a pixel comparison with CI's rendering;
  - the cards', loading indicators', sortable list's and focused fields' images beyond the sub-agent's reading;
  - #546's link forms, which aren't on `main`.
