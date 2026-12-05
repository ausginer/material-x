# The interactive card: `mx-link-card` and `mx-button-card` — implementer's report

**Written 2026-12-05 by the implementer, on `material-x/interactive-card-1` from `4fbd20e92`,** on the coordinator's task for #533. It implements [`repo:RD-120`](../decisions/RD-120.md) as the [plan](interactive-card-plan.md) says. No stopping condition arose: each property holds in Chromium, `mx-card`'s files and rows are unchanged, and no shared elevation, ripple or focus sheet changed.

## What landed

- **`src/card/InteractiveCardCore.ts`,** the core of both elements: the shadow root, which delegates focus; the template's `.host`; `useARIA`; `FocusForwarding`; the ripple on `.host`; and `variant` as a custom state, as on `mx-card`. The `CardLike` trait gives `variant`.
- **`mx-link-card`** (`card/link-card`): `<a class="host" part="impl">`, with `useLinkable`. It doesn't use `useDisableableLinkable`, so `repo:RD-124`'s change on W7's branch doesn't reach it.
- **`mx-button-card`** (`card/button-card`): `<button type="button" class="host" part="impl">`.
- **Each template** holds the default slot and an empty `<span class="outline">` after it, which draws the outlined card's outline.
- **`styles/interactive/`:** the stylesheet that both elements adopt, after the shared elevation sheet. It renders `mx-card`'s three enabled packages again, and adds a package per variant set, from `md.comp.filled-card`, `elevated-card` and `outlined-card`:
  - the `hover` group on `:host(:hover)` and the `pressed` group on `:host(:active)`, scoped to the variant's state as `mx-card`'s packages are: `state-layer.color`, `state-layer.opacity`, `container.elevation` and the outlined set's `outline.color`;
  - in the enabled block: the ripple's colour and opacity from the `pressed` group, as on the buttons; the `focus` group's state layer, as the focus layer; its indicator's colour, thickness and offset; and the outlined set's `focus.outline.color`.
- **The keyboard focus** is read on `.host:focus-visible`: the indicator is the CSS `outline`, the focus layer is the ripple's `::before`, as on the buttons, and the outlined card's outline takes `focus.outline.color`. The host matches `:focus` and never `:focus-visible`, so a host-level selector would also draw these on a pointer's focus.
- **The focused group's elevation** equals the enabled one in each of the three sets (1, 0, 0), so focus changes no level, and the stylesheet sets none. The pressed group's equals the enabled one too, and the package renders it.
- **Entries:** `files.json`, `react.ts` (the JSX, properties, events and CSS properties of each), `package.json`'s exports from the build, `preflight-restore.css`'s three selectors, and the `traits-baseline` snapshot, which gains the two elements and changes no other.
- **Docs:** JSDoc for the manifest, with `inert` and `::part(impl)`; `src/card/interactive-card.mdx`, one page for both elements; `interactive-card.stories.tsx` with a playground, the variants, three coverage tiles with inert instances, full-bleed media sized through `::part(impl)`, and a button card.

### Two choices the plan left to the implementer

- **The outline is an element** over the content: absolutely positioned at `inset: 0`, with `border-radius: inherit`, `pointer-events: none` and a border. It is positioned and comes after the slot, so it paints over non-positioned content at the card's edge. A border is drawn in forced colors.
- **The button card stretches.** HTML renders a `<button>` whose `inline-size` is `auto` at its content's width, where `mx-card`'s block fills its container. In Chromium the button card was 32px wide. `button.host` takes `inline-size: stretch`, with `-webkit-fill-available` and `-moz-available` before it. **Not read:** a button card as a flex item in a row, where `stretch` may give it more than `mx-card`'s content width, and Firefox's and WebKit's handling of the fallbacks. _Replaced by [item 8](#item-8-the-box-host-reviewer-1): the feature proof's reviewer-1 found the width wrong in Firefox and in flex rows._

## Rows

All in Chromium, as the rule says. CI runs the other engines.

- **Behavior,** `tests/card/link-card.browser.test.ts` and `button-card.browser.test.ts`, 40 rows, sharing `interactive-card.behavior.ts`:
  - IC-1: one native element with the class and the part, holding the slot; no box on the host; `focus()` reaches it; one tab stop; a pointer click anywhere fires one `click` at the host.
  - The link card: `href` and `target` mirrored and removed; no tab stop and no link role without `href`; Enter follows the link.
  - The button card: type `button`; Enter and Space each fire one `click`.
  - `variant`: reflection both ways, a change replaces the state, and a removal clears it.
  - IC-5's `inert` rows: no tab stop; a click at the instance activates the card once and the instance not at all; the card is `:hover` and the instance isn't, and the hit test passes through the instance. Playwright doesn't act on an `inert` element, so the rows press the card at the instance's centre.
  - A nested `mx-card` keeps its own shape.
  - Chromium's tree: a `link` or a `button` named by its content; a host's `aria-label` names it; an inert instance's text isn't in the name.
