import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals } from '@ydinjs/core/element.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import { Spring } from '@ydinjs/core/utils/spring.js';
import {
  type ChildContext,
  useChildContext,
} from '../../core/utils/useChildContext.ts';
import type { ButtonCore } from '../ButtonCore.ts';

/** The attributes whose values draw a button. */
type LookAttribute = 'color' | 'size' | 'shape';

/** The attributes whose values a button group gives its members. */
export type GroupAttribute = LookAttribute | 'disabled' | 'value';

/**
 * The attributes whose values a button group gives its members, in the order
 * that a join gives them: the look, then `disabled`, then `value`.
 */
export const GROUP_ATTRIBUTES: readonly GroupAttribute[] = [
  'color',
  'size',
  'shape',
  'disabled',
  'value',
];

/**
 * Takes a group's `value`, for a member that has one, with the group's
 * previous `value`. The first value after a member joins a group comes from
 * `null`.
 */
export type GroupValueCallback = (
  oldValue: string | null,
  newValue: string | null,
) => void;

/**
 * What a button takes from the parent that holds it. A button group gives its
 * own attributes, each `null` when the group doesn't have it. A toolbar gives
 * only its tab stop.
 */
export type GroupMemberValues = Record<GroupAttribute, string | null> & {
  /**
   * Whether the button is the tab stop of a connected group or a toolbar. A
   * button that neither holds is in the tab order.
   */
  tabStop: boolean;
  /** Whether the button is a connected group's first member. */
  first: boolean;
  /** Whether the button is a connected group's last member. */
  last: boolean;
  /** Whether the member before the button in a standard group is pressed. */
  pressedBefore: boolean;
  /** Whether the member after the button in a standard group is pressed. */
  pressedAfter: boolean;
};

/** What a standard button group asks of its member. */
export type GroupMemberActions = Readonly<{
  /** Whether the button is pressed. The button reports each change. */
  isPressed: () => boolean;
}>;

/**
 * The buttons, which a button group and a toolbar find their children by. Only
 * a switch button accepts `value`.
 *
 * @internal
 */
export const groupContext: ChildContext<GroupMemberValues, GroupMemberActions> =
  new WeakMap();

/**
 * Makes `host` a possible member of a button group or a toolbar: everything
 * that such a parent does to its button.
 *
 * Each of `color`, `size` and `shape` has one custom state, the button's own
 * value when its attribute is set, else the group's, and none when neither is
 * set.
 *
 * The presses of the button's neighbours move the `--_squeeze-before` and
 * `--_squeeze-after` springs of `target`, the button's native element, which
 * has a box where the host has none (`repo:RD-168` property 3).
 *
 * `onGroupDisabled` takes whether the group's `disabled` is set, and
 * `onGroupValue` the group's `value`, but not its end when the button leaves
 * the group. `setTabStop` takes the button in or out of the tab order as the
 * tab stop of a connected group or a toolbar.
 *
 * @returns The function that takes the button's press, `true` when it starts
 * and `false` when it ends.
 */
export function useGroupMember(
  host: ButtonCore,
  target: HTMLElement,
  onGroupDisabled: (disabled: boolean) => void,
  setTabStop: (isTabStop: boolean) => void,
  onGroupValue?: GroupValueCallback,
): (pressed: boolean) => void {
  const innards = internals(host);
  // The group's value of each look attribute, and the state written last.
  const given: Partial<Record<LookAttribute, string | null | undefined>> = {};
  const states: Partial<Record<LookAttribute, string | null>> = {};
  let isPressed = false;

  const updateLook = (attr: LookAttribute) => {
    const value = host[attr] ?? given[attr] ?? null;
    const state = states[attr] ?? null;

    if (value !== state) {
      switchState(innards, state, value);
      states[attr] = value;
    }
  };

  const createLookHandler =
    (attr: LookAttribute) => (value: string | null | undefined) => {
      given[attr] = value;
      updateLook(attr);
    };

  const createSqueezeHandler = (property: string) => {
    // Most buttons never have a pressed neighbour, so the first press creates
    // the spring.
    let spring: Spring | undefined;

    return (value: boolean | undefined, old: boolean | undefined) => {
      if (value === undefined) {
        // A button that left its group is at rest at once.
        spring?.set(0);
      } else if (value || old) {
        spring ??= new Spring(
          target,
          property,
          '--_press-stiffness',
          '--_press-damping',
        );
        spring.to(value ? 1 : 0);
      }
    };
  };

  useAttributes(host, {
    color: () => updateLook('color'),
    size: () => updateLook('size'),
    shape: () => updateLook('shape'),
  });

  const notify = useChildContext(
    host,
    groupContext,
    {
      color: createLookHandler('color'),
      size: createLookHandler('size'),
      shape: createLookHandler('shape'),
      disabled(value) {
        onGroupDisabled(value != null);
      },
      value:
        onGroupValue &&
        ((value, old) => {
          if (value !== undefined) {
            onGroupValue(old ?? null, value);
          }
        }),
      tabStop(value = true) {
        setTabStop(value);
      },
      first(value = false) {
        toggleState(innards, 'group-first', value);
      },
      last(value = false) {
        toggleState(innards, 'group-last', value);
      },
      pressedBefore: createSqueezeHandler('--_squeeze-before'),
      pressedAfter: createSqueezeHandler('--_squeeze-after'),
    },
    { isPressed: () => isPressed },
  );

  useAttributes(host, { disabled: notify, hidden: notify });

  return (pressed) => {
    isPressed = pressed;
    notify();
  };
}
