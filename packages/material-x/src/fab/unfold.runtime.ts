/*
 * How far an extended FAB is unfolded, from 0 closed to 1 open. Its change is
 * a CSS transition of this value, from which the extended sheet computes the
 * inline padding. It is a number and not a length, because Firefox applies a
 * CSS `zoom` twice to a registered length (`repo:RD-265`). An `@property` rule
 * in a shadow root registers nothing, so it is registered here, with its name
 * as a whole string literal, which the production build renames with the sheet.
 */
CSS.registerProperty({
  inherits: false,
  initialValue: '0',
  name: '--_unfolded',
  syntax: '<number>',
});

export {};
