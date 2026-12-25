import { useFormStateRestore } from '@ydinjs/core/controllers/useFormStateRestore.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type { Edit } from './readEdit.ts';

/**
 * Takes back the value that the user or a script gave the host before a
 * navigation, from the state that the host gave `setFormValue`: its tag name,
 * a colon and the value.
 *
 * Firefox can hand an element that upgrades after parsing another element's
 * state, and set the form value to it, so only a state that names the element
 * is its own, and `sync` writes the form value again either way. A value that
 * follows the attribute gives no state to restore.
 *
 * @param edit - The user's edit from before the upgrade, if any. The state is
 *   from an earlier visit, so it doesn't replace an edit from this one.
 * @param take - Takes the restored value.
 * @param sync - Writes the form value. It runs after `take`.
 *
 * @internal
 */
export function useValueRestore(
  host: ControlledElement,
  edit: Edit | undefined,
  take: (value: string) => void,
  sync: () => void,
): void {
  useFormStateRestore(host, (state) => {
    const prefix = `${host.localName}:`;

    if (!edit && typeof state === 'string' && state.startsWith(prefix)) {
      take(state.slice(prefix.length));
    }

    sync();
  });
}
