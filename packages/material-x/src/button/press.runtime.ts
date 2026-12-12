/*
 * The typed values that only the button family reads (`repo:RD-156`
 * properties 5 and 6). The press itself, `--_press`, is the shared press
 * module's. An `@property` rule in a shadow root registers nothing, so they
 * are registered here, with their names as whole string literals, which the
 * production build renames with the sheets.
 *
 * - `--_squeeze-before` and `--_squeeze-after`: in a standard group, the
 *   press of the member before and after the button, which narrows the
 *   button's side that faces it.
 * - The corners and inline spaces at rest and pressed, which `.host` mixes
 *   by the press. Their changes at rest are CSS transitions of these values.
 */
for (const name of ['--_squeeze-before', '--_squeeze-after']) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

for (const name of [
  '--_rest-outer-corner',
  '--_pressed-outer-corner',
  '--_rest-inner-corner',
  '--_pressed-inner-corner',
  '--_rest-leading-space',
  '--_rest-trailing-space',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0px',
    name,
    syntax: '<length>',
  });
}

export {};
