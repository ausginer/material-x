/*
 * The size and the corner of the FAB's button, which move while the FAB menu
 * opens and closes. The button computes its padding and its border radius from
 * them, and has no transition of the two themselves: WebKit gives a `padding`
 * or a `border-radius` that reads a variable its end value for as long as
 * another registered property of the element, such as the elevation level, has
 * a transition of its own.
 *
 * An `@property` rule in a shadow root registers nothing, so they are
 * registered here, with their names as whole string literals, which the
 * production build renames with the sheets.
 */
for (const name of [
  '--_fab-menu-button-width',
  '--_fab-menu-button-height',
  '--_fab-menu-button-corner',
]) {
  CSS.registerProperty({
    inherits: false,
    initialValue: '0px',
    name,
    syntax: '<length>',
  });
}

export {};