- **Contracts,** `tests/card/interactive-card.spec.browser.test.ts`, 112 rows, both elements in each variant:
  - IC-2, beside an `mx-card` of the same variant on the same page: the container colour, the four corners, the inset, and the shadow (`::before`, `.host` and `::after`, compared with the host-box list); filling a 400px container; `display: contents`.
  - IC-3, each value against the set's token from `resolveMaterialTokens`, not against this unit's packages: the hover layer and level; the keyboard focus's indicator, layer and level; no indicator on a pointer's focus; the ripple and level while pressed; the outlined card's outline colour in each state, and `--md-card-outline-color` in each.
  - IC-4: the outline's colour and width are `mx-card`'s; none on filled and elevated; the same inset in the three variants; four radii; painted over a red full-bleed child (a pixel read); drawn beside the focus indicator; in forced colors, the outline and the indicator draw and the ripple doesn't (skipped in WebKit, as on the divider).
  - The five CSS properties, and `::part(impl)`'s `grid-column`.
  - IC-5: the inherited corner, the divider at the card's edges, the page's colour and font with no underline, and `RF-122`'s button shadow and checkbox fill.
- **Visual,** `tests/card/link-card.visual.browser.test.ts`: the three variants enabled, and each hovered and each focused from the keyboard, with a label and an inert `mx-button`. Seven screenshots, with no baselines yet. The pull request opens for `record-baselines`.
- **`mx-card`'s rows** ran unedited, with the new ones: 53 browser rows in `tests/card` and `traits-baseline`, and 163 spec rows in `tests/card`. The node project passes, 112 rows, `preflight-restore.node.test.ts` included after its list gained the two tags.

## Witnesses

Each mutation alone to `src/card`, then the contract file in Chromium. [Transcript](checks/witnesses.txt).

| Mutation | Rows that fail |
| --- | --- |
| The link card's inline padding 1px more | the link card's three inset rows, the no-layout-space row, the divider row, and the block-padding override |
| The outline as a border on `.host` | 18: the inset and no-layout-space rows of the outlined card, its outline's colour and width, the focused row, forced colors, and the outline-colour rows |
| The outline as an inset shadow on `.host` | 18: the full-bleed row, the shadow parity, forced colors, the focused row and the outline-colour rows |
| The outline element under the content (`z-index: -1`) | the full-bleed row of each element |
| The hovered group left out of the packages | the six hover rows |
| The pressed group left out | the six pressed rows |
| The focused group's tokens left out | 12: the six keyboard-focus rows, the focused outline colour, the focused-outline and forced-colors rows |
| `:focus` in place of `:focus-visible` | the six pointer-focus rows |
| The slot without `border-radius: inherit` | the inherited-corner row of each element |

## Size

No limit applies before the first release (`repo:RD-24`). _Replaced by item 7's reading:_ the numbers first given here, 3711, 3609, 41255 and 41492, weren't measured on one tree, and the feature proof couldn't reproduce them ([reading](checks/size.txt)).

Brotli, `aube exec just size-reading <file>` from the repository root, on one tree, at the head that includes item 8. The base is that tree with `files.json`, `package.json`, `preflight-restore.css` and `src/react.ts` put back at `4fbd20e92`, so no entry defines the two elements:

| Row                |  Base |  Head |
| ------------------ | ----: | ----: |
| `card/card`        |  1303 |  1303 |
| `card/link-card`   |     — |  3397 |
| `card/button-card` |     — |  3308 |
| `complete`         | 40748 | 41001 |

`card/card` doesn't change (IC-6).

## Not read

The plan's list stands. Beyond it: the button card's width as a flex item, and in Firefox and WebKit; the visual rows, which run in CI only; and the stories in a built Storybook, which CI's `docs` job builds.

## Items 5 to 8, for #547's feature proof

**Written 2026-12-05 by the implementer, on `material-x/interactive-card-1` at `81448f296`,** on the coordinator's task. It implements the plan's items 5 to 8 for the [feature proof](../reviews/interactive-card-1/feature-proof-claude.md)'s reviewer-1 to reviewer-4, with `RD-120` and `RD-81` as amended at `81448f296`. No stopping condition arose: each row passes in Chromium, Firefox and WebKit, and `mx-card`'s files and rows don't change.

### Item 8: the box host (reviewer-1)

