/**
 * The mark of the section being read, in the page tree (`repo:RD-288` property
 * 4): the last tab whose heading is in the window's upper quarter or above it,
 * the last tab at the page's end, and none above the first heading.
 */

/**
 * The window's upper quarter and everything above it. A root that started at
 * the window's top would miss each heading that a jump moves past it, because
 * the heading is outside the root before the jump and after it.
 */
const READ_MARGIN = '1000000px 0px -75% 0px';

/**
 * The part of the footer that is in view at the page's end. Chromium reports
 * less than the whole footer there in windows of some sizes.
 */
const END_RATIO = 0.9;

export function setUpSectionMark(document: Document): void {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('.tree-sections a'),
  ];

  // A page with one tab has no sections in the tree.
  if (links.length === 0) {
    return;
  }

  const read = new Set<Element>();
  let isAtEnd = false;

  const mark = () => {
    const current = (isAtEnd ? links.length : read.size) - 1;

    links.forEach((link, index) => {
      if (index === current) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const headings = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          read.add(target);
        } else {
          read.delete(target);
        }
      }

      mark();
    },
    { rootMargin: READ_MARGIN },
  );

  for (const link of links) {
    headings.observe(
      document.getElementById(link.getAttribute('href')!.slice(1))!,
    );
  }

  new IntersectionObserver(
    (entries) => {
      isAtEnd = entries.at(-1)!.intersectionRatio >= END_RATIO;
      mark();
    },
    { threshold: END_RATIO },
  ).observe(document.querySelector('footer')!);
}
