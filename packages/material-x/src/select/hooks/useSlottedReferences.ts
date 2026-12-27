import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { descriptionContext } from '../../core/utils/descriptionContext.ts';
import { hasSlottedContent } from '../../core/utils/hasSlottedContent.ts';
import { useChildContext } from '../../core/utils/useChildContext.ts';

/**
 * Names the host by the elements of `labelSlot`, and describes it by those of
 * `supportSlot` and then by the text of the tooltip that the host is the anchor
 * of, only while the host has no name or description of its own. The internals'
 * references are the default for `aria-labelledby`, which the name computation
 * takes before a host `aria-label`.
 *
 * The host's class observes `aria-label`, `aria-labelledby` and
 * `aria-describedby`.
 */
export function useSlottedReferences(
  host: ControlledElement,
  labelSlot: HTMLSlotElement,
  supportSlot: HTMLSlotElement,
): void {
  const innards = internals(host);
  let tooltipText: readonly Element[] = [];

  const name = () => {
    innards.ariaLabelledByElements =
      hasSlottedContent(labelSlot) &&
      !host.hasAttribute('aria-labelledby') &&
      !host.hasAttribute('aria-label')
        ? labelSlot.assignedElements()
        : null;
  };

  const describe = () => {
    const descriptions = [
      ...(hasSlottedContent(supportSlot) ? supportSlot.assignedElements() : []),
      ...tooltipText,
    ];
    innards.ariaDescribedByElements =
      descriptions.length > 0 && !host.hasAttribute('aria-describedby')
        ? descriptions
        : null;
  };

  useConnected(host, () => {
    name();
    describe();
  });
  useAttributes(host, {
    'aria-label': name,
    'aria-labelledby': name,
    'aria-describedby': describe,
  });
  labelSlot.addEventListener('slotchange', name);
  supportSlot.addEventListener('slotchange', describe);
  useChildContext(host, descriptionContext, {
    description(value = []) {
      tooltipText = value;
      describe();
    },
  });
}
