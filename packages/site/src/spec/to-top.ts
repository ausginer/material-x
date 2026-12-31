/**
 * Shows the button to the top while the page tree, a closed disclosure under
 * 840px, isn't in view (`repo:RD-288` property 6). From 840px the styles never
 * display the button.
 */

/** The top app bar covers this part of the window, `--site-top-bar-height`. */
const COVERED_MARGIN = '-64px 0px 0px';

export function setUpToTop(document: Document): void {
  const button = document.querySelector<HTMLElement>('.to-top');

  // `/material-x/spec/` itself has no button.
  if (!button) {
    return;
  }

  new IntersectionObserver(
    (entries) => {
      const { isIntersecting } = entries.at(-1)!;

      // Each write is a change, so that loading the page changes nothing.
      if (button.hidden !== isIntersecting) {
        button.hidden = isIntersecting;
      }
    },
    { rootMargin: COVERED_MARGIN },
  ).observe(document.querySelector('.spec-tree')!);
}
