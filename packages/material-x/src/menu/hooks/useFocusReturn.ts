/**
 * Gives the focus back to the element that had it when the menu opened, when
 * the menu closes with the focus in its flat tree. The popover's own return
 * misses an item that a page's element passes on through a slot, and in Chromium
 * each item of a menu in a shadow tree.
 *
 * `beforetoggle` comes before the browser hides the menu, in the call or the
 * event that closes it. So the focus is back before the page's next listener
 * runs, and a dialog that the listener opens returns it to the same element.
 *
 * The menu reads the document's focus, which is outside the component, because a
 * person who uses the keyboard would lose their place on the page
 * (`repo:RD-280`).
 */
export function useFocusReturn(host: HTMLElement): void {
  // The innermost element that had the focus when the menu opened.
  let opener: Element | null = null;

  host.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'open') {
      opener = document.activeElement;

      while (opener?.shadowRoot?.activeElement) {
        opener = opener.shadowRoot.activeElement;
      }

      return;
    }

    if (host.matches(':focus-within')) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (opener as HTMLElement | null)?.focus({ preventScroll: true });
    }

    opener = null;
  });
}
