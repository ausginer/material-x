/**
 * A token's copy button (`repo:RD-162` property 3): it puts the token's full
 * name on the clipboard, and the page's status says so. One listener on the
 * article serves every row.
 */
import { announce } from './status.ts';

export function setUpTokenCopy(document: Document): void {
  document
    .querySelector('.spec-article')
    ?.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>(
        '.copy-token',
      );
      const token = button?.dataset['token'];

      if (token) {
        navigator.clipboard.writeText(token).then(
          () => {
            announce(document, `Copied ${token}`);
          },
          () => {
            announce(document, `${token} couldn’t be copied`);
          },
        );
      }
    });
}
