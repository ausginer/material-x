import {
  use,
  type ControlledElement,
  type FormStateRestoreMode,
  type FormStateRestoreState,
} from '../element.ts';

/**
 * Runs when the browser restores a form-associated host's state, after a
 * navigation or by autofill.
 *
 * @param state - The state that the host gave `setFormValue`, its value when
 *   it gave none, or the browser's value for autofill.
 * @param mode - `'restore'` after a navigation, `'autocomplete'` for
 *   autofill.
 */
export type FormStateRestoreCallback = (
  state: FormStateRestoreState,
  mode: FormStateRestoreMode,
) => void;

/**
 * Registers a callback for a form-associated host's
 * `formStateRestoreCallback`.
 *
 * @remarks The host's class sets the static `formAssociated` to `true`.
 *
 * @param host - Form-associated host element.
 * @param callback - Callback invoked each time the browser restores the host's
 *   state.
 */
export function useFormStateRestore(
  host: ControlledElement,
  callback: FormStateRestoreCallback,
): void {
  use(host, { formStateRestore: callback });
}
