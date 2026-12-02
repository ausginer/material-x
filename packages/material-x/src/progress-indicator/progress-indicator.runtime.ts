/*
 * The numbers that the progress indicators animate. An `@property` rule in a
 * shadow root's stylesheet registers nothing, so the module registers them for
 * the document, and each name starts with the component's name. Each name is
 * a whole string literal, which the production build renames as the CSS does.
 */
for (const name of [
  '--_progress-indicator-progress',
  '--_progress-indicator-amplitude',
  '--_progress-indicator-phase',
  '--_progress-indicator-head1',
  '--_progress-indicator-tail1',
  '--_progress-indicator-head2',
  '--_progress-indicator-tail2',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

export {};
