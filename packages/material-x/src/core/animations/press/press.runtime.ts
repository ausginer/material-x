/*
 * `--_press`, the press that `usePress` moves with a spring, 0 at rest and 1
 * pressed (`repo:RD-156` property 2, `repo:RD-164` properties 2 and 8). The
 * button family and the interactive list items read it. An `@property` rule
 * in a shadow root registers nothing, so it is registered here, with its name
 * as a whole string literal, which the production build renames with the
 * sheets. Each name is registered once in a document, by one module.
 */
CSS.registerProperty({
  inherits: true,
  initialValue: '0',
  name: '--_press',
  syntax: '<number>',
});

export {};
