import type { renderColors } from './render-colors.ts';
import type { ColorPair } from './schemes.ts';

/**
 * Applies the picked theme to the page before the first paint (`repo:RD-170`
 * property 5, `repo:RD-277` property 4), and again when the browser restores
 * the page from its back/forward cache, where no script of the page starts
 * again. The layout inlines this function's source in the head, called with
 * `THEME_KEY`, the id of the style element before it, the schemes' version, the
 * projects, the roles and `renderColors`, so it refers to nothing outside
 * itself.
 *
 * The site's origin is shared with every GitHub Pages site of the account, so
 * the entry is checked before anything is written: its version is the build's,
 * its projects are the build's, the names of each project's colors are the
 * build's roles, one role per name and in order, and each role is a pair of
 * `#rrggbb` colors. The names in the style sheet are the build's own.
 * Otherwise the entry is removed whole and the page has the default theme.
 * The style element isn't in a layer, so it outranks `theme.css`, and each
 * role is a `light-dark()`, so the scheme choice works on it unchanged. Without
 * storage the page keeps the theme that it has.
 *
 * The root's `data-seed` and `data-variant` name the theme that the page loads
 * or is restored with, and `picker.ts` writes the visitor's pick there. The
 * picker's controls read them there, because another tab can store another
 * theme while the page loads (`repo:RD-186`), and because without storage the
 * root is the only record of the visit's pick (#807).
 */
export function applyStoredTheme(
  key: string,
  styleId: string,
  version: string,
  projects: readonly string[],
  roles: readonly string[],
  render: typeof renderColors,
): void {
  const { dataset } = document.documentElement;
  const style = document.getElementById(styleId)!;
  /** The values of `record`, whose names are `names` in order, or a throw. */
  const readValues = (record: unknown, names: readonly string[]): unknown[] => {
    const entries = Object.entries(record as object);

    // Name by name, so that a name with a comma isn't taken for two names.
    if (
      entries.length !== names.length ||
      entries.some(([name], index) => name !== names[index])
    ) {
      throw new Error('another build');
    }

    return entries.map(([, value]) => value);
  };
  const apply = () => {
    try {
      const text = localStorage.getItem(key);
      let css = '';

      delete dataset['seed'];
      delete dataset['variant'];

      if (text !== null) {
        try {
          // Any other entry throws here or below, and is removed.
          const entry = JSON.parse(text) as Record<string, unknown>;

          if (entry['version'] !== version) {
            throw new Error('another build');
          }

          css = render(
            projects,
            roles,
            readValues(entry['colors'], projects).map((colors) =>
              readValues(colors, roles).map((pair) => {
                if (
                  !Array.isArray(pair) ||
                  pair.length !== 2 ||
                  !pair.every(
                    (color) =>
                      typeof color === 'string' && /^#[\da-f]{6}$/u.test(color),
                  )
                ) {
                  throw new Error('not a color');
                }

                return pair as unknown as ColorPair;
              }),
            ),
          );
          Object.assign(dataset, {
            seed: entry['seed'],
            variant: entry['variant'],
          });
        } catch {
          localStorage.removeItem(key);
        }
      }

      style.textContent = css;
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
