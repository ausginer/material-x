/**
 * Applies the picked theme to the root before the first paint (`repo:RD-170`
 * property 5). The layout inlines this function's source in the head, called
 * with `THEME_KEY`, the schemes' version and their roles joined by commas, so
 * it refers to nothing outside itself.
 *
 * The site's origin is shared with every GitHub Pages site of the account, so
 * the entry is checked before anything is written: its version is the build's,
 * its names are the build's roles, one role per name and in order, and each role
 * is a pair of `#rrggbb` colours.
 * Otherwise the entry is removed whole and the page has the default theme.
 * Each role is an inline style of the root, which outranks `theme.css`, and
 * is a `light-dark()`, so the scheme choice works on it unchanged.
 *
 * The root's `data-seed` and `data-variant` name the theme that the page loads
 * with. The picker's controls read them there, because another tab can store
 * another theme while the page loads (`repo:RD-186`).
 */
export function applyStoredTheme(
  key: string,
  version: string,
  roles: string,
): void {
  try {
    const text = localStorage.getItem(key);

    if (text !== null) {
      try {
        const entry: Partial<{
          version: unknown;
          seed: unknown;
          variant: unknown;
          colors: Record<string, unknown>;
        }> = JSON.parse(text);
        // Throws for an entry without colours, which is removed.
        const colors = entry.colors!;
        const names = Object.keys(colors);
        const expected = roles.split(',');

        // Name by name, so that a name with a comma isn't taken for two roles.
        if (
          entry.version !== version ||
          names.length !== expected.length ||
          names.some((name, index) => name !== expected[index])
        ) {
          throw new Error('another build');
        }

        const values = names.map((name) => {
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

        Object.assign(document.documentElement.dataset, {
          seed: entry.seed,
          variant: entry.variant,
        });
        names.forEach((name, index) => {
          document.documentElement.style.setProperty(
            `--md-sys-color-${name}`,
            values[index]!,
          );
        });
      } catch {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Without storage the page has the default theme.
  }
}
