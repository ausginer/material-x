/*
 * An interactive list item's container corner at rest and pressed, which the
 * item's container mixes by the press (`repo:RD-164` properties 4 and 5). They
 * are `<length-percentage>`s, so a percentage in the public shape draws through
 * the mix (`repo:RD-167`). Their changes at rest are CSS transitions of these
 * values. An `@property` rule in
 * a shadow root registers nothing, so they are registered here, with their
 * names as whole string literals, which the production build renames with the
 * sheets.
 */
for (const name of ['--_rest-container-shape', '--_pressed-container-shape']) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0px',
    name,
    syntax: '<length-percentage>',
  });
}

export {};
