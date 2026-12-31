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
    // A link to the address that the page already has adds no step to the
    // history. Taking the fragment from the address first lets the link add its
    // step, and the step that the reader leaves keeps their place. A step with
    // the same address added here isn't enough: Chromium's Back then stays at
    // the top.
    if (location.hash === button.getAttribute('href')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
}
