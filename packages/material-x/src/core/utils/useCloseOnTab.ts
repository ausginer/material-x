/**
 * Closes `popover` when Tab or Shift+Tab, pressed in `host`, moves focus out of
 * the popover's flat tree, unless a listener cancelled the key (`repo:RD-188`).
 * No other move of focus closes it.
 *
 * @param host - The element that hears the popover's keys: the popover itself,
 *   or the host of the shadow tree that holds it.
 */
export function useCloseOnTab(host: HTMLElement, popover: HTMLElement): void {
  host.addEventListener('keydown', (event) => {
    // No check of the modifiers, because Safari moves focus with Alt+Tab.
    if (event.key !== 'Tab') {
      return;
    }

    // The decision comes once the key's task has ended. That task holds the
    // browser's move of focus and every listener's move in it, wherever the
    // listener is, and a microtask would run before the browser's move. The
    // popover's own `:focus-within` tells, and not the focus events that
    // reached it, because their order depends on where the page's listeners
    // are. No other move of focus closes it: the light dismiss closes it on a
    // press outside, and spares the button that names the popover, whose
    // `click` would open a closed one again.
    setTimeout(() => {
      if (
        !event.defaultPrevented &&
        !popover.matches(':focus-within') &&
        popover.matches(':popover-open')
      ) {
        popover.hidePopover();
      }
    });
  });
}
