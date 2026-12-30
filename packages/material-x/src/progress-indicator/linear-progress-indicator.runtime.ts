/*
 * The numbers of the linear indicator alone, registered as
 * `progress-indicator.runtime.ts` registers the shared ones: the wave's
 * amplitude and the ends of the two indeterminate lines, which it animates, and
 * the browser's error in a container unit, as a factor. Without a registration,
 * the parts would inherit the expression and compute it by their own container.
 */
for (const name of [
  '--_progress-indicator-amplitude',
  '--_progress-indicator-head1',
  '--_progress-indicator-tail1',
  '--_progress-indicator-head2',
  '--_progress-indicator-tail2',
  '--_progress-indicator-unit-error',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

export {};
