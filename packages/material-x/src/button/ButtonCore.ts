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

export type ButtonCoreTraits = readonly [typeof ButtonLike, typeof Disableable];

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

export type ButtonCoreResult<T extends HTMLElement> = readonly [
  root: ShadowRoot,
  target: T,
];

/** Turns the disabled treatment of a button's target on and off. */
export type DisabledTreatment = (disabled: boolean) => void;

/**
 * Sets up a button's shadow root and its `.host` target.
 *
 * A button's disabled state has two sources, its own `disabled` and its
 * group's, and the button is disabled when either is set. One function writes
 * the `disabled` custom state and the target's treatment from both.
 * `createDisabledTreatment` gives the treatment, and by default toggles the
 * target's `disabled` attribute, which disables a `<button>`.
 */
export function useButtonCore<T extends HTMLElement = HTMLButtonElement>(
  host: ButtonCore & FocusForwarding,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
  createDisabledTreatment: (target: T) => DisabledTreatment = (target) =>
    (disabled) => {
      target.toggleAttribute('disabled', disabled);
    },
): ButtonCoreResult<T> {
  const shadowInit = { delegatesFocus: true, ...init };

  const root = useCore(
    host,
    [template],
    {},
    [
      shapeStyles,
      defaultStyles,
      elevationStyles,
      focusStyles,
      sizeStyles,
      ...styles,
      disabledStyles,
    ],
    shadowInit,
  );

  const target = root.querySelector<T>('.host')!;

  useARIA(host, target);

  useFocusForwarding(host, target);

  useRipple(host, target, target);

  const innards = internals(host);
  const setDisabledTreatment = createDisabledTreatment(target);
  let isGroupDisabled = false;

  const updateDisabled = () => {
    const disabled = host.disabled || isGroupDisabled;
    toggleState(innards, 'disabled', disabled);
    setDisabledTreatment(disabled);
  };

  const switcher = (oldValue: string | null, newValue: string | null) =>
    switchState(innards, oldValue, newValue);

  useAttributes(host, {
    color: switcher,
    size: switcher,
    shape: switcher,
    disabled: updateDisabled,
  });

  useContext(
    host,
    BUTTON_GROUP_CTX,
    BUTTON_GROUP_ELEMENTS,
    { ...converters(ButtonLike), ...converters(Disableable) },
    (attr, oldValue, newValue) => {
      if (attr === 'disabled') {
        isGroupDisabled = newValue as boolean;
        updateDisabled();
      } else {
        switchState(
          innards,
          oldValue as ButtonColor | ButtonSize | ButtonShape | null,
          newValue as ButtonColor | ButtonSize | ButtonShape | null,
        );
      }
    },
  );

  return [root, target];
}
