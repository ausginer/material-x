/*
 * Prototype P1 only: how far a pressed item reaches over its neighbours, and
 * how far they give way. The names are whole string literals, which the
 * production build renames with the sheets.
 */
for (const name of ['--_grow-start', '--_grow-end']) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0px',
    name,
    syntax: '<length>',
  });
}

export {};
