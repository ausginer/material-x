import { use, type ControlledElement } from '../element.ts';

/**
 * Runs when a form-associated host's disabled state changes.
 *
 * @param disabled - Whether the host is now disabled.
 */
export type FormDisabledCallback = (disabled: boolean) => void;

/**
 * Registers a callback for a form-associated host's `formDisabledCallback`.
 *
 * @remarks The host is disabled by its own `disabled` attribute or by a
 * disabled `<fieldset>` around it. The host's class sets the static
 * `formAssociated` to `true`.
 *
 * @param element - Form-associated host element.
 * @param callback - Callback invoked with the host's new disabled state.
 */
export function useFormDisabled(
  element: ControlledElement,
  callback: FormDisabledCallback,
): void {
  use(element, { formDisabled: callback });
}
