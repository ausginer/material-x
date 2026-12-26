import type { ARIATransformer } from '@ydinjs/core/controllers/useARIA.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

const REFERENCES: readonly string[] = ['aria-labelledby', 'aria-describedby'];

/**
 * `useARIA`'s transformer for a target that {@link useARIAReferences} gives
 * the referenced elements. An id doesn't resolve in a shadow tree, and a list
 * of elements set on the host leaves the attribute empty, so the attributes
 * that reference elements aren't copied.
 */
export const withoutReferences: ARIATransformer = (name, value) =>
  REFERENCES.includes(name) ? null : value;

/**
 * Gives each of `labelled` the host's `ariaLabelledByElements`, and each of
 * `described` its `ariaDescribedByElements`, on each connect and each change
 * of the host's `aria-labelledby`, `aria-describedby` or `aria-label`. The
 * page sets either list by the attribute's ids or by the property.
 *
 * Without a list of the host's, `labelled` takes the elements that `fallback`
 * returns, or none. Run the returned function when a source of `fallback`
 * other than `aria-label` changes.
 *
 * Each update reads `described` again. A component whose described element
 * changes takes the description from the old one, writes the new one into the
 * array and runs the returned function.
 *
 * @remarks Call after `useARIA`, whose removal of an attribute from a target
 * also removes the elements that were set on it.
 *
 * @returns The function that gives the lists again, also for an element that
 * the page added after the attribute that references it.
 */
export function useARIAReferences(
  host: ControlledElement,
  labelled: readonly HTMLElement[],
  described: readonly HTMLElement[],
  fallback?: () => readonly Element[] | null,
): () => void {
  const resolve = () => {
    // Each list is read once, because a read resolves the attribute's ids.
    let labelledBy = host.ariaLabelledByElements;

    if (!labelledBy?.length) {
      labelledBy = fallback?.() ?? null;
    }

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
  // oxlint-disable-next-line ydin/no-mutation-observer -- a second write of a reference leaves the attribute as it was, which runs no attribute callback
  useMutationObserver(host, resolve, {
    attributeFilter: [...REFERENCES, 'aria-label'],
  });

  return resolve;
}
