import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import { usePress } from '../core/animations/press/press.ts';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  useFocusForwarding,
  type FocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { nativeElements } from '../core/utils/nativeElements.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
import './press.runtime.ts';
import disabledStyles from './styles/default/disabled.css.ts' with { type: 'css' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import shapeStyles from './styles/shape/main.css.ts' with { type: 'css' };
import sizeStyles from './styles/size/main.css.ts' with { type: 'css' };

export type ButtonColor = 'outlined' | 'elevated' | 'text' | 'tonal';
export type ButtonSize = 'xsmall' | 'medium' | 'large' | 'xlarge';
export type ButtonShape = 'square';

@trait
export class ButtonLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ButtonColor>)
  accessor color!: ButtonColor | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ButtonSize>) accessor size!: ButtonSize | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ButtonShape>)
  accessor shape!: ButtonShape | null;
}

export type ButtonLikeProps = Props<typeof ButtonLike>;

type ButtonLikeAttribute = 'color' | 'size' | 'shape';

/** The attributes whose values a button group gives its members. */
export type GroupAttribute = ButtonLikeAttribute | 'disabled' | 'value';

/** What a button group reaches of its member. */
export type GroupMember = Readonly<{
  /**
   * Takes the group's value of `attr`: its attribute's value, `null` when the
   * group has none.
   */
  receive: (attr: GroupAttribute, value: string | null) => void;
  /**
   * Takes the member in or out of the tab order, inside its own shadow tree,
   * as the group's tab stop or not. Only a member that a connected group can
   * give its tab stop has it.
   */
  setTabStop?: ((isTabStop: boolean) => void) | undefined;
  /** Drops the values and the tab stop of the group that the member left. */
  leave: () => void;
}> & {
  /**
   * The release of the group that holds the member, as `useChildren`'s `Held`
   * keeps it. It isn't imported, because this module's declaration is
   * published and would then import `useChildren`'s module.
   */
  release?: (() => void) | undefined;
  /**
   * Takes the member's press, `true` when it starts and `false` when it
   * ends, in the same task as the member's spring. A standard group gives it,
   * to move the neighbours' presses (`repo:RD-156` property 5).
   */
  press?: ((pressed: boolean) => void) | undefined;
};

/**
 * The receiver of each member of the button family, which a button group
 * finds its members by. It maps an element to its own receiver.
 *
 * @internal
 */
export const groupMembers: WeakMap<Element, GroupMember> = new WeakMap<
  Element,
  GroupMember
>();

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
 * The traits of a button and of an element that gives them to its buttons,
 * such as a button group, which has no control to forward focus to.
 */
export type ButtonLikeTraits = readonly [typeof ButtonLike, typeof Disableable];

export type ButtonCoreTraits = readonly [
  ...ButtonLikeTraits,
  typeof FocusForwarding,
];

export type ButtonCore = InstanceType<
  Composed<typeof ControlledElement, ButtonCoreTraits>
>;

export type ButtonCoreProps = ButtonLikeProps & DisableableProps;

export type ButtonSharedCSSProperties = Readonly<{
  '--md-button-container-height'?: string;
  '--md-button-leading-space'?: string;
  '--md-button-trailing-space'?: string;
  '--md-button-icon-size'?: string;
  '--md-button-icon-label-space'?: string;
  '--md-button-label-text-line-height'?: string;
}>;

/**
 * Gives a button its shadow root, with the template, the button family's
 * sheets around the button's own and a root that delegates focus. The template
 * puts an empty `.press-target` element inside the button's target, which
 * takes presses in the 48px area around a button drawn smaller.
 *
 * @returns The host's shadow root.
 */
export function useButtonCore(
  host: ButtonCore,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  return useCore(
    host,
    [template],
    {},
    [
      shapeStyles,
      defaultStyles,
      elevationStyles,
      focusStyles,
      pressTargetStyles,
      sizeStyles,
      ...styles,
      disabledStyles,
    ],
    { delegatesFocus: true, ...init },
  );
}

