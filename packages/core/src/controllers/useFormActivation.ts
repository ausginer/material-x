import { internals, type ControlledElement } from '../element.ts';
import type { Typeable } from '../traits/typeable.ts';

/** The hosts of `useFormActivation`. */
const buttons = new WeakSet<Element>();

/**
 * Tells whether `control` is a submit button of its form. A host of
 * `useFormActivation` is one unless its `type` is `"button"` or `"reset"`, and
 * any other control only when its `type` is `"submit"`.
 *
 * @internal
 */
export function isSubmitButton(control: Element & Partial<Typeable>): boolean {
  return buttons.has(control)
    ? control.type !== 'button' && control.type !== 'reset'
    : control.type === 'submit';
}

/**
 * Makes a form-associated button host submit or reset the form that it is in,
 * by its `type`, as a native button does. The native `<button>` in the host's
 * shadow tree can't do it, because it belongs to no form of the page.
 *
 * In this example, `button` is the native button in the shadow tree of `host`:
 *
 * ```ts given host: Parameters<typeof useFormActivation>[0], button: HTMLButtonElement, useClickActivation: typeof import('./useClickActivation.ts').useClickActivation
 * useClickActivation(host, button);
 * useFormActivation(host, button);
 * ```
 *
 * - `type="submit"`, the default, requests the submission with the host as its
 *   submitter, `type="reset"` resets the form, and `type="button"` does
 *   nothing.
 * - The submission or the reset runs after the `click` has finished
 *   dispatching. To stop it, cancel the `click` in any listener.
 * - While the host is out of the document, an activation submits and resets
 *   nothing.
 * - Enter in a host of `useImplicitSubmission` clicks the form's first submit
 *   button, and a host that submits is one. Enter in a native `<input>` of the
 *   page doesn't click it, because the browser looks for native buttons alone.
 *
 * The caller makes sure that:
 *
 * - It also calls `useClickActivation`, from
 *   `@ydinjs/core/controllers/useClickActivation.js`. Without it, a `click`
 *   aimed at the host, such as the page's `host.click()`, doesn't reach
 *   `target`.
 * - It leaves the `command` and `commandForElement` of `target` alone. The hook
 *   sets both, and acts on that command.
 *
 * @param host - Form-associated custom-element host. Its optional `type` field
 *   selects the behavior and defaults to `"submit"`.
 * @param target - The host's native button, in its shadow tree.
 */
export function useFormActivation(
  host: ControlledElement & Typeable,
  target: HTMLButtonElement,
): void {
  const innards = internals(host);

  buttons.add(host);
  target.commandForElement = target;
  target.command = '--activate';

  target.addEventListener('command', () => {
    // Read once, so that the listener and the request are on one form.
    const { form } = innards;
    if (!form || !host.isConnected) {
      return;
    }

    if (host.type === 'reset') {
      form.reset();
      return;
    }

    if (!isSubmitButton(host)) {
      return;
    }

    // Attribute the submission to the host so `submit` listeners observe it as
    // the submitter, matching a native submit button. A form that refuses the
    // submission fires no `submit`, so the listener is removed after the
    // request either way.
    const controller = new AbortController();
    form.addEventListener(
      'submit',
      (submitEvent) => {
        Object.defineProperty(submitEvent, 'submitter', {
          configurable: true,
          value: host,
        });
      },
      { capture: true, signal: controller.signal },
    );
    form.requestSubmit();
    controller.abort();
  });
}
