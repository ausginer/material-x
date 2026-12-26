import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';

/**
 * Writes each attribute of `values` on the host when it connects without that
 * attribute. An attribute that the page writes stands.
 *
 * @internal
 */
export function useDefaultAttributes(
  host: ControlledElement,
  values: Readonly<Record<string, string>>,
): void {
  const claims = new AttributeClaimer(host);

  useConnected(host, () => {
    claims.set(values);
  });
}
