import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';

/**
 * Keeps the group's `focus-visible` state equal to whether one of its members
 * has that state. A member has it from its own control, which the group's host
 * never matches.
 */
export function useMembersFocusVisible(
  host: ControlledElement,
  getMembers: () => readonly ControlledElement[],
): void {
  const innards = internals(host);

  const update = () => {
    toggleState(
      innards,
      'focus-visible',
      getMembers().some((member) => member.matches(':state(focus-visible)')),
    );
  };

  host.addEventListener('focusin', update);
  // After a click, a key can make the focused control match
  // `:focus-visible` without a `focusin`.
  host.addEventListener('keydown', update);
}
