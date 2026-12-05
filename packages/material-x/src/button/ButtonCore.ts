import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  converters,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  Disableable,
  type DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import {
  BUTTON_GROUP_CTX,
  BUTTON_GROUP_ELEMENTS,
} from '../button-group/button-group-context.ts';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  useFocusForwarding,
  type FocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useContext } from '../core/utils/useContext.ts';
import { useCore } from '../core/utils/useCore.ts';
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
  '--md-button-press-duration'?: string;
  '--md-button-press-easing'?: string;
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
 * the button's own attribute and the value of its button group. Each
 * connection resolves the group: the values of a group that answers replace
 * the earlier group's when they reach the button, and a connection that no
 * group answers drops them. So a disconnected button, and a button moved into
 * another group before that group's values arrive, keep the earlier group's
 * values.
 *
 * The button is disabled when either source is set. One function writes the
 * `disabled` custom state and the target's treatment from both sources. The
 * custom state that either source's `color`, `size` or `shape` names is
 * present, and no other state of that attribute is.
 *
 * `setDisabled` is the treatment, and by default toggles the target's
 * `disabled` attribute, which disables a `<button>`.
 */
export function useButtonBehavior(
  host: ButtonCore,
  target: HTMLElement,
  ripple: HTMLElement,
  setDisabled: (disabled: boolean) => void = (disabled) =>
    target.toggleAttribute('disabled', disabled),
): void {
  useARIA(host, target);

  useFocusForwarding(host, target);

  useRipple(host, ripple, target);

  const innards = internals(host);
  let isGroupDisabled = false;

  const updateDisabled = () => {
    const disabled = host.disabled || isGroupDisabled;
    toggleState(innards, 'disabled', disabled);
    setDisabled(disabled);
  };

  // The group's current value of each attribute, `null` when no group gives
  // one.
  const groupValues: Record<ButtonLikeAttribute, string | null> = {
    color: null,
    size: null,
    shape: null,
  };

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

  useContext(
    host,
    BUTTON_GROUP_CTX,
    BUTTON_GROUP_ELEMENTS,
    { ...converters(ButtonLike), ...converters(Disableable) },
    (attr, _, newValue) => {
      if (attr === 'disabled') {
        isGroupDisabled = newValue as boolean;
        updateDisabled();
      } else {
        // A connection's first delivery has `null` as its old value, whatever
        // the previous group gave, so the kept value is the one to replace,
        // and the delivery's old value isn't read.
        const groupValue = groupValues[attr];
        groupValues[attr] = newValue as string | null;
        updateState(groupValue, groupValues[attr], host[attr]);
      }
    },
  );
}
