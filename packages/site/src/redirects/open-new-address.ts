/**
 * Goes to `address` with the page's query and fragment, or to `storybook`,
 * when it isn't `null` and the query has one of Storybook's old addresses, such
 * as `?path=/docs/reference-api--docs` (`repo:RD-276` properties 4 and 5).
 * GitHub Pages has no redirect rules, so a redirect's head runs this. The build
 * inlines this function's source there, so it refers to nothing outside itself.
 *
 * The browser parses no more of the page once it leaves, so in the head this
 * leaves before the page has a body to draw. The new page takes this one's place
 * in the tab's history, so Back leads to the page before.
 */
export function openNewAddress(
  address: string,
  storybook: string | null,
): void {
  const isStorybook =
    storybook !== null &&
    new URLSearchParams(location.search).get('path')?.startsWith('/');

  location.replace(
    `${isStorybook ? storybook : address}${location.search}${location.hash}`,
  );
}
