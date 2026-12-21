import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals } from '@ydinjs/core/element.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import { Holder } from '../core/utils/Holder.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import type { ButtonCore } from './ButtonCore.ts';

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

const LOOK_ATTRIBUTES: readonly LookAttribute[] = ['color', 'size', 'shape'];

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
 * A button's membership of the parent that holds it, a button group or a
 * toolbar: what that parent gives the button, and what the button gives it. A
 * toolbar gives only its tab stop.
 *
 * Each of `color`, `size` and `shape` has one custom state, the button's own
 * value when its attribute is set, else the group's, and none when neither is
 * set. The membership writes that state after each change of either source,
 * and only when the value that applies changes.
 */
export class GroupMember {
  /** The holder of the release of the group that holds the member. */
  readonly holder: Holder = new Holder();
  /**
   * Takes the member in or out of the tab order, inside its own shadow tree,
   * as the tab stop of the parent that holds it or not: a connected group or a
   * toolbar.
   */
  readonly setTabStop: (isTabStop: boolean) => void;
  /**
   * Whether the member is a switch button, the only member that takes its
   * group's `value`, and the only one that a connected group's keys move
   * between.
   */
  readonly isCheckable: boolean;

  readonly #host: ButtonCore;
  readonly #innards: ElementInternals;
  readonly #onGroupDisabled: (disabled: boolean) => void;
  readonly #onGroupValue: GroupValueCallback | undefined;
  // The group's current value of each attribute, `null` when no group gives
  // one.
  readonly #groupValues: Record<LookAttribute | 'value', string | null> = {
    color: null,
    size: null,
    shape: null,
    value: null,
  };
  // The state of each look attribute that the member wrote last.
  readonly #states: Record<LookAttribute, string | null> = {
    color: null,
    size: null,
    shape: null,
  };
  #press: ((pressed: boolean) => void) | undefined;

  constructor(
    host: ButtonCore,
    onGroupDisabled: (disabled: boolean) => void,
    setTabStop: (isTabStop: boolean) => void,
    onGroupValue?: GroupValueCallback,
  ) {
    this.#host = host;
    this.#innards = internals(host);
    this.#onGroupDisabled = onGroupDisabled;
    this.#onGroupValue = onGroupValue;
    this.setTabStop = setTabStop;
    this.isCheckable = !!onGroupValue;
  }

  /**
   * Takes the values of the group that joins the member, each read by `read`,
   * and the group's `press` callback, if it gives one.
   */
  join(
    read: (attr: GroupAttribute) => string | null,
    press?: (pressed: boolean) => void,
  ): void {
    this.#press = press;

    for (const attr of GROUP_ATTRIBUTES) {
      this.receive(attr, read(attr));
    }
  }

  /** Takes the group's new value of `attr`, `null` when it has none. */
  receive(attr: GroupAttribute, value: string | null): void {
    if (attr === 'disabled') {
      this.#onGroupDisabled(value !== null);
    } else if (attr === 'value') {
      const oldValue = this.#groupValues.value;
      this.#groupValues.value = value;
      this.#onGroupValue?.(oldValue, value);
    } else {
      this.#groupValues[attr] = value;
      this.update(attr);
    }
  }

  /**
   * Writes the state of `attr` from the button's own value and the group's,
   * after a change of either.
   */
  update(attr: LookAttribute): void {
    const value = this.#host[attr] ?? this.#groupValues[attr];
    const state = this.#states[attr];

    if (value !== state) {
      switchState(this.#innards, state, value);
      this.#states[attr] = value;
    }
  }

  /**
   * Drops the values, the `press` callback and the tab stop of the group that
   * the member left. The group's `value` becomes `null` without a call of the
   * member's callback.
   */
  leave(): void {
    this.#press = undefined;

    for (const attr of LOOK_ATTRIBUTES) {
      this.#groupValues[attr] = null;
      this.update(attr);
    }

    this.#onGroupDisabled(false);
    this.#groupValues.value = null;
    // A button outside a group is in the tab order, as a tab stop is.
    this.setTabStop(true);
  }

  /**
   * Gives the member's press, `true` when it starts and `false` when it ends,
   * to the group that holds the member, if that group takes it.
   */
  press(pressed: boolean): void {
    this.#press?.(pressed);
  }
}

/**
 * The membership of each member of the button family, which a button group
 * and a toolbar find their buttons by. It maps an element to its own membership.
 *
 * @internal
 */
export const groupMembers: WeakMap<Element, GroupMember> = new WeakMap<
  Element,
  GroupMember
>();

/**
 * Makes `host` a possible member of a button group: everything that a group
 * does to its member. It registers the button's membership in
 * `groupMembers`, gives the membership each change of the button's own
 * `color`, `size` and `shape`, and announces the button's connections, which
 * a group reads its slot by.
 *
 * `onGroupDisabled` takes whether the group's `disabled` is set, and
 * `onGroupValue` the group's `value`. `setTabStop` takes the button in or out
 * of the tab order as the tab stop of a connected group or a toolbar.
 *
 * @returns The button's membership, whose `press` takes the button's press.
 */
export function useGroupMember(
  host: ButtonCore,
  onGroupDisabled: (disabled: boolean) => void,
  setTabStop: (isTabStop: boolean) => void,
  onGroupValue?: GroupValueCallback,
): GroupMember {
  const member = new GroupMember(
    host,
    onGroupDisabled,
    setTabStop,
    onGroupValue,
  );
  groupMembers.set(host, member);

  useAttributes(host, {
    color: () => member.update('color'),
    size: () => member.update('size'),
    shape: () => member.update('shape'),
  });

  useConnectionAnnouncement(host);

  return member;
}
