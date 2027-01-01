/**
 * The side sheet with the page tree under 840px (`repo:RD-294` properties 2 to
 * 4). `tree-controls.ts` loads this module at the first opening. The sheet takes
 * the page's own tree and keeps it between two openings, and the tree goes back
 * to its column when the window becomes wide.
 */
import '@ydinjs/material-x/side-sheet/side-sheet.js';
import { START_ID } from './page-start.ts';
import { showCurrentPage } from './show-current-page.ts';

/** The root's classes while the sheet is open, which keep the page as it is. */
const LOCKED_CLASS = 'scroll-locked';
const SCROLLBAR_ROOM_CLASS = 'scrollbar-room';

/**
 * Prepares the browser's Back to this place, for a link that adds a step to the
 * history and stays on the page.
 */
function keepPlace(document: Document): void {
  const target = document.getElementById(location.hash.slice(1));

  if (target?.closest('.component-section')) {
    // The address chooses the section that a component page shows, so it stays,
    // and `section-bar.ts` scrolls to the place.
    history.replaceState({ place: scrollY }, '');
    history.scrollRestoration = 'manual';
  } else if (location.hash) {
    // Each browser keeps the place of a step only when its address has no
    // fragment: with a section's, Chromium's Back goes to the section's start.
    // With the link's own, the link adds no step at all.
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search,
    );
  }
}

/** Creates the sheet, and returns the function that opens it. */
export function createTreeSheet(
  document: Document,
): (opener: HTMLElement) => void {
  const root = document.documentElement;
  const tree = document.querySelector<HTMLDetailsElement>('.spec-tree')!;
  const nav = tree.querySelector('.page-tree')!;
  const heading = document.querySelector('main h1')!;
  const wide = matchMedia('(width >= 840px)');
  const sheet = document.createElement('mx-side-sheet');

  sheet.className = 'tree-sheet';
  sheet.innerHTML = `<h2 slot="headline">${document.querySelector('.tree-button')!.getAttribute('aria-label')!}</h2><mx-icon-button slot="close" color="standard" aria-label="Close"><mx-icon>close</mx-icon></mx-icon-button>`;
  document.querySelector('main')!.append(sheet);

  sheet.querySelector('mx-icon-button')!.addEventListener('click', () => {
    sheet.close();
  });
  sheet.addEventListener('close', () => {
    root.classList.remove(LOCKED_CLASS, SCROLLBAR_ROOM_CLASS);
  });
  sheet.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a');

    // A link to another page, or one that opens elsewhere, is the browser's.
    if (
      link?.pathname !== location.pathname ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    // The sheet closes first, because closing it moves the focus to the opener,
    // and the step then moves the place from which Tab goes on.
    sheet.close();
    keepPlace(document);
    location.assign(link.hash || `#${START_ID}`);
  });
  wide.addEventListener('change', () => {
    if (wide.matches && nav.parentElement === sheet) {
      sheet.close();
      tree.append(nav);
      showCurrentPage();
    }
  });

  return (opener) => {
    // While this module loads, the window can become wide, and a second press
    // can come.
    if (wide.matches || sheet.open) {
      return;
    }

    if (nav.parentElement !== sheet) {
      // A tree that is open in place makes the page shorter as it leaves, and
      // the text that the reader sees stays where it is.
      const { top } = heading.getBoundingClientRect();
      sheet.append(nav);
      tree.open = false;
      scrollBy(0, heading.getBoundingClientRect().top - top);
    }

    // Read before the lock, which takes the scrollbar away.
    const { clientWidth } = root;
    root.classList.add(LOCKED_CLASS);
    root.classList.toggle(SCROLLBAR_ROOM_CLASS, root.clientWidth > clientWidth);
    // The sheet gives the focus back to the element that has it now, and Safari
    // gives a pressed control none.
    opener.focus({ preventScroll: true });
    sheet.showModal();
    showCurrentPage();
  };
}
