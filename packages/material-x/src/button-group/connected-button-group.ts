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
import { groupMembers } from '../button/useGroupMember.ts';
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
 * Accepts a member of the button family that can take the group's tab stop.
 * Only the switch buttons, which are checkable, give one.
 */
function canTakeTabStop(element: Element): element is Member {
  return !!groupMembers.get(element)?.isCheckable;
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

    let members: readonly ControlledElement[] = [];

    const updateTabStop = useRovingTabindex(this, {
      isItem: canTakeTabStop,
      getCurrent: (members) =>
        members.find((member) => member.value === this.value),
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
      // be a member yet, or be held by another group since. The group gives
      // the tab stop only to a member that it holds.
      applyTabStop(member, isTabStop) {
        if (members.includes(member)) {
          groupMembers.get(member)!.setTabStop(isTabStop);
        }
      },
    });

    useAttributes(this, { value: updateTabStop });

    const innards = internals(this);
    let first: ControlledElement | undefined;
    let last: ControlledElement | undefined;

    // A member has the `focus-visible` state of its own control, which the
    // group's host never matches.
    const updateFocusVisible = () => {
      toggleState(
        innards,
        'focus-visible',
        members.some((member) => member.matches(':state(focus-visible)')),
      );
    };

    this.addEventListener('focusin', updateFocusVisible);
    // After a click, a key can make the focused control match
    // `:focus-visible` without a `focusin`.
    this.addEventListener('keydown', updateFocusVisible);

    // Moves an end's state from the member that had it to `next`, and
    // returns `next`.
    const moveEnd = (
      end: ControlledElement | undefined,
      next: ControlledElement | undefined,
      state: string,
    ) => {
      if (end !== next) {
        if (end) {
          toggleState(internals(end), state, false);
        }

        if (next) {
          toggleState(internals(next), state, true);
        }
      }

      return next;
    };

    // The ends are the first and the last member without `hidden`. They read
    // no style, so a member that a page's style alone hides or shows doesn't
    // move them. A member that leaves the group loses its end's state.
    const markEnds = () => {
      const shown = members.filter((member) => !member.hidden);
      first = moveEnd(first, shown[0], 'group-first');
      last = moveEnd(last, shown.at(-1), 'group-last');
    };

    // It observes the members alone, for the group's whole life, so a
    // member's `hidden` that changes while the group is out is heard.
    const observer = new MutationObserver(markEnds);

    useButtonGroupMembers(
      this,
      root.querySelector('slot')!,
      (current) => {
        members = current;
        observer.disconnect();

        for (const member of members) {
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
      (member) => {
        if (!member.hidden) {
          last = moveEnd(last, member, 'group-last');
          // The first end, when the group has no other shown member.
          first ??= moveEnd(first, member, 'group-first');
        }
      },
    );
  }
}

customElements.define('mx-connected-button-group', ConnectedButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'mx-connected-button-group': ConnectedButtonGroup;
  }
}