/**
 * Attaches a button's behavior to its target, the native element of its shadow
 * tree, and to its `.ripple` element, both of which the component finds and
 * passes: the host's ARIA, focus and ripple.
 *
 * A button's `disabled`, `color`, `size` and `shape` each have two sources:
 * the button's own attribute and the value of its button group. The group
 * gives its values through the button's receiver in `groupMembers`, and drops
 * them when the button leaves it. `onGroupValue` takes the group's `value`.
 *
 * The button is disabled when either source is set, or when the platform
 * disables a form-associated host, as a disabled fieldset around it does. One
 * function writes the `disabled` custom state and the target's treatment from
 * every source. The
 * custom state that either source's `color`, `size` or `shape` names is
 * present, and no other state of that attribute is.
 *
 * `setDisabled` is the treatment, and by default toggles the target's
 * `disabled` attribute, which disables a `<button>`.
 *
 * `setTabStop` takes the button in or out of the tab order as its group's tab
 * stop. A button that gives it is one that a connected group's keys move
 * between, and it is in the tab order again when it leaves the group.
 *
 * The `focus-visible` custom state follows the target's `:focus-visible`,
 * which the host never matches, so that a group's styles can read it.
 *
 * The button's press moves the target's `--_press`, because the host has no
 * box (`repo:RD-156`, `repo:RD-168` property 2). It ends when the button is
 * disabled, and the button's group takes it through the button's receiver.
 */
export function useButtonBehavior(
  host: ButtonCore,
  target: HTMLElement,
  ripple: HTMLElement,
  setDisabled: (disabled: boolean) => void = (disabled) =>
    target.toggleAttribute('disabled', disabled),
  onGroupValue?: GroupValueCallback,
  setTabStop?: (isTabStop: boolean) => void,
): void {
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);

  useFocusForwarding(host, target);
  nativeElements.set(host, target);

  useRipple(host, ripple, target);

  const innards = internals(host);
  let isGroupDisabled = false;
  let isFormDisabled = false;
  let isDisabled = false;

  const press = usePress(
    host,
    target,
    target,
    () => isDisabled,
    (pressed) => groupMembers.get(host)!.press?.(pressed),
  );

  const updateDisabled = () => {
    isDisabled = host.disabled || isFormDisabled || isGroupDisabled;
    toggleState(innards, 'disabled', isDisabled);
    setDisabled(isDisabled);

    if (isDisabled) {
      press.end();
    }
  };

  // The group's current value of each attribute, `null` when no group gives
  // one.
  const groupValues: Record<
    Exclude<GroupAttribute, 'disabled'>,
    string | null
  > = { color: null, size: null, shape: null, value: null };

  // Writes the custom state of an attribute when one of its two sources
  // changes. Both sources can name the same state, so a source's change
  // deletes its old state only when the other source doesn't name it.
  const updateState = (
    oldValue: string | null,
    newValue: string | null,
    otherSourceValue: string | null,
  ) => {
    switchState(
      innards,
      oldValue === otherSourceValue ? null : oldValue,
      newValue,
    );
  };

  const createOwnStateUpdate =
    (attr: ButtonLikeAttribute) =>
    (oldValue: string | null, newValue: string | null) => {
      updateState(oldValue, newValue, groupValues[attr]);
    };

  useAttributes(host, {
    color: createOwnStateUpdate('color'),
    size: createOwnStateUpdate('size'),
    shape: createOwnStateUpdate('shape'),
    disabled: updateDisabled,
  });

  useFormDisabled(host, (disabled) => {
    isFormDisabled = disabled;
    updateDisabled();
  });

  const receive = (attr: GroupAttribute, value: string | null) => {
    if (attr === 'disabled') {
      isGroupDisabled = value !== null;
      updateDisabled();
    } else {
      const groupValue = groupValues[attr];
      groupValues[attr] = value;

      if (attr === 'value') {
        onGroupValue?.(groupValue, value);
      } else {
        updateState(groupValue, value, host[attr]);
      }
    }
  };

  useConnectionAnnouncement(host);
  groupMembers.set(host, {
    receive,
    setTabStop,
    leave() {
      receive('color', null);
      receive('size', null);
      receive('shape', null);
      receive('disabled', null);
      groupValues.value = null;
      // A button outside a group is in the tab order, as a tab stop is.
      setTabStop?.(true);
    },
  });

  // After a pointer press, a key can make the focused control match
  // `:focus-visible` without a `focusin`. In a `keydown`, the control already
  // matches as the key makes it, and a listener of the host's ancestors runs
  // after this one.
  const updateFocusVisible = () => {
    toggleState(innards, 'focus-visible', target.matches(':focus-visible'));
  };

  useEvents(host, {
    focusin: updateFocusVisible,
    focusout: updateFocusVisible,
    keydown: updateFocusVisible,
  });
}
