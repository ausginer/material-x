/**
 * Opens an old Storybook address, such as `?path=/docs/button-regular--docs`,
 * at `storybook`, Storybook's address, with the same query and fragment
 * (`repo:RD-235` property 2). GitHub Pages has no redirect rules, so Home's
 * head runs this. The layout inlines this function's source there, so it refers
 * to nothing outside itself.
 *
 * The browser parses no more of Home once it leaves, so in the head this leaves
 * before Home has a body to draw. Storybook takes Home's place in the tab's
 * history, so Back leads to the page before Home.
 */
export function openStorybookPage(storybook: string): void {
  if (new URLSearchParams(location.search).get('path')?.startsWith('/')) {
    location.replace(`${storybook}${location.search}${location.hash}`);
  }
}
