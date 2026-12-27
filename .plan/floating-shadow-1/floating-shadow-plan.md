# The floating toolbar's shadow (#949)

Architect, 2026-12-22, on `material-x/floating-shadow-1`, from `main` at `55f1570bb`. The contract is [#949](https://github.com/ausginer/material-x/issues/949) r1. The governing decisions are [`repo:RD-198`](../decisions/RD-198.md) property 6, the container's elevation, and [`repo:RD-161`](../decisions/RD-161.md) property 3, the class `host`. This unit implements them and changes neither, so it mints no decision.

The owner allowed one architect session to decide, implement and test this unit, on 2026-12-22, as part of a trial.

## Cause

The container `<div class="host" part="container">` takes the shared sheet `core/styles/elevation/elevation.styles.css`, which is written for a native container. It puts one layer on `.host` and two on `.host::before` and `.host::after`, and leaves the pseudo-elements' `content` to each component. The toolbar's sheet gives none, so the two boxes don't exist.

The row for the elevation passes, because `getComputedStyle(box, '::before').boxShadow` computes for a pseudo-element that isn't generated.

## Design

**The container draws the three layers in its own `box-shadow`, as one list,** and no longer has the class `host`.

- The template's element has the class `container` and keeps the part `container`.
- The toolbar no longer adopts the shared elevation sheet. Its own sheet sets `--_level` on the host, renders `elevationTokens` there, and gives the container the list of the three layers. `mx-rich-tooltip`, `mx-dialog` and `mx-snackbar` draw their surfaces' elevation the same way.
- The container stays `position: relative`, which the shared sheet gave it. Without it, a toolbar that is an item of a page's flex or grid container would paint its shadow under the background of the next item. The host is `inline-flex`, so in a block container its shadow is over the background of the block that follows in either case.

**Why this and not the `content` of the two boxes.** Property 3 of `RD-161` takes the class away anyway, and the shared sheet selects by the class. A pseudo-element's shadow also stays when the page sets `box-shadow: none` on the part, which is the rule in the toolbar's documentation. With one list on the part, that rule removes the whole shadow with no code for it.

**Rejected.**

- **Drawing the shadow on the host,** as `mx-card` does. The floating toolbar's host holds the container and the FAB beside it, and has no surface.
- **Making the shared sheet select another class too.** The elements that its `.host` rules select are all native containers' elements, and the pseudo-elements would stay. `mx-card`, `mx-menu` and `mx-list-item`, which are host boxes, adopt the sheet too, but have no `.host`.
- **A new shared sheet for a list of three layers on a part.** Four components would share one declaration, each on another selector.

## Properties and witnesses

A row is in Chromium, Firefox and WebKit through CI.

1. **The container paints the three layers that its `container.elevation` gives.** Row: _"should draw the set's container elevation"_ in `tests/toolbar/floating-toolbar.spec.browser.test.ts`, for each `layout`. Witness: it fails on the toolbar's source of `55f1570bb`. The baselines of the four floating toolbars outside forced colors change.
2. **`mx-floating-toolbar::part(container) { box-shadow: none; }` removes the whole shadow.** Row: the page has the documented rule, and the container draws none of the three layers. Witness: it holds on the source of `55f1570bb`, and fails when the layers are painted by the container's pseudo-elements.
3. **A row that expects a visible elevation layer from a pseudo-element fails when that pseudo-element isn't generated.** The tests read such a layer through one function, which gives `none` for a pseudo-element whose `content` computes to `none`. It serves `renderedLayers`, the interactive cards' shadow and the chips' shadow, which are all the readers of a row that expects such a layer. Witness: without the `content` in the sheets of the FAB, of the elevated button, of the elevated chip and of the interactive card, a row of each fails.
   - **A row that expects no visible layer may pass without the boxes,** because nothing is painted. Examples are the row of property 2, the row of the filled `mx-button` at level 0, which generates no boxes, and the flat chips' rows. A row that expects transparent layers by their values is stricter and fails: _"should draw mx-card's shadow"_ for the filled and the outlined `mx-button-card` and `mx-link-card`.
   - **A row that compares two elements may pass when neither has the boxes,** so it isn't what guards a layer. An example is the card's row in `tests/default-keywords.browser.test.ts`, which compares a card with `variant="filled"` with one without `variant`. It reads through the function, so it fails when only one of the two generates the boxes. When neither does, _"should draw mx-card's shadow"_ fails.
4. **In a page's flex or grid container, the toolbar's container is painted over the item that follows the toolbar,** as on `main`. Row: in a flex column, the next item overlaps the container, and the point where they overlap hits the toolbar. Witness: it fails without `position: relative`, and holds on the source of `55f1570bb`.
5. **No element of `mx-floating-toolbar` has the class `host`,** and no sheet of it selects the class (`RD-161` property 3). Witness: the template and the sheets, read.
6. **Nothing else changes.** The sizes, spaces, colours, corners, forced-colors edge and the FAB's own colours and elevation are as on `main`: the existing rows pass, with only their selector for the container changed. The forced-colors baseline of the floating toolbar and the docked toolbar's baselines don't change.

## Files

- `packages/material-x/src/toolbar/`: `floating-toolbar.tpl.html`, `floating-toolbar.ts`, `styles/floating/main.css.ts`, `styles/floating/main.styles.css`, `styles/floating/tokens.ts`.
- `packages/material-x/tests/`: `support/elevation-layers.ts`, `toolbar/floating-toolbar.spec.browser.test.ts`, `card/interactive-card.spec.browser.test.ts`, `chip/chip.spec.browser.test.ts`, `default-keywords.browser.test.ts`, the container's selector in `forced-colors/forced-colors.spec.browser.test.ts`, and a comment in `toolbar/toolbar.visual.browser.test.ts`.
- No document of the component changes: `floating-toolbar.mdx` already states the rule of property 2, and it becomes true of the whole shadow.

**Baselines.** The pull request has the label `record-baselines`, and the owner merges the proposal. The visual rows' frame keeps its padding of 16px, which cuts the shadow 5px before its end under the container (amendment 2).

## Property 4 of the issue: `architecture.md`

It is project documentation, with a pull request of its own that the coordinator routes, after this unit merges. In `.agents/docs/architecture.md` §Components, the paragraph _"Each component is in one of five categories"_ loses this sentence, and nothing takes its place:

> The container that `mx-floating-toolbar` draws has the class too, which is a defect ([#949](https://github.com/ausginer/material-x/issues/949)).

The sentence before it, _"The class `host` is only on an element that stands for the host in the shadow tree: …"_, then states the rule with no exception. That pull request closes #949.

## Amendment 1, 2026-12-22, after the code started

Property 4 said _"over the content in the flow that follows the toolbar"_, with a row in a block container, and the design gave the same reason for `position: relative`. Both were wrong: the mutation without `position: relative` passed that row, because the host is `inline-flex` and is painted over the background of a block that follows it. The declaration has an effect when the toolbar is an item of a flex or grid container. The property, its row and the reason now name that case.

## Amendment 2, 2026-12-23, after the feature proof

The [feature proof](reviews/feature-proof-claude.md) at `87f4f16dc` has two findings of tier C. Both are true, and both are repaired in text. No code of the component and no assertion changes, and the baselines proposal #985 stands.

- **`reviewer-1`, accepted.** Property 3 said that the function serves _"all the places that read an elevation layer from a pseudo-element"_, and named the card's row in `default-keywords.browser.test.ts` as one that expects a layer. _Rejected_ said that _"every other user of that sheet is a native container"_. Property 3 now names the readers of the rows that expect a layer, and each kind of row that passes without the boxes. #949 r2 has the same property. The wider property, that every row that reads such a layer fails, isn't wanted: it would make a row that rightly expects no shadow fail.
- **One statement of the report doesn't hold:** that the change of `default-keywords.browser.test.ts` _"has no effect on what a row catches"_. With the interactive card's boxes generated only under `:host([variant])`, two of its rows fail, and with the file of `55f1570bb` they pass. So the change stays.
- **`reviewer-2`, accepted as a wrong comment, without a larger frame.** The comparator counts no difference between white and a level of 253 or more. Every row of pixels that the frame cuts off is at 253 or more, so a larger frame's comparison wouldn't see them disappear, and a stronger shadow changes the rows inside the frame too. A larger frame would change five images, the forced-colors one among them, for the owner to review again. The comment now says what the frame leaves out. The elevation row of property 1 reads the whole value of each layer.

The readings are in [`checks/feature-proof-answers.txt`](checks/feature-proof-answers.txt), and the comparator's probe in [`probes/comparator-levels.ts.txt`](probes/comparator-levels.ts.txt).

## Amendment 3, 2026-12-23, after the recheck

`reviewer-3` of the [recheck](reviews/feature-proof-claude.md) at `54c4e3fe7`, tier C, is accepted. Property 3 said that a row that expects no visible layer _"passes"_ without the boxes, and gave a list that read as complete. Four rows of the interactive cards expect no visible layer and fail without the boxes, and the list left out the row of property 2. The property now says _"may pass"_, as #949 r2 does, for these rows and for those that compare two elements, and gives examples in place of a list. Nothing in the unit depends on a complete list, and a new row would make one wrong again. No code, test, witness or image changes.
