import { setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { hasSlottedContent } from '../../core/utils/hasSlottedContent.ts';
import { useARIAReferences } from '../../core/utils/useARIAReferences.ts';
import type { SliderLike } from '../slider-like.ts';

/**
 * The host's `aria-*` that the control doesn't take as they are: the native
 * range reports its own value and bounds, and ids don't resolve in the shadow
 * tree, so {@link useARIAReferences} passes the referenced elements.
 */
const UNMIRRORED_ARIA: readonly string[] = [
  'aria-valuenow',
  'aria-valuemin',
  'aria-valuemax',
  'aria-labelledby',
  'aria-describedby',
];

/**
 * Names and describes `input` by the host, and gives it the host's
 * `valuetext` while the host has no `aria-valuetext`.
 *
 * The name's sources, in order, are the host's `aria-labelledby`, the content
 * that reaches `labelSlot`, the host's `aria-label`, which `useARIA` mirrors, and
 * the host's `<label>`s. `label`, the slot's container, names the input.
 */
export function useSliderARIA(
  host: ControlledElement & SliderLike,
  input: HTMLInputElement,
  label: HTMLElement,
  labelSlot: HTMLSlotElement,
): void {
  const innards = internals(host);

  useAttributes(host, {
    valuetext: (_, value) => {
      if (!host.hasAttribute('aria-valuetext')) {
        setAttribute(input, 'aria-valuetext', value);
      }
    },
  });

  useARIA(host, input, (name, value) => {
    if (UNMIRRORED_ARIA.includes(name)) {
      return null;
    }

    return name === 'aria-valuetext' ? (value ?? host.valuetext) : value;
  });

  const resolveReferences = useARIAReferences(host, [input], [input], () => {
    if (hasSlottedContent(labelSlot)) {
      return [label];
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    return host.ariaLabel?.trim()
      ? null
      : ([...innards.labels] as HTMLLabelElement[]);
  });

  labelSlot.addEventListener('slotchange', resolveReferences);
  // The page may have added a `<label>` or a referenced element since the last
  // change.
  input.addEventListener('focus', resolveReferences);
}
