/*
 * The typed values that an interactive list item's container corner takes. An
 * `@property` rule in a shadow root registers nothing, so they are registered
 * here, with their names as whole string literals, which the production build
 * renames with the sheets.
 *
 * The container mixes the first two by the press and adds the percentage
 * (`repo:RD-269`). Their changes are CSS transitions of these values. No value
 * is a length, because Firefox applies a CSS `zoom` twice to a registered
 * length (`repo:RD-265`). None inherits, because a public shape of one kind
 * makes the declaration of the other kind invalid, and that one must then take
 * its initial value and not an ancestor's.
 */
for (const name of ['--_rest-container-shape', '--_pressed-container-shape']) {
  CSS.registerProperty({
    inherits: false,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

/* The public shape when it is a percentage, and otherwise 0%. */
CSS.registerProperty({
  inherits: false,
  initialValue: '0%',
  name: '--_container-shape-percentage',
  syntax: '<percentage>',
});

export {};
