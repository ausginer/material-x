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
 * Wires outer-form participation for a form-associated button host.
 *
 * @remarks On activation the host acts like a native submit/reset button of the
 * ancestor form reached through its `ElementInternals`: `type="submit"` (the
 * default) requests submission and attributes it to the host as the submitter,
 * `type="reset"` resets the form, and `type="button"` does nothing. The
 * internal native control lives in the shadow tree and cannot reach the outer
 * form on its own, so the host drives the form explicitly.
 *
 * The submission or the reset runs at `target`'s command, which the hook
 * gives `target` on itself. A command runs as the button's activation
 * behaviour: after the `click` has finished dispatching, and only if no
 * listener cancelled it, wherever that listener is. A `click` aimed at the
 * host reaches `target` through `useClickActivation`, which the component
 * calls. While the host is out of the document, an activation submits and
 * resets nothing. The form's listener that names the host as the submitter
 * lives only while the submission is requested.
 *
 * A host whose activation submits the form is also a submit button for
 * `useImplicitSubmission`, by which Enter in a text field of the form clicks
 * the first one. The browser's own implicit submission, from a native
 * `<input>`, looks for native buttons alone and doesn't find the host.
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
