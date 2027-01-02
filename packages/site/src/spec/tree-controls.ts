/**
 * The two controls that open the page tree under 840px (`repo:RD-294`): the
 * disclosure at the page's top, and the round button, which is shown while that
 * one isn't in view. Each press loads the sheet's module, once, and opens the
 * tree in it. In the HTML the controls are a disclosure and a link to the page's
 * start, and they do what those do when the module can't be loaded.
 *
 * The page moves to the place of a section's link in the tree, here where the
 * tree is in the page, and in `tree-sheet.ts` where it is in the sheet.
 */
import { moveTo } from './movement.ts';
import { opensElsewhere } from './opens-elsewhere.ts';

/** The top app bar covers this part of the window, `--site-top-bar-height`. */
const COVERED_MARGIN = '-64px 0px 0px';

/** Opens the sheet, and gives the focus back to `opener` when it closes. */
type OpenTreeSheet = (opener: HTMLElement) => void;

export function setUpTreeControls(document: Document): void {
  const button = document.querySelector<HTMLElement>('.tree-button');

  // The sections' own pages have no tree.
  if (!button) {
    return;
  }

  const tree = document.querySelector<HTMLDetailsElement>('.spec-tree')!;
  const summary = tree.querySelector('summary')!;
  const wide = matchMedia('(width >= 840px)');
  let isSummaryInView = true;
  let sheet: Promise<OpenTreeSheet> | undefined;

  // From 840px the styles display neither control, so the summary is never in
  // view there.
  const showButton = () => {
    const isHidden = isSummaryInView || wide.matches;

    // Each write is a change, so that loading the page changes nothing.
    if (button.hidden !== isHidden) {
      button.hidden = isHidden;
    }
  };

  new IntersectionObserver(
    (entries) => {
      isSummaryInView = entries.at(-1)!.isIntersecting;
      showButton();
    },
    { rootMargin: COVERED_MARGIN },
  ).observe(summary);
  wide.addEventListener('change', showButton);

  const openTree = (opener: HTMLElement, openWithoutSheet: () => void) => {
    sheet ??= import('./tree-sheet.ts').then(({ createTreeSheet }) =>
      createTreeSheet(document),
    );
    sheet.then(
      (open) => {
        open(opener);
      },
      () => {
        // The next press tries again.
        sheet = undefined;
        openWithoutSheet();
      },
    );
  };

  summary.addEventListener('click', (event) => {
    // The tree is open in place when the reader opened it before this script
    // ran, or when the sheet couldn't be loaded. The press then closes it.
    if (tree.open) {
      return;
    }

    event.preventDefault();
    openTree(summary, () => {
      tree.open = true;
    });
  });

  button.addEventListener('click', (event) => {
    if (opensElsewhere(event)) {
      return;
    }

    event.preventDefault();
    openTree(button, () => {
      moveTo(button.getAttribute('href')!);
    });
  });

  tree.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      '.tree-sections a',
    );

    if (!link || opensElsewhere(event)) {
      return;
    }

    event.preventDefault();
    moveTo(link.hash);
  });
}
