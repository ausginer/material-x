import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * The type of the event by which a child announces its connection, or that its
 * `slot` attribute put it in another slot. It isn't one of the package's public
 * events.
 *
 * @internal
 */
export const CHILD_CONNECTED = 'mx-child-connected';

/**
 * Announces each connection of `host`, a child that a `useChildren` parent
 * finds among its slot's elements, by an event on `host` that doesn't bubble
 * and isn't composed. The parent catches it on its slot and reads the slot. A
 * child that upgrades or connects after its parent's read fires no
 * `slotchange`, so this is how it joins before the inserting call returns.
 *
 * @internal
 */
export function useConnectionAnnouncement(host: ControlledElement): void {
  useConnected(host, () => {
    host.dispatchEvent(new Event(CHILD_CONNECTED));
  });
}
