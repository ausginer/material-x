/*
 * The values that move an item's visible box inside the box that the scroll
 * places. An `@property` rule in a shadow root registers nothing, so they are
 * registered here, with their names as whole string literals, which the
 * production build renames with the sheets.
 *
 * - `--_yield-before` and `--_yield-after`: the press of the item before and
 *   after, which narrows the item's side that faces it.
 * - `--_rearrange` and `--_rearrange-speed`: a spring from 1 at rest, and one
 *   from 0 at a speed of 1 a second, both to 0. The carousel moves them.
 * - The lengths that the two are factors of: how far the item was from its new
 *   place when the arrangement changed, and how fast it moved then. They change
 *   with the scroll position, by an animation of the visible box.
 */
for (const name of [
  '--_yield-before',
  '--_yield-after',
  '--_rearrange',
  '--_rearrange-speed',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0',
    name,
    syntax: '<number>',
  });
}

for (const name of [
  '--_shift-start',
  '--_shift-width',
  '--_shift-start-speed',
  '--_shift-width-speed',
]) {
  CSS.registerProperty({
    inherits: true,
    initialValue: '0px',
    name,
    syntax: '<length>',
  });
}

export {};
