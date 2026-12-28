/*
 * The typed values that an interactive list item's container corner takes. An
 * `@property` rule in a shadow root registers nothing, so they are registered
 * here, with their names as whole string literals, which the production build
 * renames with the sheets.
 */

/*
 * The corner at rest and pressed, which the container mixes by the press
 * (`repo:RD-164` properties 4 and 5). Their changes at rest are CSS
 * transitions of these values. Each is a length divided by `1px`, because
 * Firefox applies a CSS `zoom` twice to a registered length (`repo:RD-265`).
 */
for (const name of ['--_rest-container-shape', '--_pressed-container-shape']) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

/*
 * `1s` while `--md-list-item-container-shape` is set and `0s` otherwise. The
 * sheet gives it the public shape with the fallback `0s`. A shape isn't a
 * time, so a set one makes the declaration invalid, and the property takes its
 * initial value.
 */
CSS.registerProperty({
  inherits: false,
  initialValue: '1s',
  name: '--_public-shape-set',
  syntax: '<time>',
});

export {};