- **The host is the card's box,** `display: flow-root`, as `mx-card`'s is. The `<a>` or `<button>` fills it: `inline-size: 100%` and `block-size: 100%`, which resolves when the host is stretched in a grid or a flex row and is `auto` otherwise.
- **The content's position.** The native element is a grid, and the slot is its one item, `display: flow-root`. A `<button>` centres its content in the block axis, and as a grid whose one row stretches, it keeps the content at the top of its padding box, as the architect's readings found. The outline and the ripple are positioned, so they aren't grid items. The slot is a box of its own, so it also keeps the content's margins inside the card, as `mx-card`'s `flow-root` host does, and keeps several children together in one row.
- **IC-5's rows pass unedited:** the slot keeps `border-radius: inherit` and its two resets, and a horizontal divider still reaches the edges.
- **What goes:** the `stretch` rule on `button.host` and its comment, and `display: contents` on the host.
- **Docs.** Both elements' JSDoc, `interactive-card.mdx`'s _Layout_ and its snippet, and the stories put a page's layout on the element, as on `mx-card`, and say that the card's look is set through its five CSS properties. The full-bleed story sets `inline-size` on the element.
- **Rows,** in `interactive-card.spec.browser.test.ts`:
  - _"should give each card's host and native element mx-card's size in …"_: IC-2's seven containers. Each card is in a container of its own, beside an `mx-card` with the same content in an identical container. The containers are a block, a flex row with a neighbour, a centred flex column, a grid, an inline block, a stretched flex row, and a grid row with a taller neighbour;
  - _"should lay out the content from the native element's block-start padding edge in a stretched card"_: in the grid row with a taller neighbour, with two lines of content, `mx-card`'s first line is 16px below its top, and each card's two lines are where `mx-card`'s are;
  - _"should be placed in a page's grid by the element's grid-column, as mx-card is"_ replaces the `::part(impl)` row;
  - _"should be a block box, as mx-card's host is"_ replaces _"should take no layout box of its own"_, and the behavior file's _"should be the card's box, a block"_ replaces _"should have no box of its own"_;
  - _"should fill its container as mx-card does"_ is gone, because the block container covers it.
- **Witnesses,** each mutation alone, the contract file in the three engines ([transcript](checks/box-host-witnesses.txt)):

  | Mutation | Rows that fail, in each engine |
  | --- | --- |
  | M1: the host `display: contents` | 15: the seven size rows, the six block-box rows and the two `grid-column` rows |
  | M2: the native element's `block-size: auto` | the stretched flex row's and the taller neighbour's size rows |
  | M3: the slot `display: contents` | the content row |
  | M5: the native element `display: flow-root`, as before item 8 | the content row |

  **The plan's witness for the content row is M3**, written against the native element before item 8, a `flow-root` `<button>`. Against the grid it doesn't fail with one line of content, because the grid's one row stretches and holds the line at the top. So the row reads two lines, which a `display: contents` slot spreads over two stretched rows. M5 is the plan's arrangement before item 8, and fails the row too.

- **The four rows that reviewer-1 found failing in Firefox pass.** The three _"should fill its container"_ rows are now the block container's size rows, and _"should be drawn over a direct child at the edge"_ is unedited.
- **The visual rows:** the link card's tiles are grid items of 160px, stretched to one height. Before item 8 the `<a>` was the grid item. Now the host is the grid item and the `<a>` fills it, so the screenshots should draw as before. They weren't run locally, so CI's `chromium` job is the check. If it draws differently, the pull request needs new baselines (`RD-13`).

### Item 5: the axe rows (reviewer-2)

`tests/axe.browser.test.ts` has 8 new rows: `mx-link-card` and `mx-button-card`, each filled, elevated, outlined, and with an inert `mx-button` inside. Each row is in a fixture of its own, and none lists a violation. The file passes in Chromium, 117 rows, and _"should have a row for each element that a runtime entry defines"_ with them.

**Witness** ([transcript](checks/axe-witness.txt)): with `inert` removed from both fixtures, the button card's row fails, because axe reports the nested `mx-button`. The link card's row still passes: axe's `nested-interactive` rule applies to roles whose children are presentational, which a link isn't. So the link card's inert row reads only what axe has a rule for, and its `inert` stays asserted by IC-5's rows.

### Item 6: the pointer-focus rows (reviewer-3)

Each engine focuses a pressed card, Chromium, Firefox and WebKit alike, so the six rows expect `focused: true` and name no engine. The rows pass unmutated in each engine. Under the `:focus` mutation (M4 in the transcript) they fail in each engine, all 18.

### Item 7: the sizes (reviewer-4)

The [_Size_](#size) table above is the reading at the head that includes item 8, on one tree.

### Checks

- Chromium, Firefox and WebKit: `tests/card/`'s browser and spec files, 629 rows pass and 22 are skipped. The 22 are the forced-colors rows in WebKit and the Chromium-only accessibility-tree rows.
- Chromium: the package's whole suite, 96 files, 5202 rows pass and 4 are skipped. The first run stopped at 66 files under load with no failure, and the second ran them all. `just typecheck` is clean. Lint has no error, and ESLint warns that it has no configuration for the `.css` and `.mdx` files.
- **Load.** The machine's load average was 34 to 41 from other sessions. Two of the repeated three-engine runs had one failure each: a WebKit pointer-focus row, and a Firefox shadow row. Each passed again alone three times, and the next full runs passed. In one mutation run the WebKit project reported nothing.
