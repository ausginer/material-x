import { internals, type ControlledElement } from '../element.ts';
import { isSubmitButton } from './useFormActivation.ts';

/** The hosts of `useImplicitSubmission`, with the element that is typed in. */
const fields = new WeakMap<Element, HTMLElement>();

/** The types of a native `<input>` that HTML counts as a single-line text field. */
const TEXT_TYPES = /^(?:text|search|tel|url|email|password|number)$/u;

/**
 * Submits the host's form when the user presses Enter in the host, as the
 * browser does for a native text field. Use it for a form-associated host with
 * one line of typed text. A native `<input>` in a shadow tree belongs to no
 * form of the page, so the browser submits nothing for it.
 *
 * - **In a form with a submit button,** Enter clicks the first one in the order
 *   of the form's controls, and submits nothing when that button is disabled. A
 *   submit button is a control whose `type` is `"submit"`, except an
 *   `<input type="image">`, or a host of `useFormActivation` whose activation
 *   submits the form.
 * - **In a form without a submit button,** Enter submits the form only when the
 *   host is its one single-line text field, native or a host of this hook. A
 *   host whose `target` is `hidden` isn't one.
 * - **To stop the submission,** call `preventDefault()` on the `keydown` or the
 *   `keypress`, from any listener.
 * - **The submission comes in a task after the key,** so the field's `change`
 *   comes first. When the host is out of the document by then, nothing is
 *   submitted.
 *
 * An Enter that the browser gives no `keypress`, such as one that confirms a
 * word of an input method, submits nothing, so the component doesn't have to
 * tell it apart. Enter with Shift submits, and Enter with Control submits in
 * Firefox alone, as in a native text field.
 *
 * @param host - Form-associated custom-element host.
 * @param target - The element of the host's shadow tree in which the user
 *   types: its `<input>`, or an element around several.
 */
export function useImplicitSubmission(
  host: ControlledElement,
  target: HTMLElement,
): void {
  const innards = internals(host);

  fields.set(host, target);

  target.addEventListener('keypress', (event) => {
    // The `key` is `Enter` also for Control with Enter in Chromium, at which a
    // native field doesn't submit. Only the `charCode` tells the two apart: it
    // is 13 at each `keypress` at which a native field submits.
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- no other property tells them apart
    if (event.charCode !== 13) {
      return;
    }

    // The page's listeners run after this one, and a microtask would run
    // between them. Only a task comes after all of them and after the
    // browser's own work for the key.
    setTimeout(() => {
      // Read once, because the walk and the request are on one form.
      const { form } = innards;
      if (event.defaultPrevented || !form || !host.isConnected) {
        return;
      }

      let count = 0;

      for (const control of form.elements) {
        if (isSubmitButton(control)) {
          // The button's own code decides the rest. A disabled one ignores
          // the call.
          (control as HTMLElement).click();
          return;
        }

        if (
          fields.get(control)?.hidden === false ||
          (control instanceof HTMLInputElement && TEXT_TYPES.test(control.type))
        ) {
          count += 1;
        }
      }

      if (count === 1) {
        form.requestSubmit();
      }
    });
  });
}
