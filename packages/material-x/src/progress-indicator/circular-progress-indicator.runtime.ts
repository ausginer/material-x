/*
 * The number that only the circular indicator animates: the arc's head while
 * indeterminate, registered as `progress-indicator.runtime.ts` registers the
 * shared ones.
 */
CSS.registerProperty({
  inherits: true,
  initialValue: '0',
  name: '--_progress-indicator-arc-head',
  syntax: '<number>',
});

export {};
