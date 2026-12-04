# Token store conversion

- release: 2026-12-01_23-50-07
- database 42.0.1 (version 6e7016ef0b5a7a82, published 2026-11-20T20:27:30.919595Z)
- sets: 182
- covered copies: 2245, of 346 tokens. Each is a table's copy of another table's token, kept from the copy that covers it.
- conflicts: 0. A token, set, context or group conflict keeps the table read first. A value conflict is a child node stored without its value's index.

Against the store it replaces: release 2026-11-19_06-20-01, database 41.1.12.

## Tokens added: 76

### `md.comp.chips`

- `md.comp.chips.filter.elevated.hovered.container.elevation`
- `md.comp.chips.filter.elevated.unselected.outline.width`
- `md.comp.chips.filter.elevated.unselected.container.color`
- `md.comp.chips.filter.elevated.container.elevation`
- `md.comp.chips.input.with-avatar.padding.leading`
- `md.comp.chips.container.height`
- `md.comp.chips.pressed.container.shape`
- `md.comp.chips.label-text.type`
- `md.comp.chips.selected.dragged.state-layer.opacity`
- `md.comp.chips.unselected.dragged.state-layer.opacity`
- `md.comp.chips.dragged.state-layer.opacity`
- `md.comp.chips.selected.pressed.state-layer.opacity`
- `md.comp.chips.unselected.pressed.state-layer.opacity`
- `md.comp.chips.pressed.state-layer.opacity`
- `md.comp.chips.pressed.shape.motion`
- `md.comp.chips.pressed.container.shape.motion`
- `md.comp.chips.pressed.shape`
- `md.comp.chips.focused.indicator.outline.offset`
- `md.comp.chips.focused.indicator.offset`
- `md.comp.chips.focused.state-layer.opacity`
- `md.comp.chips.selected.focused.state-layer.opacity`
- `md.comp.chips.unselected.focused.state-layer.opacity`
- `md.comp.chips.focused.indicator.color`
- `md.comp.chips.focused.indicator.thickness`
- `md.comp.chips.hovered.container.elevation`
- `md.comp.chips.selected.hovered.state-layer.opacity`
- `md.comp.chips.unselected.hovered.state-layer.opacity`
- `md.comp.chips.hovered.state-layer.opacity`
- `md.comp.chips.disabled.leading-icon.color`
- `md.comp.chips.disabled.avatar.opacity`
- `md.comp.chips.disabled.label-text.opacity`
- `md.comp.chips.disabled.trailing-icon.color`
- `md.comp.chips.disabled.leading-icon.opacity`
- `md.comp.chips.disabled.trailing-icon.opacity`
- `md.comp.chips.selected.disabled.container.opacity`
- `md.comp.chips.disabled.label-text.color`
- `md.comp.chips.selected.disabled.container.color`
- `md.comp.chips.selected.shape`
- `md.comp.chips.selected.container.shape`
- `md.comp.chips.selected.container.color`
- `md.comp.chips.selected.outline.width`
- `md.comp.chips.state-layer.opacity`
- `md.comp.chips.selected.label-text.color`
- `md.comp.chips.unselected.state-layer.color`
- `md.comp.chips.selected.leading-icon.color`
- `md.comp.chips.selected.state-layer.color`
- `md.comp.chips.selected.trailing-icon.color`
- `md.comp.chips.unselected.trailing-icon.color`
- `md.comp.chips.unselected.label-text.color`
- `md.comp.chips.unselected.leading-icon.color`
- `md.comp.chips.input.with-avatar.unselected.container.shape`
- `md.comp.chips.unselected.outline.color`
- `md.comp.chips.unselected.outline.width`
- `md.comp.chips.unselected.shape`
- `md.comp.chips.unselected.container.shape`
- `md.comp.chips.padding.vertical`
- `md.comp.chips.height`
- `md.comp.chips.padding.top`
- `md.comp.chips.label-text`
- `md.comp.chips.with-avatar.padding.leading`
- `md.comp.chips.with-leading-icon.padding.leading`
- `md.comp.chips.trailing-icon.size`
- `md.comp.chips.avatar.shape`
- `md.comp.chips.leading-icon.size`
- `md.comp.chips.avatar.size`
- `md.comp.chips.with-trailing-icon.padding.trailing`
- `md.comp.chips.input.padding.trailing`
- `md.comp.chips.input.padding.leading`
- `md.comp.chips.filter.padding.trailing`
- `md.comp.chips.padding.bottom`
- `md.comp.chips.filter.padding.leading`
- `md.comp.chips.gap.horizontal`
- `md.comp.chips.dragged.container.elevation`
- `md.comp.chips.unselected.disabled.outline.opacity`
- `md.comp.chips.unselected.disabled.outline.color`
- `md.comp.chips.container.elevation`

## Tokens removed: 0

## Deprecations added: 18

### `md.comp.chips`

- `md.comp.chips.selected.dragged.state-layer.opacity`, replaced by `md.comp.chips.dragged.state-layer.opacity`
- `md.comp.chips.unselected.dragged.state-layer.opacity`, replaced by `md.comp.chips.dragged.state-layer.opacity`
- `md.comp.chips.selected.pressed.state-layer.opacity`, replaced by `md.comp.chips.pressed.state-layer.opacity`
- `md.comp.chips.unselected.pressed.state-layer.opacity`, replaced by `md.comp.chips.pressed.state-layer.opacity`
- `md.comp.chips.pressed.shape.motion`, replaced by `md.comp.chips.pressed.container.shape.motion`
- `md.comp.chips.pressed.shape`, replaced by `md.sys.shape.corner.small`
- `md.comp.chips.focused.indicator.outline.offset`, replaced by `md.comp.chips.focused.indicator.offset`
- `md.comp.chips.selected.focused.state-layer.opacity`, replaced by `md.sys.state.focus.state-layer-opacity`
- `md.comp.chips.unselected.focused.state-layer.opacity`, replaced by `md.comp.chips.focused.state-layer.opacity`
- `md.comp.chips.selected.hovered.state-layer.opacity`, replaced by `md.comp.chips.hovered.state-layer.opacity`
- `md.comp.chips.unselected.hovered.state-layer.opacity`, replaced by `md.comp.chips.hovered.state-layer.opacity`
- `md.comp.chips.selected.shape`, replaced by `md.comp.chips.selected.container.shape`
- `md.comp.chips.unselected.shape`, replaced by `md.comp.chips.unselected.container.shape`
- `md.comp.chips.height`, replaced by `md.comp.chips.container.height`
- `md.comp.chips.padding.top`, replaced by `md.comp.chips.padding.vertical`
- `md.comp.chips.label-text`, replaced by `md.comp.chips.label-text.type`
- `md.comp.chips.with-avatar.padding.leading`, replaced by `input.with-avatar.padding.leading`
- `md.comp.chips.padding.bottom`, replaced by `md.comp.chips.padding.vertical`

## Selected values changed, in the rendered context: 0
