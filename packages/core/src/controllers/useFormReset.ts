import { use, type ControlledElement } from '../element.ts';

/**
 * Runs when a form-associated host's form is reset.
 */
export type FormResetCallback = () => void;

/**
 * Registers a callback for a form-associated host's `formResetCallback`.
 *
 * @remarks The host's class sets the static `formAssociated` to `true`.
 *
 * @param element - Form-associated host element.
 * @param callback - Callback invoked each time the host's form is reset.
 */
export function useFormReset(
  element: ControlledElement,
  callback: FormResetCallback,
): void {
  use(element, { formReset: callback });
}
