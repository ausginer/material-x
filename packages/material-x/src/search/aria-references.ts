import type { ARIATransformer } from '@ydinjs/core/controllers/useARIA.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

const REFERENCES: readonly string[] = ['aria-labelledby', 'aria-describedby'];

/**
 * `useARIA`'s transformer for a target that {@link useARIAReferences} gives
 * the referenced elements. An id doesn't resolve in a shadow tree, so the
 * attributes that reference elements by id aren't copied.
 */
export const withoutReferences: ARIATransformer = (name, value) =>
  REFERENCES.includes(name) ? null : value;

/**
 * Gives `labelled` the elements that the host's `aria-labelledby` references
 * on the page, and `described` those of its `aria-describedby`, on each
 * connect and each change of either attribute.
 *
 * @returns The function that resolves the references again, for an element
 * that the page added after the attribute.
 */
export function useARIAReferences(
  host: ControlledElement,
  labelled: readonly HTMLElement[],
  described: readonly HTMLElement[],
): () => void {
  const resolve = () => {
    const labelledBy = host.ariaLabelledByElements;
    const describedBy = host.ariaDescribedByElements;

    // Null removes the attribute, and an empty list would leave it empty.
    for (const target of labelled) {
      target.ariaLabelledByElements = labelledBy?.length ? labelledBy : null;
    }

    for (const target of described) {
      target.ariaDescribedByElements = describedBy?.length ? describedBy : null;
    }
  };

  useConnected(host, resolve);
  useMutationObserver(host, resolve, { attributeFilter: [...REFERENCES] });

  return resolve;
}
