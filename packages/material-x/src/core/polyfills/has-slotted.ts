import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { hasSlottedContent } from '../utils/hasSlottedContent.ts';

const DEFAULT_SLOT_STATE_NAME = 'default';

/**
 * Marks which of `slots`, the slots of `host`'s shadow tree that the component
 * passes, have content: each slot gets the class
 * `has-slotted`, and the host the state `has-<slot name>`, or `has-default` for
 * the default slot. The build's `hasSlottedFallbackVisitor`
 * (`@ydinjs/vite-custom-element-assets`) rewrites `:has-slotted` to the class,
 * and writes `:host(:state(has-<class>))` beside each
 * `:host:has(.<class>:has-slotted)`. So a slot's `name` and the class beside
 * `:has-slotted` must agree.
 *
 * The state is set in every engine, because no selector tells reliably whether
 * `:host:has()` matches: Firefox reports it as supported and doesn't match it.
 * Where both selectors match, they set the same declarations. This function and
 * the build's rewrite go together, once every supported engine matches
 * `:has-slotted` and `:host:has()`, and its `:has-slotted` doesn't match an
 * empty forwarded slot that was assigned before it was in a shadow tree.
 *
 * Each slot is read on its `slotchange` and on each connection of the host,
 * for the reason that {@link hasSlottedContent} gives.
 */
export function useHasSlottedPolyfill(
  host: ControlledElement,
  slots: Iterable<HTMLSlotElement>,
): void {
  const innards = internals(host);

  const mark = (slot: HTMLSlotElement) => {
    const hasContent = hasSlottedContent(slot);

    slot.classList.toggle('has-slotted', hasContent);
    toggleState(
      innards,
      `has-${slot.name || DEFAULT_SLOT_STATE_NAME}`,
      hasContent,
    );
  };

  for (const slot of slots) {
    slot.addEventListener('slotchange', () => {
      mark(slot);
    });
  }

  useConnected(host, () => {
    for (const slot of slots) {
      mark(slot);
    }
  });
}
