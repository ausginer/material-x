/**
 * The page's one status for what was copied (`repo:RD-162` property 3): an
 * `mx-snackbar`, a polite status region at the bottom of the window, so the
 * message is seen wherever the page is scrolled (#850).
 */
import type Snackbar from '@ydinjs/material-x/snackbar/snackbar.js';

/** How long a copy button shows its check mark, in ms. */
const CHECK_DURATION = 2000;

/** How long the message of a copy that worked stays, in ms. */
const MESSAGE_DURATION = 4000;

const checkTimers = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/**
 * Opens `snackbar` and closes every other snackbar of the page, so one
 * snackbar is open at a time, the last one opened.
 */
export function showSnackbar(document: Document, snackbar: Snackbar): void {
  for (const other of document.querySelectorAll('mx-snackbar')) {
    if (other !== snackbar) {
      other.close();
    }
  }

  snackbar.show();
}

/**
 * Shows `message` in the page's snackbar, which closes itself. The check mark
 * of the pressed button says the same inline, as Material asks of a snackbar
 * that closes itself.
 */
export function announce(document: Document, message: string): void {
  const status = document.querySelector<Snackbar>('.copy-status')!;
  status.replaceChildren(message);
  status.timeout = MESSAGE_DURATION;
  showSnackbar(document, status);
}

/**
 * Shows `message` in the page's snackbar with a close button, and keeps it
 * open until the visitor closes it or another message or snackbar takes its
 * place. A failure has no sign beside the pressed button.
 */
export function announceFailure(document: Document, message: string): void {
  const status = document.querySelector<Snackbar>('.copy-status')!;
  const close = document.createElement('mx-icon-button');
  const icon = document.createElement('mx-icon');
  icon.textContent = 'close';
  close.setAttribute('color', 'standard');
  close.slot = 'close';
  close.ariaLabel = 'Close';
  close.append(icon);
  close.addEventListener('click', () => {
    status.close();
  });
  status.replaceChildren(message, close);
  status.timeout = null;
  showSnackbar(document, status);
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
