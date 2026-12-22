import type { ControlledElement } from '@ydinjs/core/element.js';
import css from './aria-notify.ctr.css' with { type: 'css' };

/**
 * Makes `region`, a polite live region of `host`'s shadow tree with the class
 * `aria-notify`, which its template includes from `aria-notify.tpl.html`, the
 * place of `host`'s announcements, and returns the function that writes a
 * message into it.
 */
// TODO: Replace with `Element.ariaNotify` and delete this module once
// Playwright's WebKit has the method and a check with VoiceOver passes.
export function useAriaNotifyPolyfill(
  host: ControlledElement,
  region: HTMLElement,
): (message: string) => void {
  host.shadowRoot!.adoptedStyleSheets.push(css);

  return (message) => {
    region.textContent = message;
  };
}
