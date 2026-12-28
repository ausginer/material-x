/*
 * How far the FAB's button is from the closed FAB, at 0, to the close button, at
 * 1. The button computes its width, its height and its corner radius from the
 * number, which moves while the FAB menu opens and closes.
 *
 * The padding and the radius have no transition themselves: WebKit gives a
 * `padding` or a `border-radius` that reads a variable its end value for as
 * long as a registered property of the element, such as the elevation level, has
 * a transition of its own.
 *
 * No length is registered, because Firefox applies a CSS `zoom` twice to a
 * registered `<length>` (`repo:RD-265`).
 *
 * An `@property` rule in a shadow root registers nothing, so it is registered
 * here, with its name as a whole string literal, which the production build
 * renames with the sheets.
 */
CSS.registerProperty({
  inherits: false,
  initialValue: '0',
  name: '--_fab-menu-button-open',
  syntax: '<number>',
});

export {};
