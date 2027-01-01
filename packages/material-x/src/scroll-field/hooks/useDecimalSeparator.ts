import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { getLanguage } from '../../core/utils/getLanguage.ts';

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
      new Intl.NumberFormat(getLanguage(host), { numberingSystem: 'latn' })
        .formatToParts(0.5)
        .find(({ type }) => type === 'decimal')!.value,
    );
  };

  useConnected(host, read);
  useAttributes(host, { lang: read });
}
