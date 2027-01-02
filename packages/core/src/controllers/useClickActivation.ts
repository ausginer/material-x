import type { ControlledElement } from '../element.ts';

/**
 * Makes a `click` aimed at a custom-element host activate the native control in
 * its shadow tree, as it does on a native button. Use it for a host that wraps
 * a button, a link or an input. Without it, the page's `host.click()` and, when
 * the host is form-associated, its `<label>` don't reach the control.
 *
 * A `click` is aimed at the host when its target is the host itself. The hook
 * stops it and calls the control's `click()` in its place. A `click` that
 * starts inside the shadow tree, such as a press's, passes through unchanged.
 *
 * Call the hook in the host's constructor, so that its listener runs before the
 * ones that the page adds to the host later. What a listener outside the shadow
 * tree gets:
 *
 * - It gets the control's `click` alone, once. Its `isTrusted` is false, and it
 *   has no coordinates, `detail` or modifier keys, also when a person pressed
 *   the `<label>`, so don't decide anything by these.
 * - While the control is disabled, it gets no `click`, because the control's
 *   `click()` does nothing.
 * - A capture listener that runs before the hook's gets the `click` at the host
 *   first, also while the control is disabled. It is a listener above the host,
 *   or one added to the host before the hook was called. Cancel the `click`
 *   there to keep the control from being activated. The later listeners then
 *   get that canceled `click`.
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
