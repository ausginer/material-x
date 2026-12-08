import { useFormActivation } from '@ydinjs/core/controllers/useFormActivation.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Nameable,
  useNameable,
  type NameableProps,
} from '@ydinjs/core/traits/nameable.js';
import { type Typeable, useTypeable } from '@ydinjs/core/traits/typeable.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import buttonTemplate from './button.tpl.html' with { type: 'html' };
import {
  type ButtonCoreTraits,
  useButtonBehavior,
  type ButtonCoreProps,
  type ButtonSharedCSSProperties,
  useButtonCore,
} from './ButtonCore.ts';
import elevatedStyles from './styles/elevated/main.css.ts' with { type: 'css' };
import outlinedStyles from './styles/outlined/main.css.ts' with { type: 'css' };
import textStyles from './styles/text/main.css.ts' with { type: 'css' };
import tonalStyles from './styles/tonal/main.css.ts' with { type: 'css' };

export type ButtonProperties = ButtonCoreProps & NameableProps;
export type ButtonEvents = EmptyObject;
export type ButtonCSSProperties = ButtonSharedCSSProperties;

const ButtonConstructor: Composed<
  ControlledElementConstructor,
  [...ButtonCoreTraits, typeof Nameable, typeof Typeable]
> = compose(ControlledElement);
/**
 * @tag mx-button
 *
 * @summary Buttons communicate actions users can take in dialogs, forms, cards,
 * and toolbars.
 *
 * @attr {"outlined"|"elevated"|"text"|"tonal"} color - Visual style variant.
 * Omit to use the default filled style.
 * @attr {"xsmall"|"medium"|"large"|"xlarge"} size - Button size. Omit to use
 * the default (small) size.
 * @attr {"round"|"square"} shape - Button shape. Omit to use round corners.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {"submit"|"button"|"reset"} type - Native button type. Defaults to
 *   `"submit"` when inside a form.
 *
 * @slot - Button label/content.
 * @slot icon - Leading icon content.
 *
 * @csspart impl - Internal native button element.
 *
 * @cssprop --md-button-container-height - Overrides button height.
 * @cssprop --md-button-leading-space - Overrides start padding.
 * @cssprop --md-button-trailing-space - Overrides end padding.
 * @cssprop --md-button-icon-size - Overrides icon size.
 * @cssprop --md-button-icon-label-space - Overrides spacing between icon and
 * label.
 * @cssprop --md-button-label-text-line-height - Overrides label line height.
 * @cssprop --md-button-press-duration - Overrides press transition duration.
 *   Under `prefers-reduced-motion: reduce`, the shape and the padding change
 *   at once, and the colours keep this duration.
 * @cssprop --md-button-press-easing - Overrides press transition easing.
 *
 * @event click - Fired when the button is activated.
 */
@withParts($ripple)
export default class Button extends ButtonConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useButtonCore(this, buttonTemplate, [
      elevatedStyles,
      outlinedStyles,
      textStyles,
      tonalStyles,
    ]);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useButtonBehavior(
      this,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
    );
    useNameable(this, target);
    useTypeable(this, target);
    useFormActivation(this);
  }
}

customElements.define('mx-button', Button);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button': Button;
  }
}
