/**
 * Makes `button` change the view of a dialog once for each press, however long
 * the key is held. A browser presses a button again at each repeat of Enter, so
 * a held key would take the view back.
 *
 * The button can move the focus with the view. What gets the focus then gets the
 * repeats too, and has to ignore them itself.
 */
export function addViewButtonListeners(
  button: HTMLElement,
  change: () => void,
): void {
  // Another held key keeps its default, such as a Tab that passes the button.
  button.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') {
      event.preventDefault();
    }
  });
  button.addEventListener('click', change);
}
