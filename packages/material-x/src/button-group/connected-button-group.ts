import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import type { Checkable } from '@ydinjs/core/traits/checkable.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Disableable } from '@ydinjs/core/traits/disableable.js';
import type { Valuable } from '@ydinjs/core/traits/valuable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { groupContext } from '../button/useGroupMember.ts';
import buttonGroupTemplate from './button-group.tpl.html' with { type: 'html' };
import {
  type ButtonGroupCoreTraits,
  useButtonGroupCore,
  useButtonGroupMembers,
  type ButtonGroupCoreCSSProperties,
  type ButtonGroupCoreEvents,
  type ButtonGroupCoreProps,
} from './ButtonGroupCore.ts';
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

    const innards = internals(this);

    // A member has the `focus-visible` state of its own control, which the
    // group's host never matches.
    const updateFocusVisible = () => {
      toggleState(
        innards,
        'focus-visible',
        members.get().some((member) => member.matches(':state(focus-visible)')),
      );
    };

    this.addEventListener('focusin', updateFocusVisible);
    // After a click, a key can make the focused control match
    // `:focus-visible` without a `focusin`.
    this.addEventListener('keydown', updateFocusVisible);

    // The ends are the first and the last member without `hidden`. They read
    // no style, so a member that a page's style alone hides or shows doesn't
    // move them.
    let last: ControlledElement | undefined;
    const markEnds = () => {
      const shown = members.get().filter((member) => !member.hidden);
      last = shown.at(-1);

      for (const member of members.get()) {
        members.giveTo(member, {
          first: member === shown[0],
          last: member === last,
        });
      }
    };

    // It observes the members alone, for the group's whole life, so a
    // member's `hidden` that changes while the group is out is heard.
    const observer = new MutationObserver(markEnds);

    const members = useButtonGroupMembers(this, root.querySelector('slot')!, {
      update(current) {
        observer.disconnect();

        for (const member of current) {
          observer.observe(member, { attributeFilter: ['hidden'] });
        }

        markEnds();
        // The tab stop follows the members at once: a member that joins after
        // the controller's read of the same change gets its own.
        updateTabStop();
      },
      // A member that joins after the last one gets its end in the task that
      // inserts it, so its first frame has its final corners. The read that
      // the join queues observes it and moves the tab stop.
      append(member) {
        if (!member.hidden) {
          if (last) {
            members.giveTo(last, { last: false });
          }

          members.giveTo(member, { first: !last, last: true });
          last = member;
        }
      },
    });
  }
}

customElements.define('mx-connected-button-group', ConnectedButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-connected-button-group': ConnectedButtonGroup;
  }
}
