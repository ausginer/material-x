const DOCS_ORIGIN = 'https://material-x.local';

/**
 * The address of a path under the docs' root, such as `api/core/index.html`.
 * The deployed docs hold Storybook at `storybook/`, one level below their root.
 * The dev server's Storybook is at the server's root, which has no parent, so
 * there the same address stays at the root.
 */
export function withDocsBase(path: string): string {
  return new URL(`../${path}`, new URL(import.meta.env.BASE_URL, DOCS_ORIGIN))
    .pathname;
}
