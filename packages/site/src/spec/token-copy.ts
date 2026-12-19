/**
 * A token's copy button (`repo:RD-162` property 3, `repo:RD-172` property
 * 10): it puts the token's full name on the clipboard, and the page's status
 * says so. One listener on the document serves every row.
 */
import { announce, announceFailure, showCopied } from './status.ts';

export function setUpTokenCopy(document: Document): void {
  document.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>(
      '.copy-token',
    );
    const token = button?.dataset['token'];

    if (token) {
      navigator.clipboard.writeText(token).then(
        () => {
          showCopied(button);
          announce(document, `Copied ${token}`);
        },
        () => {
          announceFailure(document, `${token} couldn’t be copied`);
        },
      );
    }
  });
}
