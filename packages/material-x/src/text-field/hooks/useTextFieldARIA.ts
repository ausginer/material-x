import { setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { descriptionContext } from '../../core/utils/descriptionContext.ts';
import { hasSlottedContent } from '../../core/utils/hasSlottedContent.ts';
import { useChildContext } from '../../core/utils/useChildContext.ts';

/**
 * Names `input` by the container of `labelSlot` while the host has no
 * `aria-labelledby`.
 *
 * Describes it by the host's `ariaDescribedByElements` while the host has an
 * `aria-describedby`, which the page alone sets. Without one, it is described
 * by each container of `supporting` whose slot has content, in order, and
 * then by the text of the tooltip that the host is the anchor of.
 */
export function useTextFieldARIA(
  host: ControlledElement,
  input: HTMLElement,
  labelSlot: HTMLSlotElement,
  supporting: ReadonlyArray<
    readonly [container: HTMLElement, slot: HTMLSlotElement]
  >,
): void {
  let tooltipText: readonly Element[] = [];

  const getLabel = () => (hasSlottedContent(labelSlot) ? 'label' : null);

  const describe = () => {
    const own = supporting
      .filter(([, slot]) => hasSlottedContent(slot))
      .map(([container]) => container);

    if (host.hasAttribute('aria-describedby')) {
      input.ariaDescribedByElements = host.ariaDescribedByElements;
    } else if (tooltipText.length > 0) {
      input.ariaDescribedByElements = [...own, ...tooltipText];
    } else {
      // The ids stay in a serialized shadow root, and a list of elements
      // doesn't.
      setAttribute(
        input,
        'aria-describedby',
        own.map(({ id }) => id).join(' ') || null,
      );
    }
  };

  // An id of the page's doesn't resolve in the shadow tree, so `describe`
  // writes the description.
  useARIA(host, input, (name, value) => {
    if (name === 'aria-describedby') {
      return null;
    }

    return name === 'aria-labelledby' ? (value ?? getLabel()) : value;
  });

  const name = () => {
    if (!host.hasAttribute('aria-labelledby')) {
      setAttribute(input, 'aria-labelledby', getLabel());
    }
  };

  labelSlot.addEventListener('slotchange', name);

  for (const [, slot] of supporting) {
    slot.addEventListener('slotchange', describe);
  }

  // This and the observer run after `useARIA`'s, which clear the description.
  useConnected(host, () => {
    name();
    describe();
  });
  // oxlint-disable-next-line ydin/no-mutation-observer -- a second write of `ariaDescribedByElements` leaves the attribute as it was, which runs no attribute callback
  useMutationObserver(host, describe, {
    attributeFilter: ['aria-describedby'],
  });

  useChildContext(host, descriptionContext, {
    description(value = []) {
      tooltipText = value;
      describe();
    },
  });
}
