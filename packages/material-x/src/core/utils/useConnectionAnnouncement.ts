import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * The type of the event by which a child asks the parent whose slot has it to
 * hold it now. It isn't one of the package's public events.
 *
 * `useChildContext` dispatches it at each connection. Only a tab also dispatches
 * it on its host when its `slot` attribute puts it in another slot. Do the same
 * in a child that can report a change, such as its selection, before the
 * `slotchange`, when its new parent must act on the report. Otherwise the
 * former parent gets the report, and the new one never does.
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
