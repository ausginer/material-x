# `accessibility.md`: forced colors — the patch for its documentation unit

**Written 2026-12-05 by the implementer, on `material-x/forced-colors-1`,** as [`repo:RD-123`](../decisions/RD-123.md) property 12 asks. It is the section that the documentation unit adds to `.agents/docs/accessibility.md`, after the components' sections. This unit doesn't apply it: a change to project documentation is a unit of its own.

---

## Forced colors

Under `@media (forced-colors: active)`, material-x draws in system colors, and without the preference nothing changes (`repo:RD-123`). Playwright emulates forced colors in Chromium and Firefox, and the rows of `tests/forced-colors.spec.browser.test.ts` read them there. WebKit has no emulation, and Windows' contrast themes and Safari were not read.

- **The vocabulary.** `CanvasText` for content and edges, `Canvas` for a surface over other content, `Highlight` under `HighlightText` for a state that is on, checked or selected, and `GrayText` for a disabled element. A part drawn in a system color is opaque. Where the package colors nothing, the engine's forced color stands, such as `LinkText` on a link.
- **Containers.** A container that Material draws by a fill or an elevation keeps a 1px `CanvasText` edge, `GrayText` when disabled: the filled, tonal and elevated buttons and both halves of the split button, the filled and tonal icon buttons, the unchecked switch buttons in a color with a container, every FAB, the filled and elevated cards, the menu's surface, the open select's list and the contained loading indicator. The edge is an outline inside the box, so no box moves, and the focus indicator replaces it while it shows. A text button, a standard icon button, a list item, a navigation item, the navigation bar and the top app bar draw no edge.
- **Checked and selected.** A checked switch button, the checked button of a connected group, a selected list item, the selected navigation item's indicator, the selected option and a checked or indeterminate checkbox are a `Highlight` fill under `HighlightText`. Disabled, the fill is `GrayText` under `Canvas`.
- **Disabled** content and edges are `GrayText`, a disabled menu item and option included.
- **Error.** An error field, filled or outlined, and an error checkbox draw their edge dashed, at the width that focus gives the field, so error, focus, error with focus and disabled are four forms. Supporting text is drawn as before.
- **The open select** fills the selected option, and outlines the active option, which `aria-activedescendant` names, inside its box at the focus indicator's width. A menu item keeps the engine's focus ring.
- **Drawn parts.** The select's dropdown arrow is `CanvasText`, `GrayText` when disabled. A sortable list's lifted item is a `Canvas` surface with an edge, and its drop zone an edge.
- **Hover and press** aren't drawn: state layers and the ripple draw nothing.
- **Already drawn before `RD-123`:** `mx-switch`, `mx-slider`, the progress indicators, the loading indicator's shape, `mx-badge`, `mx-divider` and the ripple.
