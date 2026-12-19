/** The `localStorage` key of the visitor's scheme choice. */
export const SCHEME_KEY = 'mx-site-scheme';

/**
 * Applies the stored scheme choice to the root before the first paint, and
 * again when the browser restores the page from its back/forward cache, where
 * no script of the page starts again. The layout inlines this function's
 * source in the head, called with `SCHEME_KEY`, so it runs before the body is
 * parsed and refers to nothing outside itself (`repo:RD-48` property 3).
 * Without a choice the root's `color-scheme` follows the system. Without
 * storage the root keeps the choice that the page has.
 */
export function applyStoredScheme(key: string): void {
  const apply = () => {
    try {
      const choice = localStorage.getItem(key);
      const { dataset } = document.documentElement;

      if (choice === 'light' || choice === 'dark') {
        dataset['scheme'] = choice;
      } else {
        delete dataset['scheme'];
      }
    } catch {
      // Without storage the page follows the system, or the visit's choice.
    }
  };

  apply();
  // The page's other `pageshow` listeners run after this one, which the head
  // adds first, so they read the root that it wrote (#807).
  addEventListener('pageshow', ({ persisted }) => {
    if (persisted) {
      apply();
    }
  });
}
