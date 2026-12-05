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
- **The button card stretches.** HTML renders a `<button>` whose `inline-size` is `auto` at its content's width, where `mx-card`'s block fills its container. In Chromium the button card was 32px wide. `button.host` takes `inline-size: stretch`, with `-webkit-fill-available` and `-moz-available` before it. **Not read:** a button card as a flex item in a row, where `stretch` may give it more than `mx-card`'s content width, and Firefox's and WebKit's handling of the fallbacks.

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

No limit applies before the first release (`repo:RD-24`). Brotli, `size-limit`:

| Row                | `4fbd20e92` |  Head |
| ------------------ | ----------: | ----: |
| `card/card`        |        1303 |  1303 |
| `card/link-card`   |           — |  3711 |
| `card/button-card` |           — |  3609 |
| `complete`         |       41255 | 41492 |

## Not read

The plan's list stands. Beyond it: the button card's width as a flex item, and in Firefox and WebKit; the visual rows, which run in CI only; and the stories in a built Storybook, which CI's `docs` job builds.
