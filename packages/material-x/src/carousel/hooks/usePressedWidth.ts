import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import '../press.runtime.ts';
import type { CarouselItemHost } from '../utils.ts';

/**
 * Prototype only, with `data-p2-press` on the carousel: a pressed item gets
 * wider, and its neighbours give way.
 */
export function usePressedWidth(
  host: ControlledElement,
  getItems: () => readonly CarouselItemHost[],
): void {
  let release: (() => void) | undefined;

  const end = () => {
    release?.();
    release = undefined;
  };

  host.addEventListener('pointerdown', ({ target }) => {
    end();
    const items = getItems();
    const index = items.findIndex(
      (item) => target instanceof Node && item.contains(target),
    );

    if (!('p2Press' in host.dataset) || index < 0) {
      return;
    }

    const write = (pressed: boolean) => {
      for (const [item, state] of [
        [items[index - 1], 'carousel-before-pressed'],
        [items[index], 'carousel-pressed'],
        [items[index + 1], 'carousel-after-pressed'],
      ] as const) {
        if (item) {
          toggleState(internals(item), state, pressed);
        }
      }
    };

    write(true);
    release = () => {
      write(false);
    };
  });

  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    host.addEventListener(type, end);
  }
}
