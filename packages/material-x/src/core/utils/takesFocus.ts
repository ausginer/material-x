/**
 * Matches what the browser disables. A disabled `<fieldset>` isn't something
 * disabled here: a press on a text in it takes the focus from what had it, and
 * one with a `tabindex` can take the focus itself.
 */
export const DISABLED = ':disabled:not(fieldset)';

// The elements that take the focus of a press unless they are disabled.
// `:read-write` finds an editable element.
const FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],:read-write';

/**
 * Whether an element takes the focus of a press on it. One whose shadow root
 * delegates focus does when an element in that root does. So a component that
 * its group disables doesn't, because the native element in its root is
 * disabled. The component's own `disabled` attribute doesn't say that.
 */
export function takesFocus(element: Element): boolean {
  return (
    !element.matches(DISABLED) &&
    (element.matches(FOCUSABLE) ||
      (!!element.shadowRoot?.delegatesFocus &&
        [...element.shadowRoot.querySelectorAll('*')].some(takesFocus)))
  );
}
