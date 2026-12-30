/*
 * `--_roundness`, which moves a chip's corner at rest: 0 at the corner of an
 * unselected filter chip and of an input chip without an avatar, and 1 at the
 * full one, of a selected filter chip and of an input chip with an avatar. A
 * CSS transition moves it. It is a number and no length, because Firefox
 * applies a CSS `zoom` twice to a registered length (`repo:RD-265`). An
 * `@property` rule in a shadow root registers nothing, so it is registered
 * here, with its name as a whole string literal, which the production build
 * renames with the sheets.
 */
CSS.registerProperty({
  inherits: false,
  initialValue: '0',
  name: '--_roundness',
  syntax: '<number>',
});

export {};
