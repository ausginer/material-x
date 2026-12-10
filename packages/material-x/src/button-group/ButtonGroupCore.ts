import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  Controlled,
  converters,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait, type Composed } from '@ydinjs/core/traits/composition.js';
import { Disableable } from '@ydinjs/core/traits/disableable.js';
import { Valuable, type ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import {
  ButtonLike,
  groupMembers,
  type ButtonLikeTraits,
  type ButtonCoreProps,
  type GroupAttribute,
} from '../button/ButtonCore.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';

@trait
export class ButtonGroupLike extends Controlled {
  // The field exists for its type: it makes the trait nominal, because its
  // members are its bound's.
  // eslint-disable-next-line @typescript-eslint/no-unused-private-class-members
  readonly #brand!: true;
}

export type ButtonGroupLikeProps = Props<typeof ButtonGroupLike>;

export type ButtonGroupCoreTraits = readonly [
  ...ButtonLikeTraits,
  typeof ButtonGroupLike,
  typeof Valuable,
];

export type ButtonGroupCore = InstanceType<
  Composed<typeof ControlledElement, ButtonGroupCoreTraits>
>;
export type ButtonGroupCoreEvents = EmptyObject;
export type ButtonGroupCoreProps = ButtonCoreProps & ValuableProps;

export type ButtonGroupCoreCSSProperties = Readonly<{
  '--md-button-group-between-space'?: string;
  '--md-button-group-interaction-width-multiplier'?: string;
  '--md-button-group-inner-corner-size'?: string;
}>;

export function useButtonGroupCore(
  host: ButtonGroupCore,
  template: HTMLTemplateElement,
  aria: Partial<ARIAMixin>,
  styles: ReadonlyArray<CSSStyleSheet | string>,
): ShadowRoot {
  const root = useCore(host, [template], aria, styles);

  // The group gives `size` to its members, but the group's own per-size tokens (`between-space`, connected
  // `inner-corner`) live behind `:host(:state(<size>))` rules. Mirror `size`
  // onto the host as a custom state so those rules activate — the value is the
  // state name (e.g. `size="large"` → `:state(large)`); `small` is the default
  // and carries no attribute, matching the base `:host` rule.
  const innards = internals(host);
  useAttributes(host, {
    size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
  });

  return root;
}

const GROUP_ATTRIBUTES: readonly GroupAttribute[] = Object.keys({
  ...converters(ButtonLike),
  ...converters(Disableable),
  ...converters(Valuable),
});

/**
 * Finds the group's members among the elements assigned to `slot`, and gives
 * each its group's `color`, `size`, `shape`, `disabled` and `value`, when it
 * joins and on each change. A member that leaves drops them. `update` runs
 * after each read of the members, and `append` after a member that announced
 * its connection joins after the last one, as `useChildren` says. `press`
 * takes each member's press while the member is in the group.
 *
 * @returns The members, in their slot's order.
 */
export function useButtonGroupMembers(
  host: ButtonGroupCore,
  slot: HTMLSlotElement,
  update?: (members: readonly ControlledElement[]) => void,
  append?: (member: ControlledElement) => void,
  press?: (member: ControlledElement, pressed: boolean) => void,
): () => readonly ControlledElement[] {
  const getMembers = useChildren(host, slot, groupMembers, {
    join(child, member) {
      for (const attr of GROUP_ATTRIBUTES) {
        member.receive(attr, host.getAttribute(attr));
      }

      if (press) {
        member.press = (pressed) => press(child, pressed);
      }
    },
    leave(_, member) {
      member.press = undefined;
      member.leave();
    },
    update,
    append,
  });

  useAttributes(
    host,
    Object.fromEntries(
      GROUP_ATTRIBUTES.map((attr) => [
        attr,
        (_: string | null, value: string | null) => {
          for (const member of getMembers()) {
            groupMembers.get(member)!.receive(attr, value);
          }
        },
      ]),
    ),
  );

  return getMembers;
}
