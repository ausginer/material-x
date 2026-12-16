import type { ControlledElement } from '../element.ts';

/**
 * Replaces a `click` aimed at a custom-element host with the `click` of its
 * internal native control.
 *
 * @remarks A `click` aimed at the host is one whose target is the host itself:
 * the page's `click()` or `dispatchEvent()`, or, when the host is
 * form-associated, a `<label>`'s activation. A `click` that starts inside the
 * shadow tree, such as a press's, passes through unchanged.
 *
 * The listener is a capture listener on the host, added when the hook is
 * called, in the host's constructor. So it runs before every listener that the
 * page adds to the host once the host is constructed. A capture listener that
 * the page added to the host before then, as it can to an element that is
 * upgraded later, runs first. The capture listeners that the constructor adds to
 * the host run in the order of their calls.
 *
 * - The hook's listener stops the `click` and calls the control's `click()`. So
 *   a capture listener that runs before it sees the `click` and then its
 *   replacement. Such a listener is above the host, or on the host and added
 *   before the hook is called: by the page before the host is constructed, or by
 *   the component's own constructor. Every other listener outside the shadow
 *   tree sees the replacement alone, once. The replacement's `isTrusted` is
 *   false, and it has no coordinates, `detail` or modifier keys, also when a
 *   person pressed the `<label>`.
 * - A `click` that a listener has cancelled before the hook's listener gets it
 *   isn't replaced. The listeners after that one get the same, cancelled
 *   `click`, and the control isn't activated.
 * - While the control is disabled, its `click()` does nothing. A capture listener
 *   that runs before the hook's, in any of the places that the first item names,
 *   still sees a `click` that was dispatched at the host. Unless that listener
 *   cancels it, no other listener on the host or above it gets a `click`.
 *
 * @param host - Custom-element host receiving direct activation.
 * @param target - Internal native control that owns activation behavior.
 */
export function useClickActivation(
  host: ControlledElement,
  target: HTMLElement,
): void {
  host.addEventListener(
    'click',
    (event) => {
      if (event.composedPath()[0] !== host || event.defaultPrevented) {
        return;
      }

      // The host has no native click default of its own; `preventDefault`
      // guards the form-associated case, where activating the host would
      // otherwise trigger implicit submission alongside the delegated click.
      event.preventDefault();
      event.stopImmediatePropagation();
      target.click();
    },
    { capture: true },
  );
}
