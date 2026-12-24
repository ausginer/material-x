import { Bool } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import {
  useARIAReferences,
  withoutReferences,
} from '../../core/utils/useARIAReferences.ts';

/**
 * Gives an input chip's buttons the host's ARIA. The primary button has all of
 * it, but with `removeonly` the host's description is the remove button's,
 * because the primary button is inert. The host's name is never the remove
 * button's, which `removelabel` names.
 */
export function useButtonARIA(
  host: ControlledElement,
  primary: HTMLButtonElement,
  remove: HTMLButtonElement,
): void {
  useARIA(host, primary, withoutReferences);

  // The button that has the host's description, which `removeonly` changes.
  const described: [HTMLButtonElement] = [primary];
  const updateReferences = useARIAReferences(host, [primary], described);

  useAttributes(host, {
    removeonly: via(Bool, (_, removeOnly) => {
      described[0].ariaDescribedByElements = null;
      described[0] = removeOnly ? remove : primary;
      updateReferences();
    }),
  });
}
