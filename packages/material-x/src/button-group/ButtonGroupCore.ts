import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  Controlled,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import type {
  ButtonLikeTraits,
  ButtonCoreProps,
} from '../button/ButtonCore.ts';
import {
  GROUP_ATTRIBUTES,
  groupContext,
  type GroupMemberActions,
  type GroupMemberValues,
} from '../button/hooks/useGroupMember.ts';
import {
  type Children,
  type ChildrenCallbacks,
  useChildren,
} from '../core/utils/useChildren.ts';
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

/**
 * Finds the group's members among the elements assigned to `slot`, and gives
 * each its group's `color`, `size`, `shape`, `disabled` and `value`, when it
 * joins and on each change. `callbacks` are those of `useChildren`: a member
 * reports the changes of its press, its `hidden` and its `disabled`.
 */
export function useButtonGroupMembers(
  host: ButtonGroupCore,
  slot: HTMLSlotElement,
  callbacks: ChildrenCallbacks,
): Children<GroupMemberValues, GroupMemberActions> {
  const members = useChildren(host, slot, groupContext, callbacks);

  // A member takes the look first, then `disabled`, then `value`.
  for (const attr of GROUP_ATTRIBUTES) {
    members.give({ [attr]: null });
  }

  useAttributes(
    host,
    Object.fromEntries(
      GROUP_ATTRIBUTES.map((attr) => [
        attr,
        (_: string | null, value: string | null) => {
          members.give({ [attr]: value });
        },
      ]),
    ),
  );

  return members;
}
