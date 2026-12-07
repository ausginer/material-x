import type { ControlledElement } from '@ydinjs/core/element.js';
import { definePart, type Part } from '@ydinjs/core/parts.js';
import css from './aria-notify.ctr.css' with { type: 'css' };
import ariaNotifyTemplate from './aria-notify.tpl.html' with { type: 'html' };

/**
 * The polite live region, `<div class="aria-notify" aria-live="polite">`,
 * which a template places with `<!--#aria-notify-->` and the class lists with
 * `@withParts($ariaNotify)`.
 */
export const $ariaNotify: Part<'aria-notify'> = definePart(
  'aria-notify',
  ariaNotifyTemplate,
);

/**
 * Makes `region`, a polite live region of `host`'s shadow tree with the class
 * `aria-notify`, the place of `host`'s announcements, and returns the function
 * that writes a message into it.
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
