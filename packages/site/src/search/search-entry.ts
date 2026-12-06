import '@ydinjs/material-x/search/search-view.js';

const view = document.querySelector('mx-search-view')!;
const bar = document.querySelector('mx-search-bar')!;
const compactButton = document.querySelector<HTMLElement>(
  'mx-icon-button.search',
)!;
const dockedWindow = matchMedia('(width >= 600px)');

/*
 * ⌘K on Apple's platforms and Ctrl+K elsewhere (`repo:RD-139` property 9). The
 * HTML declares Ctrl+K, which this replaces on Apple's platforms.
 */
const isApple = /Mac|iPhone|iPad/u.test(navigator.userAgent);

if (isApple) {
  bar.setAttribute('aria-keyshortcuts', 'Meta+K');
  bar.querySelector('kbd')!.textContent = '⌘K';
}

/** The view is docked on the bar in medium and wider windows. */
function updateLayout(): void {
  if (dockedWindow.matches) {
    view.setAttribute('layout', 'docked');
  } else {
    view.removeAttribute('layout');
  }
}

dockedWindow.addEventListener('change', updateLayout);
updateLayout();

let results: Promise<void> | undefined;

/**
 * Opens the view. The first opening loads the results module, which loads
 * Pagefind, so no page loads either before it is searched (`repo:RD-138`
 * property 9).
 */
function openSearch(): void {
  results ??= import('./search-results.ts').then(({ connectResults }) =>
    connectResults(view),
  );
  view.showModal();
}

bar.addEventListener('click', openSearch);
compactButton.addEventListener('click', openSearch);

document.addEventListener('keydown', (event) => {
  if (
    event.key.toLowerCase() === 'k' &&
    (isApple ? event.metaKey : event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  ) {
    event.preventDefault();
    openSearch();
  }
});

// Focus returns to the entry point of the window's size class.
view.addEventListener('close', () => {
  (dockedWindow.matches ? bar : compactButton).focus();
});
