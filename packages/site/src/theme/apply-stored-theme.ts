/**
 * Applies the picked theme to the root before the first paint (`repo:RD-170`
 * property 5), and again when the browser restores the page from its
 * back/forward cache, where no script of the page starts again. The layout
 * inlines this function's source in the head, called with `THEME_KEY`, the
 * schemes' version and their roles joined by commas, so it refers to nothing
 * outside itself.
 *
 * The site's origin is shared with every GitHub Pages site of the account, so
 * the entry is checked before anything is written: its version is the build's,
 * its names are the build's roles, one role per name and in order, and each role
 * is a pair of `#rrggbb` colours.
 * Otherwise the entry is removed whole and the page has the default theme.
 * Each role is an inline style of the root, which outranks `theme.css`, and
 * is a `light-dark()`, so the scheme choice works on it unchanged. Without
 * storage the root keeps the theme that the page has.
 *
 * The root's `data-seed` and `data-variant` name the theme that the page loads
 * or is restored with, and `picker.ts` writes the visitor's pick there. The
 * picker's controls read them there, because another tab can store another
 * theme while the page loads (`repo:RD-186`), and because without storage the
 * root is the only record of the visit's pick (#807).
 */
export function applyStoredTheme(
  key: string,
  version: string,
  roles: string,
): void {
  const { dataset, style } = document.documentElement;
  const expected = roles.split(',');
  const apply = () => {
    try {
      const text = localStorage.getItem(key);
      let entry:
        | Partial<{
            version: unknown;
            seed: unknown;
            variant: unknown;
            colors: Record<string, unknown>;
          }>
        | undefined;
      let values: string[] | undefined;

      if (text !== null) {
        try {
          entry = JSON.parse(text);
          // Throws for an entry without colours, which is removed.
          const colors = entry!.colors!;
          const names = Object.keys(colors);

          // Name by name, so that a name with a comma isn't taken for two roles.
          if (
            entry!.version !== version ||
            names.length !== expected.length ||
            names.some((name, index) => name !== expected[index])
          ) {
            throw new Error('another build');
          }

          values = names.map((name) => {
            const pair = colors[name];

            if (
              !Array.isArray(pair) ||
              pair.length !== 2 ||
              !pair.every(
                (color) =>
                  typeof color === 'string' && /^#[\da-f]{6}$/u.test(color),
              )
            ) {
              throw new Error('not a colour');
            }

            return `light-dark(${pair[0]}, ${pair[1]})`;
          });
        } catch {
          localStorage.removeItem(key);
        }
      }

      if (values) {
        Object.assign(dataset, { seed: entry!.seed, variant: entry!.variant });
        for (const [index, name] of expected.entries()) {
          style.setProperty(`--md-sys-color-${name}`, values[index]!);
        }
      } else {
        delete dataset['seed'];
        delete dataset['variant'];

        // A restored page can have the roles of a theme that is no longer
        // stored. A loading page has no inline style.
        if (style.length) {
          for (const name of expected) {
            style.removeProperty(`--md-sys-color-${name}`);
          }
        }
      }
    } catch {
      // Without storage the page has the default theme, or the visit's pick.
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
