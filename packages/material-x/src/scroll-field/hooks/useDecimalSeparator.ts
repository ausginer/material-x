import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * The language of the nearest `lang`: the element's own, else its closest
 * ancestor's, across shadow roots. `undefined` is the browser's language.
 */
function readLanguage(element: Element): string | undefined {
  let current: Element | undefined = element;

  while (current) {
    const closest: Element | null = current.closest('[lang]');

    if (closest) {
      // An empty `lang` names no language.
      return closest.getAttribute('lang')! || undefined;
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    current = (current.getRootNode() as Partial<ShadowRoot>).host;
  }

  return undefined;
}

/**
 * Gives `update` the decimal separator of the host's language, with the digits
 * 0 to 9, when the host connects and when its own `lang` changes. The host
 * observes `lang`.
 */
export function useDecimalSeparator(
  host: ControlledElement,
  update: (separator: string) => void,
): void {
  const read = () => {
    update(
      new Intl.NumberFormat(readLanguage(host), { numberingSystem: 'latn' })
        .formatToParts(0.5)
        .find(({ type }) => type === 'decimal')!.value,
    );
  };

  useConnected(host, read);
  useAttributes(host, { lang: read });
}
