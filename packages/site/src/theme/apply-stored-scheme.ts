/** The `localStorage` key of the visitor's scheme choice. */
export const SCHEME_KEY = 'mx-site-scheme';

/**
 * Applies the stored scheme choice to the root before the first paint. The
 * layout inlines this function's source in the head, called with
 * `SCHEME_KEY`, so it runs before the body is parsed and refers to nothing
 * outside itself (`repo:RD-48` property 3). Without a choice, or without
 * storage, the root's `color-scheme` follows the system.
 */
export function applyStoredScheme(key: string): void {
  try {
    const choice = localStorage.getItem(key);

    if (choice === 'light' || choice === 'dark') {
      document.documentElement.dataset['scheme'] = choice;
    }
  } catch {
    // Without storage the page follows the system.
  }
}
