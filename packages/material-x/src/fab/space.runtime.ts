/*
 * The inline spaces of an extended FAB's box, which its inline padding reads.
 * Their changes are CSS transitions of these values. They are
 * `<length-percentage>`s, so a percentage in `--md-fab-container-width` draws
 * as it does in the padding of a FAB that isn't extended. An `@property` rule
 * in a shadow root registers nothing, so they are registered here, with their
 * names as whole string literals, which the production build renames with the
 * sheets.
 */
for (const name of ['--_inline-start-space', '--_inline-end-space']) {
  CSS.registerProperty({
    inherits: false,
    initialValue: '0px',
    name,
    syntax: '<length-percentage>',
  });
}

export {};
