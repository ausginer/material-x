/**
 * The page's one status for what was copied (`repo:RD-162` property 3): an
 * `mx-snackbar`, a polite status region at the bottom of the window, so the
 * message is seen wherever the page is scrolled (#850).
 */
import type Snackbar from '@ydinjs/material-x/snackbar/snackbar.js';

/** How long a copy button shows its check mark, in ms. */
const CHECK_DURATION = 2000;

const checkTimers = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/** Shows `message` in the page's snackbar, which closes itself. */
export function announce(document: Document, message: string): void {
  const status = document.querySelector<Snackbar>('.copy-status')!;
  status.textContent = message;
  status.show();
}

/**
 * Shows a check mark in place of `button`'s icon for a moment, after a copy
 * that worked. The class `copied` draws it.
 */
export function showCopied(button: Element): void {
  clearTimeout(checkTimers.get(button));
  button.classList.add('copied');
  checkTimers.set(
    button,
    setTimeout(() => {
      button.classList.remove('copied');
    }, CHECK_DURATION),
  );
}
