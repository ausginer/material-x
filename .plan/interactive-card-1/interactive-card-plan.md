# The interactive card: `mx-link-card` and `mx-button-card` — plan

**Status: decided as [`repo:RD-120`](../decisions/RD-120.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-04, on the coordinator's task for #533, on `material-x/interactive-card-1` from `origin/main` at `801b1a758`. It is unit W6 of `RD-110` ([landing design plan](../landing-design-1/landing-design-plan.md#the-components-the-site-needs)). Where `RD-120` and this plan differ, the decision governs. Size: _medium_. The plan and its implementation share this branch.

**Amended 2026-12-05 by the architect,** on the four findings of #547's [feature proof](../reviews/interactive-card-1/feature-proof-claude.md) at `99f3c4dd2`, on the coordinator's task, read at `a51bc0b34`. [The feature proof's findings](#the-feature-proofs-findings) routes them. reviewer-1 waits for the owner's answer to `RD-120`'s [533-Q1](../decisions/RD-120.md#533-q1--is-each-interactive-cards-host-its-box-as-mx-cards-is). _Work_ items 5 to 7 are the other three, **ready for the implementer now.**

**Amended again 2026-12-05 by the architect,** at `3ae5a39f0`, on the owner's answer (a) to 533-Q1, relayed by the coordinator: both cards' hosts are their box. `RD-120` property 2 and `RD-81` property 2 are amended. [The button card's box](#the-button-cards-box) holds the readings, IC-2 and the tests' grid row changed, and [item 8](#item-8-the-box-host) is **ready for the implementer.** IC-2 said before: _"The native element is the card's box, and the host has none (`display: contents`)."_ and _"`::part(impl)` takes a page's layout and box declarations: a `grid-column` there places the card in a grid."_ The tests' last contract was _"`::part(impl)`'s `grid-column`"_.

## Inputs

- **Records:** `RD-110` and the landing design plan's _The components the site needs_, W6's row and what W6 owes the site; `RD-53` and the [card plan](../card-1/card-plan.md), with `RD-53`'s notes; `RD-78`; `RD-81`; `RF-122`.
- **Code at `801b1a758`:** `packages/material-x/src/card/`; the native containers `button/link-button.ts` and `button/ButtonCore.ts`, `list/ListInteractiveItemCore.ts` and `list/list-link-item.ts`; `core/traits/linkable.ts` of `@ydinjs/core`; the ripple, focus, press-target and elevation sheets of `core/`.
- **Spec copy:** `m3-spec/pages/components/cards.md`, page release 2026-11-19_06-20-01, and its images `specs-3`, `specs-6` and `specs-9` (each variant's states).
- **The design's States board,** `states-hover-focus-pressed-dark.png` in the main checkout's git-ignored `.coordinator/landing-screenshots/sketch-3/`: the _Coverage tile_ row and the board's notes. Read, not copied.
- **No owner hypotheses** for this unit.

## Readings

### Material's card pages

- _Accessibility_, _Interaction & style_: _"A card can be a non-actionable container that holds actions like buttons and links, or it can be directly actionable without any buttons or links. This is to avoid stacking actionable elements. An action shouldn't be placed on an actionable surface."_
- _Touch_ and _Cursor_: a directly actionable card ripples across the card when tapped or clicked, and has a hover state. Non-actionable cards have neither.
- _Focus_: _"Directly actionable cards are tab stops."_ _Keyboard navigation_: Tab moves to the next card container, and Space or Enter confirms the action.
- _Labeling elements_: _"Directly actionable cards can have the **button** or **link** role, depending on how they're used."_ _"If an image in a card is purely decorative, hide it from screen readers."_
- _Guidelines_, _Actions_, _Primary action area_: _"Cards can be one large touch target triggering an expanded detail screen."_
- _Specs_: each variant has five states, hovered, focused, pressed, dragged and disabled. The images draw a shadow on hover, the focus indicator outside the container, the ripple on press, and faded content when disabled.

### The card sets

`md.comp.elevated-card`, `filled-card` and `outlined-card` give, beside the enabled tokens that `mx-card` reads:

| Group | Tokens | Values |
| --- | --- | --- |
| `hover`, `focus`, `pressed` | `state-layer.color`, `state-layer.opacity` | `on-surface`; 0.08, 0.1 and 0.1 (`md.sys.state.*`) |
| `hover`, `focus`, `pressed` | `container.elevation` | elevated 2, 1, 1; filled 1, 0, 0; outlined 1, 0, 0 |
| `focus` | `indicator.thickness`, `indicator.outline.offset`, `indicator.color` | 3px, 2px (`md.sys.state.focus-indicator.*`), `secondary` |
| `hover`, `focus`, `pressed`, outlined only | `outline.color` | `outline-variant`, `on-surface`, `outline-variant` |
| `dragged`, `disabled` | elevation, state layer, container color and opacity, outline opacity | not read in this unit |

No token gives a press transform, and no token gives the disabled content's color.

### The States board, _Coverage tile_

From left to right: enabled, a light container with no layer; hovered, a darker layer; focused, the layer and a dark ring outside the container that follows its corners; pressed, the layer, slightly smaller; dark, the same tile on a dark scheme. The tile holds an icon in a shape and the label _Buttons_. The board's notes say: _"State layer: the element's content colour over its container, at 8% for hover and 10% for focus and press (md.sys.state.\*)."_ _"Focus ring: 3 px in secondary, 2 px offset, on keyboard focus only (:focus-visible)."_ _"Press: a 0.95–0.98 squash, and buttons morph to a 12 px corner; both on the fast spatial spring."_

The layer and the ring are the card sets' values above. The squash is not in the card's pages or sets ([below](#what-the-site-gets)).

### What `inert` does inside a card that is one link or one button

[`inert-content`](probes/inert-content.mjs) ([reading](checks/inert-content.txt)), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2. A stand-in element with the planned structure: a shadow root that delegates focus, one `<a>` or `<button>` holding the slot, and a host with `display: contents`. Inside each card, a `<button>` as a live instance and a label, _Buttons_. The engines agree on each line, except the name, which was read only in Chromium:

| The live instance | Tab stops | Pointer over the instance | A click on the instance | The card's name (Chromium) |
| --- | --- | --- | --- | --- |
| Plain | The card, then the instance | The card and the instance are `:hover` | The card activates, and the instance gets the click first | Link and button: _"Get started Buttons"_ |
| `inert` | The card only | The card is `:hover`, and the instance isn't. The hit test finds the card | The card activates | Link and button: _"Buttons"_ |
| `aria-hidden="true"` | The card, then the instance | As plain | As plain | Link: _"Buttons"_. Button: _"Get started Buttons"_ |

So `inert` on the instance meets each part of W6's requirement, and `aria-hidden` meets none of them reliably.

### The button card's box

Added 2026-12-05, for 533-Q1. Two probes on stand-ins, in Playwright's Chromium, Firefox and WebKit, as the package's browser projects run them. `mx-card`'s stand-in is a `display: flow-root` block with 16px of padding.

- **Inline size** ([probe](probes/button-width.browser.test.ts), [readings](checks/button-width.txt)). A `<button>` whose inline size is `auto` is as wide as its content in a block container. `stretch` and its prefixed forms fill a flex row's free space and a centred column, where the block doesn't. No declaration on the `<button>` matches the block in a block, a flex row, a centred column, a grid and an inline block in the three engines. A block host whose `<button>` fills it matches in each.
- **Block size and the content's position** ([probe](probes/block-size.browser.test.ts), [readings](checks/block-size.txt)), on Mx Architect Explainer's proposal. Under a block host, an `<a>` or a `<button>` with `block-size: 100%`, or the item of a grid host, is as tall as `mx-card`'s stand-in in a grid row with a taller neighbour, a stretched flex row, a flex row and a grid row of fixed height, and in a block. The engines agree on every number.
- **A `<button>` taller than its content centres it in the block axis:** the text is 45px below the top in a 108px row and 141px in a 300px one, where `mx-card`'s and the `<a>`'s is 16px. `align-content: start` doesn't change it in any engine, nor does a slot that is `display: contents`. A `<button>` that is a grid container holding one `display: flow-root` box, a wrapper or the real slot, keeps the text at 16px in each container and engine.

## The elements

|  | `mx-link-card` | `mx-button-card` |
| --- | --- | --- |
| Entry | `card/link-card` | `card/button-card` |
| Native element | `<a class="host" part="impl">` | `<button type="button" class="host" part="impl">` |
| Attributes, properties | `variant`, `href`, `target` | `variant` |
| Slot | The default slot | The default slot |
| CSS properties | `mx-card`'s five | `mx-card`'s five |
| Part | `impl` | `impl` |
| Event | `click`, the native one | `click`, the native one |

- **The names follow the library's pairs:** `mx-link-button` beside `mx-button`, and `mx-list-link-item` beside `mx-list-button-item`, where the kind of the native element comes before the component's noun.
- **`variant` and the five CSS properties are `mx-card`'s,** as `RD-53` kept them for this unit: they name the container, and not the static card. The `CardLike` trait gives `variant` to the three elements.
- **One core serves both elements,** as `useInteractiveListItemCore` serves the list's two. It sets up the shadow root, the native element, `useARIA`, focus forwarding, the ripple and `variant`. The link card adds `useLinkable`. Where the core lives in `card/`, and how it is split, is the implementer's.
- **No `disabled`.** The site doesn't need it, and its content has no token, which a later unit decides. It can be added to both elements and breaks no consumer.

## Required properties

`RD-120`'s properties, as the rows read them. Each holds in each engine at `RD-20`'s floor.

### IC-1 — One target, one tab stop, native activation

- The native element is the only tab stop of a card whose content has no focusable element. `focus()` on the host focuses it.
- The link card's `href` and `target` are its anchor's, set and removed with the host's. Enter on the focused link card navigates. A link card without `href` has no link role and isn't a tab stop, as an `<a>` without `href` isn't.
- On the focused button card, Enter and Space each fire one `click` that reaches the host. A pointer click anywhere on the card fires one.
- In Chromium's accessibility tree, the link card is a `link` and the button card a `button`, each named by its content. A host's `aria-label` names the card.

### IC-2 — The box

- The host is the card's box, a block that lays out as `mx-card`'s host does. In a block, a flex row, a centred flex column, a grid, an inline block, a stretched flex row and a grid row with a taller neighbour, the host has `mx-card`'s inline and block size, with the same content. The native element fills the host in both axes. _(Amended 2026-12-05.)_
- Enabled, the container color, the four corners, the content's inset (16px in each axis, in each variant) and the outlined card's outline color and width are those of `mx-card` with the same `variant` and the same CSS properties.
- The elevated card's shadow is the shared elevation's on `.host`, at its token's level and in its shadow color. The filled and outlined cards draw none while enabled.
- The content starts at the native element's block-start padding edge, also when the card is stretched taller than its content. _(Amended 2026-12-05.)_
- A page's `grid-column` on the element places the card in a grid, as on `mx-card`. _(Amended 2026-12-05.)_

### IC-3 — The states

- **Hovered:** the state layer in `hover.state-layer.color` at `hover.state-layer.opacity` covers the container, and the container's elevation is `hover.container.elevation`.
- **Focused, from the keyboard:** the focus indicator is drawn outside the container, `focus.indicator.thickness` wide, `focus.indicator.outline.offset` from it, in `focus.indicator.color`, following the card's corners. The state layer is the `focus` group's. A focus from a pointer press draws no focus indicator.
- **Pressed:** the ripple, in the `pressed` group's state layer, starts at the press and covers the container.
- **The outlined card's outline color** is the group's in each state: `on-surface` when focused from the keyboard, `outline-variant` otherwise. `--md-card-outline-color` overrides it in each state.
- In forced colors, the ripple and the state layer draw nothing, as in the other elements, and the outline and the focus indicator are drawn.

### IC-4 — The outlined card's outline

- It takes no layout space: the content's inset is the same in the three variants.
- It follows the card's shape, including a `--md-card-container-shape` of four values.
- It is drawn over a direct child that reaches the card's edge, with both padding properties at `0`.
- It is drawn in forced colors.
- It isn't the CSS `outline`, so the focus indicator and the outline are both drawn while the card is focused from the keyboard.

### IC-5 — Content

- With `inert` on a live instance inside the card: the instance isn't a tab stop, a click on it activates the card once, the card is `:hover` while the pointer is over it, and (Chromium) the card's name leaves out its text.
- A direct child with `border-start-start-radius: inherit` has the card's corner. A horizontal `mx-divider` that is a direct child reaches the card's edges.
- The content inherits the page's text color and font, and the link card draws no underline.
- A button inside the card draws no shadow and an unchecked checkbox no fill (`RF-122`'s two cases, as on `mx-card`).

### IC-6 — `mx-card` is unchanged

Its rows pass unedited, its stylesheets read no interaction token, and its size row stays within a few bytes of `801b1a758`'s.

## What the site gets

W6 owes the site, by the landing design plan:

> **W6, interactive card:** `mx-card`'s variants, with `href` or as a button. The whole box is the target, with the state layer and focus ring of the States board's _Coverage tile_ row. The live instance inside a tile is presentation, so the plan says how it stays out of the tab order and the card's name.

- **`mx-card`'s variants, with `href` or as a button:** met, as two elements (`RD-120` properties 1 and 2).
- **The whole box is the target:** met by IC-1 and IC-5.
- **The state layer and the focus ring of the _Coverage tile_ row:** met by IC-3. The board's values are the card sets' values.
- **The board's press squash: rejected,** with `RD-120`'s reason: neither Material's card pages nor the sets specify one. The board's _Pressed_ tile is the ripple and the layer here. A page that wants the squash sets a `transform` on `::part(impl):active` itself, which this unit doesn't read.
- **The live instance:** the page sets `inert` on it (IC-5), and the card's documentation says so. The coverage tile's name is then its label.
- **The dark column** is the scheme's: the card reads system colors and has no dark rule of its own.

## Work

1. **Source,** in `packages/material-x/src/card/`: the two elements, their templates, the shared core, and token packages that read the `hover`, `focus` and `pressed` groups above for each variant, extended from `mx-card`'s enabled ones. `files.json` gets the two entries, and `react.ts` their types. `mx-card`'s files change only where they share code that the two elements reuse, and its output doesn't change.
2. **Docs of the components:** JSDoc for the manifest, with the content's `inert` and the page's layout on `::part(impl)`; stories for each element (the variants, a coverage tile with an inert live instance, full-bleed media); and one `.mdx` page or two, with the accessibility guidance: one action per card, nothing interactive inside it, and `inert` on presentation content.
3. **Tests,** below, and the runtime-shape snapshot of `traits-baseline`.
4. **Size:** the two new rows, `complete`, and `card/card` before and after. No limit applies.

### Tests

The rows name no engine, except where Chromium's accessibility tree alone shows the property.

- **Behavior,** a `.browser` file for each element: IC-1; `variant` reflects between attribute and property, and a change replaces the previous state; IC-5's `inert` rows, with the name rows in Chromium's accessibility tree; a nested `mx-card` keeps its own shape.
- **Contracts,** a `.spec.browser` file for the two elements, with contracts per variant and per state:
  - IC-2's enabled parity with `mx-card`, per variant, read side by side on the same page. **Witness:** fails with the link card's padding changed by 1px, and with the outline drawn as a border;
  - IC-3, per variant and per state, each value read from the rendered element and compared with the token that tproc selected. **Witness,** one per group: fails with the group's tokens left out of the package;
  - IC-3's keyboard and pointer focus. **Witness:** fails with `:focus` in place of `:focus-visible`;
  - IC-4's five lines. **Witness:** the inset fails with a border, the full-bleed row fails with the outline under the slot's content, and the forced-colors row fails with an inset shadow;
  - IC-5's radius and divider rows, and the `RF-122` pair. **Witness:** the radius row fails without the slot's `border-radius: inherit`;
  - each of the five CSS properties overrides what it names;
  - the element's `grid-column` _(amended 2026-12-05; [item 8](#item-8-the-box-host) has IC-2's other rows)_.
- **`mx-card`'s rows** run unedited (IC-6).
- **Visual,** a `.visual.browser` file: the three variants of the link card, enabled, hovered and focused from the keyboard, with a label and an inert live instance. The pull request opens with `record-baselines`, and the owner records the baseline (`RD-13`).

### For #547's feature proof

Added on 2026-12-05:

5. **The axe rows** (reviewer-2): `tests/axe.browser.test.ts` has its rows for `mx-link-card` and `mx-button-card`, each in a fixture of its own as the file's header says, in each variant and with inert content, and the file passes.
6. **The pointer-focus rows** (reviewer-3): each engine's expectation is what that engine does, read in that engine. The rows pass unmutated in each engine and fail under the `:focus` mutation in each engine that focuses a pressed card. If the three engines agree, the rows name no engine.
7. **The size rows** (reviewer-4): the report gives `card/link-card`, `card/button-card`, `card/card` and `complete` as measured at the base and at the head, on one tree, and the command.

Then `verify` on the new head.

#### Item 8: the box host

Added on 2026-12-05, on the owner's answer (a) to 533-Q1, for reviewer-1. `RD-120` property 2 and IC-2, both amended, state what it owes. Items 5 to 8 are independent, and item 7's sizes are read at the head that includes item 8.

8. **The box host,** in both elements:
   - **Source.** Each host is a block that lays out as `mx-card`'s host does, and its native element fills it in both axes and draws everything that property 2 lists. The button card's content starts at the top of its padding box at any height. A `<button>` centres its content, and `align-content` doesn't change that ([readings](#the-button-cards-box)). In the readings, a `<button>` that is a grid container holding the slot as one `display: flow-root` box keeps the content at the top in the three engines. The arrangement is the implementer's, as long as IC-5's rows hold: the corner that a child inherits, the divider that reaches the edges and the slot's two resets. What the stylesheet does only to size the `<button>` as `mx-card` under a `display: contents` host, the `stretch` rule and its comment, has no purpose after this and goes. `mx-card`'s files don't change.
   - **Docs.** Both elements' JSDoc, `interactive-card.mdx` and the stories put a page's layout on the element, as on `mx-card`, and say that the card's look is set through its five CSS properties.
   - **Rows,** in the `.spec.browser` file, each reading `mx-card`, the link card and the button card with the same content side by side:
     - in each of IC-2's seven containers, each card's host and native element have `mx-card`'s inline and block size. **Witness:** fails with a `display: contents` host, and fails with the native element's block size left `auto`;
     - in a grid row stretched taller than the content, the content's first line is `--md-card-padding-block` below the native element's top, in each card. **Witness:** fails in the button card with the slot left `display: contents`;
     - the element's `grid-column` places each card, replacing the `::part(impl)` row. **Witness:** fails with a `display: contents` host.
   - **The four rows that reviewer-1 found failing in Firefox pass,** and the rows name no engine. If a visual row draws differently, the pull request needs new baselines (`RD-13`), and the report says which.
   - **Stopping boundary:** if a box host breaks another property of `RD-120` in an engine, or no arrangement keeps the button card's content at the top with IC-5's rows passing, the implementer returns to the architect.

### Stopping boundary

The implementer stops and returns to the architect if a property above can't hold in an engine at the floor, if `mx-card`'s output or rows must change, or if the shared elevation or ripple must change for another element.

## The feature proof's findings

Routed on 2026-12-05 by the architect, from the [feature proof](../reviews/interactive-card-1/feature-proof-claude.md) at `99f3c4dd2`. All four are repaired on this branch and keep their local ids. None outlives the branch, so none is an issue. The tiers are the review's.

- **reviewer-1, tier A: the button card's width isn't `mx-card`'s.** **Answered (a) by the owner on 2026-12-05,** and repaired by [item 8](#item-8-the-box-host), ready for the implementer. Routed before the answer: for the owner, as `RD-120`'s 533-Q1, recommended (a). The plan's stopping boundary applies before an implementation: the architect's [probe](checks/button-width.txt) finds no declaration on a `<button>` that is the card's box that sizes it as `mx-card` in a block, a flex row, a centred column and a grid, in the three engines, and the block host that does fits no category of `RD-81`. The answer decides property 2 and IC-2, and the repair is written then as item 8. The four Firefox rows keep failing until it.
- **reviewer-2, tier B: no axe rows.** To the implementer, as item 5. Nothing is decided.
- **reviewer-3, tier B: WebKit focuses a pressed card.** To the implementer, as item 6. `RD-120` property 4 draws the indicator only on `:focus-visible`, which holds in WebKit. Nothing is decided.
- **reviewer-4, tier C: the size rows.** To the implementer, as item 7. IC-6 holds in the reviewer's reading.

**The observations:**

- **`delegatesFocus`** stays, as property 2 says for every native container (`RD-81`). The native element covers the whole box, so no row tells it apart, and none is owed.
- **The cursor** is `auto`. Material's _Cursor_ asks only for a hover state, which the card draws. Nothing is decided.
- **`repo:RD-125`:** the reviewer finds the unit within it.

**The recheck** is the reviewer's, in the three engines, limited to the four findings and items 5 to 8, after item 8.

## Not read

Firefox's and WebKit's accessibility trees, so the name with `inert` is read only in Chromium; Safari; screen readers; touch and the ripple's touch delay on the card; forced colors in WebKit; text selection inside a link card; the color of the link card's text in forced colors; a card that scrolls its content; and the squash. A real element wasn't built: the readings are on a stand-in.

## Owed after the merge

The documentation unit that `RD-53`'s plan already owes for `mx-card` adds these two elements: `architecture.md`'s list of native containers, with `RD-81`'s second reason for a box host (amended 2026-12-05; the owner reserves that unit), a Card section in `accessibility.md`, and the package README's component list. It is project documentation, so it is a unit of its own.
