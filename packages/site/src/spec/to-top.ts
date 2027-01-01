/**
 * The button to the top (`repo:RD-288` property 6): it is shown while the page
 * tree, a closed disclosure under 840px, isn't in view, and Back returns the
 * reader to where they were at each press. From 840px the styles never display
 * the button.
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

  button.addEventListener('click', () => {
    // The step that the reader leaves keeps their place in each browser only
    // when its address has no fragment. With the button's own, the link adds no
    // step at all. With a section's, Chromium's Back goes to the section's
    // start. A step with the same address added here isn't enough: Chromium's
    // Back then stays at the top.
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
}
