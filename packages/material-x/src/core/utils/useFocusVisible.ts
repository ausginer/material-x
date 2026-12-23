import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';

/**
 * Keeps the host's `focus-visible` custom state equal to whether the focused
 * element of its shadow tree matches `:focus-visible`, which the host never
 * matches itself while the focus is in its shadow tree. A focused element that is
 * such a host answers with its own state.
 *
 * The listeners are on the root, so that a move of focus inside the shadow
 * tree, whose events don't reach the host, updates the state too, and so that a
 * listener on the host reads the new value. An inner component's root handles
 * an event before this one.
 */
export function useFocusVisible(
  host: ControlledElement,
  root: ShadowRoot,
): void {
  const innards = internals(host);

  const update = () => {
    toggleState(
      innards,
      'focus-visible',
      !!root.activeElement?.matches(
        ':is(:focus-visible, :state(focus-visible))',
      ),
    );
  };

  root.addEventListener('focusin', update);
  root.addEventListener('focusout', update);
  // After a pointer press, a key can make the focused element match
  // `:focus-visible` without a `focusin`. In a `keydown`, the element already
  // matches as the key makes it.
  root.addEventListener('keydown', update);
  // Firefox and WebKit fire no `focusout` when the focused element leaves the
  // document.
  use(host, { disconnected: update });
}
