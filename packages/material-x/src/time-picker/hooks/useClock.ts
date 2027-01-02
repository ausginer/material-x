import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { getLanguage } from '../../core/utils/getLanguage.ts';
import { getClock, type Clock, type HourCycle } from '../getClock.ts';

/**
 * Gives `update` the clock of the host's language and `hourcycle`, when the
 * host connects and when `hourcycle` or its own `lang` changes. The host
 * observes `lang`. A later change of an ancestor's `lang` isn't followed.
 *
 * @returns The function that reads the language again, for a picker that the
 * page opens later.
 */
export function useClock(
  host: ControlledElement & Readonly<{ hourcycle: HourCycle | null }>,
  update: (clock: Clock) => void,
): () => void {
  // No language is read before the host connects, when it has no ancestor.
  let isRead = false;
  let language: string | undefined;

  const apply = () => {
    if (isRead) {
      update(getClock(language, host.hourcycle));
    }
  };
  const read = () => {
    isRead = true;
    language = getLanguage(host);
    apply();
  };

  useConnected(host, read);
  useAttributes(host, {
    lang() {
      if (isRead) {
        read();
      }
    },
    hourcycle: apply,
  });

  return read;
}
