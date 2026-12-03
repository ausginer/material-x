/*
 * The numbers that both progress indicators animate. An `@property` rule in a
 * shadow root's stylesheet registers nothing, so the module registers them for
 * the document, and each name starts with the component's name. Each name is
 * a whole string literal, which the production build renames as the CSS does.
 * Each indicator's module registers the numbers that only it draws.
 */
for (const name of [
  '--_progress-indicator-progress',
  '--_progress-indicator-phase',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

export {};
