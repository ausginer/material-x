/*
 * The numbers that only the linear indicator animates: the wave's amplitude
 * and the ends of the two indeterminate lines, registered as
 * `progress-indicator.runtime.ts` registers the shared ones.
 */
for (const name of [
  '--_progress-indicator-amplitude',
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
