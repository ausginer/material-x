import { setAttribute, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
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
import { toggleState } from '@ydinjs/core/utils/DOM.js';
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
import { useCore } from '../core/utils/useCore.ts';
import './press.runtime.ts';
import disabledStyles from './styles/default/disabled.css.ts' with { type: 'css' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import shapeStyles from './styles/shape/main.css.ts' with { type: 'css' };
import sizeStyles from './styles/size/main.css.ts' with { type: 'css' };
import { useGroupMember, type GroupValueCallback } from './useGroupMember.ts';

export type ButtonColor = 'filled' | 'outlined' | 'elevated' | 'text' | 'tonal';
export type ButtonSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';
export type ButtonShape = 'round' | 'square';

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
 * passes: the host's ARIA, focus and ripple, and its membership of a button
 * group, which `useGroupMember` gives it.
 *
 * A button's own `color`, `size` and `shape` win over its group's, and the
 * group's apply where the button sets none: the host has the custom state of
 * the value that applies, and no other state of that attribute.
 *
 * The button is disabled while its own `disabled` or its group's is set, or
 * while the platform disables a form-associated host, as a disabled fieldset
 * around it does. One function writes the `disabled` custom state and the
 * target's treatment from every source.
 *
 * `setDisabled` is the treatment, and by default toggles the target's
 * `disabled` attribute, which disables a `<button>`. `onGroupValue` takes the
 * group's `value`.
 *
 * `setTabStop` takes the button in or out of the tab order as the tab stop of
 * the connected group or the toolbar that holds it, and by default writes the
 * target's `tabindex`. The button is in the tab order again when it leaves
 * that parent.
 *
 * The `focus-visible` custom state follows the target's `:focus-visible`,
 * which the host never matches, so that a group's styles can read it.
 *
 * The button's press moves the target's `--_press`, because the host has no
 * box (`repo:RD-156`, `repo:RD-168` property 2). It ends when the button is
 * disabled, and the group that holds the button takes it through the button's
 * membership.
 */
export function useButtonBehavior(
  host: ButtonCore,
  target: HTMLElement,
  ripple: HTMLElement,
  setDisabled: (disabled: boolean) => void = (disabled) =>
    target.toggleAttribute('disabled', disabled),
  onGroupValue?: GroupValueCallback,
  // The tab stop is the target's: a `tabindex` of -1 takes it out of the tab
  // order, and the host's `tabindex` stays the page's.
  setTabStop: (isTabStop: boolean) => void = (isTabStop) => {
    setAttribute(target, 'tabindex', isTabStop ? null : '-1');
  },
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
    (pressed) => member.press(pressed),
  );

  const updateDisabled = () => {
    isDisabled = host.disabled || isFormDisabled || isGroupDisabled;
    toggleState(innards, 'disabled', isDisabled);
    setDisabled(isDisabled);

    if (isDisabled) {
      press.end();
    }
  };

  useAttributes(host, { disabled: updateDisabled });

  useFormDisabled(host, (disabled) => {
    isFormDisabled = disabled;
    updateDisabled();
  });

  const member = useGroupMember(
    host,
    (disabled) => {
      isGroupDisabled = disabled;
      updateDisabled();
    },
    setTabStop,
    onGroupValue,
  );

  // After a pointer press, a key can make the focused control match
  // `:focus-visible` without a `focusin`. In a `keydown`, the control already
  // matches as the key makes it, and a listener of the host's ancestors runs
  // after this one.
  const updateFocusVisible = () => {
    toggleState(innards, 'focus-visible', target.matches(':focus-visible'));
  };

  host.addEventListener('focusin', updateFocusVisible);
  host.addEventListener('focusout', updateFocusVisible);
  host.addEventListener('keydown', updateFocusVisible);
}
