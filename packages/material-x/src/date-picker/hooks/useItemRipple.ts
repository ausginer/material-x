import type { ControlledElement } from '@ydinjs/core/element.js';
import { getZoom, useRipple } from '../../core/animations/ripple/ripple.ts';

/**
 * Draws the press ripple of the items of `container` with one element,
 * `ripple`, which stands beside the items in the content that scrolls. Its wave
 * so stays at the place of the press, also when the press draws the item again
 * or the item's element moves to another place.
 *
 * The sheet gives `ripple` the size and the shape of an item's state layer, with
 * its middle at `--_x` and `--_y`, and the item gives its color,
 * `--_state-color`. `isItem` tells whether an event's target is an item that a
 * press can choose.
 */
export function useItemRipple(
  host: ControlledElement,
  container: HTMLElement,
  ripple: HTMLElement,
  isItem: (target: EventTarget) => boolean,
): void {
  /** The item under the last press, or `null`. */
  let pressed: HTMLElement | null = null;

  // It runs before the ripple's own listener, which is on the host.
  container.addEventListener('pointerdown', ({ isPrimary, target }) => {
    if (isPrimary) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      pressed = isItem(target!) ? (target as HTMLElement) : null;
    }
  });

  useRipple(
    host,
    ripple,
    ripple,
    // A `click` starts a wave where no press did. In an item, that is a script's
    // or a screen reader's, and a key chooses at once.
    (event) =>
      event.type !== 'click' &&
      !!pressed &&
      event.composedPath().includes(pressed),
    () => {
      const item = pressed!.getBoundingClientRect();
      const track = ripple.parentElement!.getBoundingClientRect();
      const zoom = getZoom(ripple);

      for (const [name, value] of [
        ['--_x', `${(item.left + item.width / 2 - track.left) / zoom}px`],
        ['--_y', `${(item.top + item.height / 2 - track.top) / zoom}px`],
        [
          '--_ripple-color',
          getComputedStyle(pressed!).getPropertyValue('--_state-color'),
        ],
      ] as const) {
        ripple.style.setProperty(name, value);
      }
    },
  );
}
