import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import type { Checkable } from '@ydinjs/core/traits/checkable.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Disableable } from '@ydinjs/core/traits/disableable.js';
import type { Valuable } from '@ydinjs/core/traits/valuable.js';
import { groupContext } from '../button/hooks/useGroupMember.ts';
import buttonGroupTemplate from './button-group.tpl.html' with { type: 'html' };
import {
  type ButtonGroupCoreTraits,
  useButtonGroupCore,
  type ButtonGroupCoreCSSProperties,
  type ButtonGroupCoreEvents,
  type ButtonGroupCoreProps,
} from './ButtonGroupCore.ts';
import { useConnectedMembers } from './hooks/useConnectedMembers.ts';
import { useMembersFocusVisible } from './hooks/useMembersFocusVisible.ts';
import connectedStyles from './styles/connected/main.css.ts' with { type: 'css' };

export type ConnectedButtonGroupProperties = ButtonGroupCoreProps;
export type ConnectedButtonGroupEvents = ButtonGroupCoreEvents;
export type ConnectedButtonGroupCSSProperties = ButtonGroupCoreCSSProperties;

type Member = ControlledElement & Checkable & Valuable & Disableable;

/**
 * Accepts a member of the button family that can take the group's tab stop:
 * one that takes the group's `value`, as only the switch buttons do.
 */
function canTakeTabStop(element: Element): element is Member {
  return !!groupContext.get(element)?.accepts('value');
}

const ConnectedButtonGroupConstructor: Composed<
  ControlledElementConstructor,
  ButtonGroupCoreTraits
> = compose(ControlledElement);

/**
 * A member hidden with its `hidden` attribute, or disabled, isn't the group's
 * tab stop, and no key moves focus to it. The outer corners are on the first
 * and the last member that isn't hidden.
 *
 * @tag mx-connected-button-group
 *
 * @summary Connected button groups arrange checkable buttons as a segmented
 * control.
 *
 * @attr {"filled"|"outlined"|"elevated"|"text"|"tonal"} color - Shared color
 * variant for child buttons. Without the attribute, `filled`.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Shared size for
 * child buttons. Without the attribute, `small`.
 * @attr {"round"|"square"} shape - Shared shape for child buttons. Without
 * the attribute, `round`.
 * @attr {boolean} disabled - Group disabled state.
 * @attr {string} value - Selected group value.
 *
 * @slot - Checkable button elements.
 *
 * @cssprop --md-button-group-between-space - Overrides spacing between buttons.
 * @cssprop --md-button-group-interaction-width-multiplier - Overrides active
 * overlap width factor.
 * @cssprop --md-button-group-inner-corner-size - Overrides the inner corner
 * radius of a button at rest. A selected or pressed button keeps its own
 * corners.
 */
export default class ConnectedButtonGroup extends ConnectedButtonGroupConstructor {
  constructor() {
    super();
    const root = useButtonGroupCore(
      this,
      buttonGroupTemplate,
      { role: 'group' },
      [connectedStyles],
    );

    const updateTabStop = useRovingTabindex(this, {
      isItem: canTakeTabStop,
      getCurrent: (items) => items.find((item) => item.value === this.value),
      // Selection follows focus, as in a native radio group. The group is
      // controlled: it dispatches the events and leaves `value` to the page.
      onKeyFocus(member) {
        if (!member.checked) {
          member.dispatchEvent(
            new Event('input', { bubbles: true, composed: true }),
          );
          member.dispatchEvent(new Event('change', { bubbles: true }));
        }
      },
      // The controller reads the slot apart from the group, so an item may not
      // be a member yet, or be held by another group since. `giveTo` then
      // gives nothing.
      applyTabStop(member, tabStop) {
        members.giveTo(member, { tabStop });
      },
    });

    useAttributes(this, { value: updateTabStop });

    // The tab stop follows the members at once: a member that joins after the
    // controller's read of the same change gets its own.
    const members = useConnectedMembers(
      this,
      root.querySelector('slot')!,
      updateTabStop,
    );

    useMembersFocusVisible(this, members.get);
  }
}

customElements.define('mx-connected-button-group', ConnectedButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-connected-button-group': ConnectedButtonGroup;
  }
}
