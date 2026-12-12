/*
 * The switch handle's inline and block size at rest, which the handle mixes
 * with its pressed size by the press (`repo:RD-165` properties 4 and 5). Their
 * changes at rest, by the selection and by the unselected icon, are CSS
 * transitions of these values. An `@property` rule in a shadow root registers
 * nothing, so they are registered here, with their names as whole string
 * literals, which the production build renames with the sheets.
 */
for (const name of ['--_rest-inline-size', '--_rest-block-size']) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0px',
    name,
    syntax: '<length>',
  });
}

export {};
